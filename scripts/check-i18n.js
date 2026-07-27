#!/usr/bin/env node
/**
 * i18n 硬编码中文扫描
 *
 * 扫描 loccy.config.json usages 覆盖的源码目录，找出「用户可见但未走 $t/t()」的
 * 中文字符串字面量与模板文本，防止图表 tip、弹窗、占位符等漏翻。
 *
 * 用法：
 *   node scripts/check-i18n.js           # 人类可读报告，发现硬编码时退出码为 1
 *   node scripts/check-i18n.js --json    # 机器可读 JSON
 *   node scripts/check-i18n.js --all     # 连 console.* 开发日志一起报告
 *
 * 豁免方式：
 *   1. 行尾加注释：// i18n-skip   （或模板中 <!-- i18n-skip -->）
 *   2. 加入下方 ALLOWLIST（需是确定不会展示给用户的文案，如协议常量）
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const SCAN_DIRS = ['pages', 'components', 'config', 'stores', 'utils', 'api'];
const SCAN_FILES = ['App.vue', 'main.js'];
const EXCLUDE_DIR = new Set(['node_modules', 'dist', 'unpackage', 'uni_modules', 'locale', '.git']);
// 整目录排除：mock 数据是「数据」不是 UI 文案；demo 是组件演示页
const EXCLUDE_PATHS = [/^api[\\/]mock[\\/]/, /^pages[\\/]demo[\\/]/];
const EXTS = new Set(['.vue', '.js']);
const HAN = /[一-鿿]/;
const SKIP_MARK = 'i18n-skip';

/** 确定不展示给用户的豁免项（字符串内容片段） */
const ALLOWLIST = [
  // 例：'内部协议码',
];

const args = process.argv.slice(2);
const asJson = args.includes('--json');
const includeConsole = args.includes('--all');

/** 收集待扫描文件 */
function collectFiles() {
  const files = [];
  const walk = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (entry.isDirectory()) {
        if (!EXCLUDE_DIR.has(entry.name)) walk(path.join(dir, entry.name));
      } else if (EXTS.has(path.extname(entry.name))) {
        files.push(path.join(dir, entry.name));
      }
    }
  };
  for (const dir of SCAN_DIRS) {
    const abs = path.join(ROOT, dir);
    if (fs.existsSync(abs)) walk(abs);
  }
  for (const file of SCAN_FILES) {
    const abs = path.join(ROOT, file);
    if (fs.existsSync(abs)) files.push(abs);
  }
  return files.filter((f) => {
    const rel = path.relative(ROOT, f);
    return !EXCLUDE_PATHS.some((re) => re.test(rel));
  });
}

/** 将 .vue 拆成 template / script / style 三个区段（保留原始偏移以便算行号） */
function splitVueSections(content) {
  const sections = { template: [], script: [], style: [] };
  const re = /<(template|script|style)\b[^>]*>/gi;
  let match;
  const stack = [];
  let cursor = 0;
  while ((match = re.exec(content))) {
    const name = match[1].toLowerCase();
    const openEnd = match.index + match[0].length;
    const closeTag = `</${name}>`;
    const closeIdx = content.indexOf(closeTag, openEnd);
    if (closeIdx === -1) break;
    sections[name].push([openEnd, closeIdx]);
    cursor = closeIdx + closeTag.length;
    re.lastIndex = cursor;
  }
  return sections;
}

const offsetToLine = (content, offset) => {
  let line = 1;
  for (let i = 0; i < offset; i++) if (content[i] === '\n') line++;
  return line;
};

/**
 * 字符串字面量扫描（跳过 //、块注释、HTML注释）。
 * 适用于 script 区段与纯 .js 文件。
 */
function scanStrings(content, start, end, rel, findings) {
  let state = 'code';
  let quote = '';
  let buf = '';
  let bufLine = 1;
  let line = offsetToLine(content, start);
  let i = start;

  /** 跳过 console.xxx(...) / log(...) / debugLog(...) 整个调用（平衡括号，感知字符串） */
  const skipConsoleCall = (pos) => {
    const m = /^(console\.(log|warn|error|info|debug)|log|debugLog)\s*\(/.exec(content.slice(pos, pos + 30));
    if (!m) return pos;
    // log( 必须前面是非单词字符，避免误伤 dialog( 等
    if (!m[1].startsWith('console') && pos > start && /[\w$.]/.test(content[pos - 1])) return pos;
    let j = pos + m[0].length;
    let depth = 1;
    let q = '';
    while (j < end && depth > 0) {
      const c = content[j];
      if (c === '\n') line++;
      if (q) {
        if (c === '\\') { j += 2; continue; }
        if (c === q) q = '';
      } else if (c === "'" || c === '"' || c === '`') {
        q = c;
      } else if (c === '(') {
        depth++;
      } else if (c === ')') {
        depth--;
      }
      j++;
    }
    return j;
  };

  while (i < end) {
    const ch = content[i];
    const next = content[i + 1] || '';
    if (ch === '\n') line++;

    if (state === 'code') {
      if (ch === '/' && next === '/') { state = 'line'; i += 2; continue; }
      if (ch === '/' && next === '*') { state = 'block'; i += 2; continue; }
      if (ch === '<' && content.slice(i, i + 4) === '<!--') { state = 'html'; i += 4; continue; }
      if (ch === 'c' && content.slice(i, i + 8) === 'console.') { i = skipConsoleCall(i); continue; }
      if ((ch === 'l' || ch === 'd') && /^(log|debugLog)\s*\(/.test(content.slice(i, i + 12))) {
        const skipped = skipConsoleCall(i);
        if (skipped !== i) { i = skipped; continue; }
      }
      if (ch === "'" || ch === '"' || ch === '`') { state = 'str'; quote = ch; buf = ''; bufLine = line; i++; continue; }
    } else if (state === 'line') {
      if (ch === '\n') state = 'code';
    } else if (state === 'block') {
      if (ch === '*' && next === '/') { state = 'code'; i += 2; continue; }
    } else if (state === 'html') {
      if (ch === '-' && content.slice(i, i + 3) === '-->') { state = 'code'; i += 3; continue; }
    } else if (state === 'str') {
      if (ch === '\\') { buf += ch + next; i += 2; continue; }
      if (ch === quote) {
        state = 'code';
        if (HAN.test(buf)) findings.push({ file: rel, line: bufLine, kind: 'string', text: buf.trim() });
        buf = '';
        i++; continue;
      }
      buf += ch;
    }
    i++;
  }
}

/**
 * 模板区段扫描：
 * - 标签属性里的静态字符串 attr="中文"（:attr 绑定内的交给字符串扫描）
 * - 标签间可见文本 >中文<（排除 {{ }} 插值，插值内的字符串由字符串扫描兜底）
 */
function scanTemplate(content, start, end, rel, findings) {
  let i = start;
  let line = offsetToLine(content, start);
  while (i < end) {
    const ch = content[i];
    if (ch === '\n') line++;

    if (ch === '<') {
      if (content.slice(i, i + 4) === '<!--') {
        const closeIdx = content.indexOf('-->', i + 4);
        const stop = closeIdx === -1 ? end : closeIdx + 3;
        line += content.slice(i, stop).split('\n').length - 1;
        i = stop;
        continue;
      }
      // 进入标签内部：扫描静态属性值
      i++;
      while (i < end && content[i] !== '>') {
        const c = content[i];
        if (c === '\n') line++;
        if (c === '"' || c === "'") {
          const quote = c;
          // 判断该属性是否为绑定属性（: / v-bind / @ / v-on 前缀）
          let k = i - 1;
          let attrTail = '';
          while (k > start && /[\w:.-]/.test(content[k])) { attrTail = content[k] + attrTail; k--; }
          const isBinding = /[:@]/.test(attrTail) || attrTail.startsWith('v-bind') || attrTail.startsWith('v-on');
          let j = i + 1;
          let val = '';
          const valLine = line;
          while (j < end && content[j] !== quote) {
            if (content[j] === '\n') line++;
            val += content[j];
            j++;
          }
          if (!isBinding && HAN.test(val) && val.trim()) {
            findings.push({ file: rel, line: valLine, kind: 'attr', text: val.trim() });
          }
          i = j + 1;
          continue;
        }
        i++;
      }
      i++; // 跳过 '>'
      continue;
    }

    // 标签之间的文本节点
    let j = i;
    let text = '';
    const textLine = line;
    while (j < end && content[j] !== '<') {
      if (content[j] === '\n') line++;
      text += content[j];
      j++;
    }
    // 去掉 {{ }} 插值后仍有中文才算硬编码
    const stripped = text.replace(/\{\{[\s\S]*?\}\}/g, '').trim();
    if (stripped && HAN.test(stripped)) {
      findings.push({ file: rel, line: textLine, kind: 'template-text', text: stripped });
    }
    i = j;
  }
}

function scanFile(filePath) {
  const rel = path.relative(ROOT, filePath);
  const content = fs.readFileSync(filePath, 'utf8');
  const findings = [];
  const lines = content.split('\n');

  if (filePath.endsWith('.vue')) {
    const sections = splitVueSections(content);
    for (const [s, e] of sections.template) scanTemplate(content, s, e, rel, findings);
    for (const [s, e] of sections.script) scanStrings(content, s, e, rel, findings);
    // 无 script 区段的兜底（纯模板组件）
    if (sections.script.length === 0 && sections.template.length === 0) {
      scanStrings(content, 0, content.length, rel, findings);
    }
  } else {
    scanStrings(content, 0, content.length, rel, findings);
  }

  return findings.filter((f) => {
    const srcLine = lines[f.line - 1] || '';
    if (srcLine.includes(SKIP_MARK)) return false;
    if (ALLOWLIST.some((frag) => f.text.includes(frag))) return false;
    if (!includeConsole && /console\.(log|warn|error|info|debug)/.test(srcLine)) return false;
    // 过滤 SCSS/正则/URL 误报：整行是样式属性或注释
    if (/^\s*(\/\/|\*|\/\*)/.test(srcLine)) return false;
    return true;
  });
}

function main() {
  const files = collectFiles();
  const all = [];
  for (const file of files) {
    try {
      all.push(...scanFile(file));
    } catch (err) {
      console.error(`扫描失败: ${file}: ${err.message}`);
    }
  }

  if (asJson) {
    console.log(JSON.stringify(all, null, 2));
  } else if (all.length === 0) {
    console.log('✔ 未发现未走 i18n 的硬编码中文');
  } else {
    console.log(`✘ 发现 ${all.length} 处疑似未翻译的硬编码中文：\n`);
    let lastFile = '';
    for (const f of all) {
      if (f.file !== lastFile) { console.log(`  ${f.file}`); lastFile = f.file; }
      const preview = f.text.length > 50 ? `${f.text.slice(0, 50)}…` : f.text;
      console.log(`    L${f.line} [${f.kind}] ${preview}`);
    }
    console.log('\n修复方式：改用 $t(\'module.key\') 并在 locale/modules/{zh-CN,en-US} 补词条；');
    console.log('确认为内部文案的，行尾加 // i18n-skip 或加入脚本 ALLOWLIST。');
  }
  process.exit(all.length > 0 ? 1 : 0);
}

main();

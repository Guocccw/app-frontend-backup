function splitCssValues(value) {
  const values = String(value || '').trim().split(/\s+/).filter(Boolean);
  if (values.length <= 1) {
    return [values[0], values[0]];
  }
  return [values[0], values[1]];
}

function isZeroCssValue(value) {
  return !value || value === '0' || value === '0px' || value === '0rpx';
}

import fs from 'node:fs/promises';
import path from 'node:path';
import postcss from 'postcss';

function prefixSelector(selector, prefix) {
  if (!prefix) return selector;
  return selector
    .split(',')
    .map(item => `${prefix} ${item.trim()}`)
    .join(', ');
}

export function flexGapFallbackPostcssPlugin(options = {}) {
  const selectorPrefix = options.selectorPrefix ?? '.no-flex-gap';
  const resetGap = options.resetGap === true;
  const assumeFlexForGapOnly = options.assumeFlexForGapOnly === true;
  const stats = options.stats;
  const selectorState = new Map();

  return {
    postcssPlugin: 'flex-gap-fallback',
    Rule(rule) {
      let display = '';
      let direction = 'row';
      let wrap = 'nowrap';
      let rowGap = '';
      let columnGap = '';
      const gapDecls = [];

      rule.walkDecls(decl => {
        if (decl.prop === 'display') {
          display = decl.value;
        } else if (decl.prop === 'flex-direction') {
          direction = decl.value;
        } else if (decl.prop === 'flex-wrap') {
          wrap = decl.value;
        } else if (decl.prop === 'gap') {
          const values = splitCssValues(decl.value);
          rowGap = values[0];
          columnGap = values[1];
          gapDecls.push(decl);
        } else if (decl.prop === 'row-gap') {
          rowGap = decl.value;
          gapDecls.push(decl);
        } else if (decl.prop === 'column-gap') {
          columnGap = decl.value;
          gapDecls.push(decl);
        }
      });

      if (display || direction !== 'row' || wrap !== 'nowrap') {
        const prev = selectorState.get(rule.selector) || {};
        selectorState.set(rule.selector, {
          display: display || prev.display || '',
          direction: direction !== 'row' ? direction : prev.direction || direction,
          wrap: wrap !== 'nowrap' ? wrap : prev.wrap || wrap,
        });
      }

      if (!display) {
        const prev = selectorState.get(rule.selector);
        display = prev?.display || '';
        direction = prev?.direction || direction;
        wrap = prev?.wrap || wrap;
      }
      if (!display && assumeFlexForGapOnly && (rowGap || columnGap)) {
        display = 'flex';
        wrap = 'wrap';
      }

      const isFlex = /\binline-flex\b|\bflex\b/.test(display);
      const isGrid = /\binline-grid\b|\bgrid\b/.test(display);
      if ((!isFlex && !isGrid) || (!rowGap && !columnGap)) {
        return;
      }

      rowGap = rowGap || columnGap;
      columnGap = columnGap || rowGap;
      if (isZeroCssValue(rowGap) && isZeroCssValue(columnGap)) {
        return;
      }
      const isColumn = /^column/.test(direction);
      const isWrap = wrap !== 'nowrap';
      if (resetGap) {
        gapDecls.forEach(decl => {
          decl.value = '0';
        });
      }
      if (stats) {
        stats.count += 1;
      }

      if (isWrap || isGrid) {
        const prefixedSelector = prefixSelector(rule.selector, selectorPrefix);
        const containerRule = rule.clone({ selector: prefixedSelector, nodes: [] });
        const childRule = rule.clone({ selector: `${prefixedSelector} > *`, nodes: [] });
        if (!isZeroCssValue(rowGap)) {
          containerRule.append({ prop: 'margin-top', value: `calc(${rowGap} * -1)` });
          childRule.append({ prop: 'margin-top', value: rowGap });
        }
        if (!isZeroCssValue(columnGap)) {
          containerRule.append({ prop: 'margin-left', value: `calc(${columnGap} * -1)` });
          childRule.append({ prop: 'margin-left', value: columnGap });
        }
        rule.after(childRule);
        rule.after(containerRule);
        return;
      }

      const childRule = rule.clone({ selector: `${prefixSelector(rule.selector, selectorPrefix)} > * + *`, nodes: [] });
      if (isColumn) {
        if (!isZeroCssValue(rowGap)) {
          childRule.append({ prop: 'margin-top', value: rowGap });
        }
      } else if (!isZeroCssValue(columnGap)) {
        childRule.append({ prop: 'margin-left', value: columnGap });
      }

      if (childRule.nodes.length > 0) {
        rule.after(childRule);
      }
    },
  };
}

flexGapFallbackPostcssPlugin.postcss = true;

async function listCssFiles(dir) {
  const entries = await fs.readdir(dir, { withFileTypes: true }).catch(() => []);
  const files = await Promise.all(entries.map(async entry => {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) return listCssFiles(fullPath);
    return entry.isFile() && entry.name.endsWith('.css') ? [fullPath] : [];
  }));
  return files.flat();
}

async function listAppPlusOutputDirs(root) {
  const unpackageDir = path.join(root, 'unpackage');
  const dirs = [];

  async function walk(dir) {
    const entries = await fs.readdir(dir, { withFileTypes: true }).catch(() => []);
    const normalized = dir.replace(/\\/g, '/');
    const isAppPlusOutput = /\/app-plus$/.test(normalized) || /\/cache\/wgt\/[^/]+$/.test(normalized) || /\/resources\/[^/]+\/www$/.test(normalized);
    if (isAppPlusOutput && entries.some(entry => entry.isFile() && entry.name === 'app.css')) {
      dirs.push(dir);
    }
    await Promise.all(entries.map(entry => {
      if (!entry.isDirectory()) return null;
      return walk(path.join(dir, entry.name));
    }));
  }

  await walk(unpackageDir);
  return dirs;
}

export function appPlusFlexGapFallbackVitePlugin(root) {
  return {
    name: 'app-plus-flex-gap-fallback',
    apply: 'build',
    async closeBundle() {
      const targets = await listAppPlusOutputDirs(root);
      let fileCount = 0;
      let ruleCount = 0;

      for (const target of targets) {
        const cssFiles = await listCssFiles(target);
        for (const file of cssFiles) {
          const css = await fs.readFile(file, 'utf8');
          const stats = { count: 0 };
          const result = await postcss([
            flexGapFallbackPostcssPlugin({
              assumeFlexForGapOnly: true,
              selectorPrefix: '',
              resetGap: true,
              stats,
            }),
          ]).process(css, { from: file, to: file });
          if (stats.count > 0 && result.css !== css) {
            await fs.writeFile(file, result.css);
            fileCount += 1;
            ruleCount += stats.count;
          }
        }
      }

      if (ruleCount > 0) {
        console.log(`[flex-gap-fallback] app-plus patched ${ruleCount} rules in ${fileCount} css files`);
      }
    },
  };
}

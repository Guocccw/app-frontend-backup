import fs from 'node:fs';
import path from 'node:path';
import { Buffer } from 'node:buffer';
import { pathToFileURL } from 'node:url';
import { transform as esbuildTransform } from 'esbuild';
import { flexGapFallbackPostcssPlugin, resolveFlexGapPostcssOptions } from './config/flex-gap-fallback.js';

const HBUILDERX_UNI_PLUGIN_REL = path.join(
  'plugins',
  'uniapp-cli-vite',
  'node_modules',
  '@dcloudio',
  'vite-plugin-uni',
  'dist',
  'index.js',
);

const HBUILDERX_UNI_PLUGIN_MAC_FALLBACK = path.join(
  '/Applications/HBuilderX.app/Contents/HBuilderX',
  HBUILDERX_UNI_PLUGIN_REL,
);

/**
 * 从进程参数解析 HBuilderX 内置 @dcloudio/vite-plugin-uni 路径。
 * HBuilderX 使用 CJS + 自带 vite；若误加载项目 node_modules 中的插件，会 require 到 rolldown-vite（ESM）导致 ERR_REQUIRE_ESM。
 */
function resolveHBuilderXUniPluginPath() {
  for (const arg of process.argv) {
    const normalized = arg.replace(/\\/g, '/');
    const match = normalized.match(/^(.*)\/plugins\/uniapp-cli-vite(?:\/|$)/i);
    if (!match) {
      continue;
    }

    const candidate = path.join(match[1], HBUILDERX_UNI_PLUGIN_REL);
    if (fs.existsSync(candidate)) {
      return candidate;
    }
  }

  if (fs.existsSync(HBUILDERX_UNI_PLUGIN_MAC_FALLBACK)) {
    return HBUILDERX_UNI_PLUGIN_MAC_FALLBACK;
  }

  return null;
}

function loadViteEnv(mode, root) {
  const env = {};
  const envFiles = ['.env', `.env.${mode}`];

  envFiles.forEach(file => {
    const filePath = path.resolve(root, file);
    if (!fs.existsSync(filePath)) {
      return;
    }

    fs.readFileSync(filePath, 'utf8')
      .split(/\r?\n/)
      .forEach(line => {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith('#')) {
          return;
        }

        const separatorIndex = trimmed.indexOf('=');
        if (separatorIndex === -1) {
          return;
        }

        const key = trimmed.slice(0, separatorIndex).trim();
        let value = trimmed.slice(separatorIndex + 1).trim();
        value = value.replace(/^(['"])(.*)\1$/, '$2');

        if (key.startsWith('VITE_')) {
          env[key] = value;
        }
      });
  });

  return { ...env, ...process.env };
}

function stripUnsupportedRolldownOutputOptions() {
  return {
    name: 'strip-unsupported-rolldown-output-options',
    configResolved(config) {
      const output = config.build?.rollupOptions?.output;
      const outputs = Array.isArray(output) ? output : output ? [output] : [];
      outputs.forEach(item => {
        delete item.sourcemapExcludeSources;
      });
    },
  };
}

const I18N_JSON_MODULE_RE = /(?:^|[\\/])(?:locale[\\/]modules[\\/].+|uni_modules[\\/]uview-plus[\\/]libs[\\/]i18n[\\/]locales[\\/].+|uni_modules[\\/]uni-table[\\/]i18n[\\/].+|uni_modules[\\/]uni-datetime-picker[\\/]components[\\/]uni-datetime-picker[\\/]i18n[\\/].+)\.json$/;

function transformI18nJsonModules(root) {
  const virtualPrefix = '\0i18n-json:';

  function resolveJsonPath(source, importer) {
    const cleanSource = source.split('?')[0];
    if (cleanSource.startsWith('/')) {
      return path.resolve(root, cleanSource.slice(1));
    }
    if (importer) {
      const importerPath = importer.startsWith(virtualPrefix)
        ? importer.slice(virtualPrefix.length)
        : importer.split('?')[0];
      return path.resolve(path.dirname(importerPath), cleanSource);
    }
    return path.resolve(root, cleanSource);
  }

  return {
    name: 'transform-i18n-json-modules',
    enforce: 'pre',
    resolveId(source, importer) {
      const filePath = resolveJsonPath(source, importer);
      if (!I18N_JSON_MODULE_RE.test(filePath)) {
        return null;
      }

      return `${virtualPrefix}${Buffer.from(filePath).toString('base64url')}`;
    },
    load(id) {
      if (!id.startsWith(virtualPrefix)) {
        return null;
      }

      const filePath = Buffer.from(id.slice(virtualPrefix.length), 'base64url').toString('utf8');
      const code = fs.readFileSync(filePath, 'utf8').replace(/^\uFEFF/, '');
      return `export default ${JSON.stringify(JSON.parse(code))};`;
    },
  };
}

function chrome79DevTransform() {
  const JS_RE = /\.(?:js|mjs|ts|vue)(?:$|\?)/;

  return {
    name: 'chrome79-dev-transform',
    enforce: 'post',
    apply: 'serve',
    async transform(code, id) {
      if (!JS_RE.test(id) || id.includes('\0')) {
        return null;
      }
      const result = await esbuildTransform(code, {
        target: 'chrome79',
        format: 'esm',
        loader: 'js',
        sourcemap: true,
      });
      return {
        code: result.code,
        map: result.map,
      };
    },
  };
}

async function loadUniPlugin(bundledPluginPath) {
  const pluginModule = bundledPluginPath
    ? await import(pathToFileURL(bundledPluginPath).href)
    : await import('@dcloudio/vite-plugin-uni');

  return pluginModule.default?.default || pluginModule.default || pluginModule;
}

export default async ({ mode }) => {
  const hbuilderxUniPluginPath = resolveHBuilderXUniPluginPath();
  const AutoImport = (await import('unplugin-auto-import/vite')).default;
  const uni = await loadUniPlugin(hbuilderxUniPluginPath);
  const projectRoot = process.env.VITE_ROOT_DIR || process.cwd();
  const env = loadViteEnv(mode, projectRoot);

  const proxyBase = env.VITE_PROXY_H5_API || '/lapi';
  const proxyTarget = env.VITE_PROXY_URL;

  return {
    esbuild: {
      target: 'chrome79',
    },
    plugins: [
      transformI18nJsonModules(projectRoot),
      AutoImport({
        imports: [
          'vue',
          {
            '@dcloudio/uni-app': [
              'onLoad',
              'onShow',
              'onReady',
              'onHide',
              'onUnload',
              'onPullDownRefresh',
              'onReachBottom',
              'onShareAppMessage',
              'onPageScroll',
              'onTabItemTap',
            ],
            '@/utils/modal.js': ['showNoticeModal'],
          },
        ],
        dts: 'auto-imports.d.ts',
        eslintrc: {
          enabled: true,
        },
      }),
      uni(),
      chrome79DevTransform(),
      // 仅 CLI + rolldown-vite 需要；HBuilderX 自带 vite 无此选项
      ...(hbuilderxUniPluginPath ? [] : [stripUnsupportedRolldownOutputOptions()]),
    ],
    server: {
      host: '0.0.0.0',
      proxy: {
        [proxyBase]: {
          target: proxyTarget,
          changeOrigin: true,
          secure: false,
          ws: true,
          rewrite: path => path.replace(new RegExp(`^${proxyBase}`), ''),
        },
        // 进厂品质联调：仅 /mock-api → 同级 node_mock，其它接口仍走 /lapi
        '/mock-api': {
          target: env.VITE_MOCK_PROXY_URL || 'http://127.0.0.1:3001',
          changeOrigin: true,
          secure: false,
          rewrite: path => path.replace(/^\/mock-api/, ''),
        },
      },
    },
    build: {
      target: 'chrome79',
      terserOptions: {
        compress: {
          drop_console: false,
        },
      },
    },
    optimizeDeps: {
      esbuildOptions: {
        target: 'chrome79',
      },
    },
    css: {
      postcss: {
        plugins: [flexGapFallbackPostcssPlugin(resolveFlexGapPostcssOptions())],
      },
    },
  };
};

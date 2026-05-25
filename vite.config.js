import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const HBUILDERX_UNI_PLUGIN = '/Applications/HBuilderX.app/Contents/HBuilderX/plugins/uniapp-cli-vite/node_modules/@dcloudio/vite-plugin-uni/dist/index.js';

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

function isHBuilderXRuntime() {
  return process.argv.some(item => item.includes('HBuilderX.app') || item.includes('uniapp-cli-vite'));
}

async function loadUniPlugin() {
  const shouldUseBundledPlugin = isHBuilderXRuntime() && fs.existsSync(HBUILDERX_UNI_PLUGIN);
  const pluginModule = shouldUseBundledPlugin
    ? await import(pathToFileURL(HBUILDERX_UNI_PLUGIN).href)
    : await import('@dcloudio/vite-plugin-uni');

  return pluginModule.default?.default || pluginModule.default || pluginModule;
}

export default async ({ mode }) => {
  const uni = await loadUniPlugin();
  const projectRoot = process.env.VITE_ROOT_DIR || process.cwd();
  const env = loadViteEnv(mode, projectRoot);

  const proxyBase = env.VITE_PROXY_H5_API || '/lapi';
  const proxyTarget = env.VITE_PROXY_URL;

  return {
    plugins: [uni(), stripUnsupportedRolldownOutputOptions()],
    server: {
      proxy: {
        [proxyBase]: {
          target: proxyTarget,
          changeOrigin: true,
          secure: false,
          rewrite: path => path.replace(new RegExp(`^${proxyBase}`), ''),
        },
      },
    },
  };
};

import { defineConfig, loadEnv } from 'vite';
import uni from '@dcloudio/vite-plugin-uni';

export default defineConfig(({ mode }) => {
  const projectRoot = process.env.VITE_ROOT_DIR || process.cwd();
  const env = loadEnv(mode, projectRoot, 'VITE_');

  const proxyBase = env.VITE_PROXY_H5_API || '/lapi';
  const proxyTarget = env.VITE_PROXY_URL;

  return {
    plugins: [uni()],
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
});

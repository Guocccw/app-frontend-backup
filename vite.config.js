import { defineConfig, loadEnv } from 'vite';
import uni from '@dcloudio/vite-plugin-uni';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const proxyBase = env.VITE_PROXY_H5_API || '/lapi';
  const proxyTarget = env.VITE_PROXY_URL || 'http://192.168.13.110:32228';
  // const proxyTarget = uni.getStorageSync('login_selected_service_config_item')?.ip || '';
  if (proxyTarget) {
    proxyTarget = `http://${proxyTarget}`;
  }
  const sparkBase = env.VITE_PROXY_SPARK_API || '/sparkapi';
  const sparkTarget =
    env.VITE_PROXY_SPARK_URL || 'https://gendash.sparkinsight.cn';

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
        [sparkBase]: {
          target: sparkTarget,
          changeOrigin: true,
          secure: true,
          rewrite: path => path.replace(new RegExp(`^${sparkBase}`), ''),
        },
      },
    },
  };
});

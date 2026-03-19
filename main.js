import App from './App';
import { createSSRApp } from 'vue';
import api, { API } from './api';
import { createPinia } from 'pinia';
import $t from './locale/index';
import uviewPlus from './uni_modules/uview-plus';
import './uni_modules/uview-plus/theme.scss';
// End of Selection
import './style/index.scss';

export function createApp() {
  const app = createSSRApp(App);
  const pinia = createPinia();

  app.use(api).use(pinia).use($t).use(uviewPlus, () => {
    return {
      options: {
        // 修改$u.config对象的属性
        config: {
          // 修改默认单位为rpx，相当于执行 uni.$u.config.unit = 'rpx'
          unit: 'rpx',
        },
      },
    };
  });


  uni.$API = API;
  return {
    app,
  };
}

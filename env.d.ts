/// <reference types="@dcloudio/types" />

declare module '*.vue' {
  import type { DefineComponent } from 'vue';

  const component: DefineComponent<Record<string, unknown>, Record<string, unknown>, unknown>;
  export default component;
}

// uni-app renderjs：模板中通过 module 名引用，如 :change:payload="renderScript.update"
declare module '@vue/runtime-core' {
  interface ComponentCustomProperties {
    renderScript: {
      update: (payload: unknown) => void;
    };
  }
}

export {};

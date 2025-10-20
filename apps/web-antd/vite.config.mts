import { defineConfig } from '@vben/vite-config';

export default defineConfig(async () => {
  return {
    application: {},
    vite: {
      server: {
        // 移除代理配置，直接使用环境变量中配置的真实API地址
      },
    },
  };
});

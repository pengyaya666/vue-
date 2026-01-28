import { createApp } from 'vue';
import { createPinia } from 'pinia';
import ElementPlus from 'element-plus';
import 'element-plus/dist/index.css';
import * as ElementPlusIconsVue from '@element-plus/icons-vue';
import zhCn from 'element-plus/es/locale/lang/zh-cn';

import App from './App.vue';
import router from './router';

// 创建应用实例
const app = createApp(App);

// 注册所有Element Plus图标
for (const [key, component] of Object.entries(ElementPlusIconsVue)) {
  app.component(key, component);
}

// 全局异常处理器
app.config.errorHandler = (err, vm, info) => {
  console.error('全局错误:', err, info);
  // 这里可以添加错误上报逻辑
};

// 注册Pinia状态管理
app.use(createPinia());

// 注册路由
app.use(router);

// 注册Element Plus
app.use(ElementPlus, {
  locale: zhCn, // 使用中文语言包
  size: 'default' // 默认组件尺寸
});

// 挂载应用
app.mount('#app'); 
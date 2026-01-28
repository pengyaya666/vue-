import { createRouter, createWebHistory } from 'vue-router';
import { useTabsStore } from '@/stores/tabs';

// 视图组件
import HomeView from '@/views/HomeView.vue';
import KnowledgeView from '@/views/KnowledgeView.vue';
import KnowledgeDetailView from '@/views/KnowledgeDetailView.vue';
import HistoryView from '@/views/HistoryView.vue';
import ChatView from '@/views/ChatView.vue';

const routes = [
  {
    path: '/',
    name: 'home',
    component: HomeView,
    meta: { title: '首页' }
  },
  {
    path: '/knowledge',
    name: 'knowledge',
    component: KnowledgeView,
    meta: { title: '知识库' }
  },
  {
    path: '/knowledge/:id',
    name: 'knowledge-detail',
    component: KnowledgeDetailView,
    props: true,
    meta: { title: '知识库详情' }
  },
  {
    path: '/history',
    name: 'history',
    component: HistoryView,
    meta: { title: '历史记录' }
  },
  {
    path: '/chat/:id',
    name: 'chat',
    component: ChatView,
    props: true,
    meta: { title: '对话' }
  }
];

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes
});

// 路由守卫：处理标签页
router.beforeEach((to, from, next) => {
  const tabsStore = useTabsStore();
  
  // 根据路由生成标签页配置
  let tabConfig = {
    id: to.name,
    title: to.meta.title,
    route: { name: to.name }
  };
  
  // 处理带参数的路由
  if (to.params.id) {
    tabConfig.id = `${to.name}-${to.params.id}`;
    
    // 知识库详情页标题
    if (to.name === 'knowledge-detail') {
      tabConfig.title = `知识库: ${to.params.id}`;
      tabConfig.route = { name: to.name, params: { id: to.params.id } };
    }
    
    // 对话页标题
    if (to.name === 'chat') {
      tabConfig.title = `对话`;
      tabConfig.route = { name: to.name, params: { id: to.params.id } };
    }
  }
  
  // 添加或激活标签页
  tabsStore.addTab(tabConfig);
  
  next();
});

export default router; 
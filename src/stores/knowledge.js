import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import api from '@/api';

// 模拟知识库数据
const mockKnowledgeData = [
  {
    id: "1",
    title: "Vue 3 基础知识",
    description: "包含Vue 3的基本概念和使用方法",
    content: "# Vue 3 基础知识\n\n## 组合式API\n\n组合式API (Composition API) 是Vue 3的一大特点，它允许我们使用函数式的方式编写组件逻辑。\n\n### ref和reactive\n\n在Vue 3中，我们可以使用`ref`和`reactive`来创建响应式状态。\n\n```js\nimport { ref, reactive } from 'vue'\n\n// 使用ref\nconst count = ref(0)\n\n// 使用reactive\nconst state = reactive({\n  count: 0,\n  name: 'Vue'\n})\n```\n\n## 生命周期钩子\n\nVue 3中的生命周期钩子前缀为`on`，例如：\n\n```js\nimport { onMounted, onUpdated, onUnmounted } from 'vue'\n\nonMounted(() => {\n  console.log('组件已挂载')\n})\n```\n\n## 计算属性和侦听器\n\n```js\nimport { ref, computed, watch } from 'vue'\n\nconst count = ref(0)\n\n// 计算属性\nconst doubleCount = computed(() => count.value * 2)\n\n// 侦听器\nwatch(count, (newValue, oldValue) => {\n  console.log(`count从${oldValue}变为${newValue}`)\n})\n```",
    createdAt: "2024-03-20T10:30:00.000Z",
    updatedAt: "2024-03-20T10:30:00.000Z",
    tags: ["Vue", "前端", "JavaScript"],
    files: [
      {
        id: "file1",
        name: "Vue3基础示例代码.zip",
        type: "zip",
        size: 1024 * 1024 * 2.5, // 2.5MB
        uploadDate: "2024-03-20T11:15:00.000Z",
        url: "#"
      },
      {
        id: "file2",
        name: "Vue3学习笔记.pdf",
        type: "pdf",
        size: 1024 * 1024 * 1.8, // 1.8MB
        uploadDate: "2024-03-21T09:30:00.000Z",
        url: "#"
      }
    ]
  },
  {
    id: "2",
    title: "Pinia 状态管理",
    description: "Pinia是Vue的官方状态管理库，替代Vuex",
    content: "# Pinia 状态管理\n\nPinia 是 Vue 的官方状态管理库，是 Vuex 的替代品。\n\n## 基本用法\n\n```js\n// stores/counter.js\nimport { defineStore } from 'pinia'\n\nexport const useCounterStore = defineStore('counter', {\n  state: () => ({\n    count: 0,\n  }),\n  getters: {\n    doubleCount: (state) => state.count * 2,\n  },\n  actions: {\n    increment() {\n      this.count++\n    },\n  },\n})\n```\n\n## 在组件中使用\n\n```js\nimport { useCounterStore } from '@/stores/counter'\n\nexport default {\n  setup() {\n    const counter = useCounterStore()\n\n    counter.count++\n    // 或者使用action\n    counter.increment()\n\n    return {\n      counter,\n    }\n  },\n}\n```\n\n## 组合式API写法\n\n```js\nimport { defineStore } from 'pinia'\n\nexport const useCounterStore = defineStore('counter', () => {\n  const count = ref(0)\n  const doubleCount = computed(() => count.value * 2)\n  function increment() {\n    count.value++\n  }\n\n  return { count, doubleCount, increment }\n})\n```",
    createdAt: "2024-03-21T09:15:00.000Z",
    updatedAt: "2024-03-21T09:15:00.000Z",
    tags: ["Pinia", "Vue", "状态管理"],
    files: [
      {
        id: "file3",
        name: "Pinia项目实战.pptx",
        type: "pptx",
        size: 1024 * 1024 * 3.2, // 3.2MB
        uploadDate: "2024-03-22T14:45:00.000Z",
        url: "#"
      }
    ]
  },
  {
    id: "3",
    title: "Vue Router 路由管理",
    description: "Vue Router是Vue.js官方的路由管理器",
    content: "# Vue Router 路由管理\n\nVue Router 是 Vue.js 官方的路由管理器。它和 Vue.js 核心深度集成，让用构建单页面应用变得易如反掌。\n\n## 基本使用\n\n```js\nimport { createRouter, createWebHistory } from 'vue-router'\n\nconst routes = [\n  { path: '/', component: Home },\n  { path: '/about', component: About },\n]\n\nconst router = createRouter({\n  history: createWebHistory(),\n  routes,\n})\n```\n\n## 动态路由匹配\n\n```js\nconst routes = [\n  // 动态路径参数以冒号开头\n  { path: '/user/:id', component: User },\n]\n```\n\n访问组件中的路由参数：\n\n```js\nconst route = useRoute()\nconsole.log(route.params.id)\n```\n\n## 路由导航守卫\n\n```js\nrouter.beforeEach((to, from) => {\n  // 返回 false 以取消导航\n  return true\n})\n```",
    createdAt: "2024-03-23T11:20:00.000Z",
    updatedAt: "2024-03-23T11:20:00.000Z",
    tags: ["Vue", "Vue Router", "前端"],
    files: [
      {
        id: "file4",
        name: "Vue Router示例代码.zip",
        type: "zip",
        size: 1024 * 1024 * 1.5, // 1.5MB
        uploadDate: "2024-03-24T10:30:00.000Z",
        url: "#"
      }
    ]
  }
];

export const useKnowledgeStore = defineStore('knowledge', () => {
  // 知识库列表
  const knowledgeList = ref([]);
  // 当前查看的知识库详情
  const currentKnowledge = ref(null);
  // 加载状态
  const loading = ref(false);
  
  // 加载知识库列表
  async function loadKnowledgeList() {
    loading.value = true;
    try {
      const response = await api.get('/knowledge');
      console.log('API response:', response);
      
      if (response.data && Array.isArray(response.data) && response.data.length > 0) {
        knowledgeList.value = response.data;
      } else {
        console.log('使用模拟数据');
        knowledgeList.value = mockKnowledgeData;
      }
    } catch (error) {
      console.error('获取知识库列表失败:', error);
      console.log('错误时使用模拟数据');
      knowledgeList.value = mockKnowledgeData;
    } finally {
      loading.value = false;
    }
  }
  
  // 加载知识库详情
  async function loadKnowledgeDetail(id) {
    loading.value = true;
    console.log('加载知识库详情, ID:', id);
    
    try {
      const response = await api.get(`/knowledge/${id}`);
      console.log('知识库详情API响应:', response.data);
      
      if (response.data) {
        currentKnowledge.value = response.data;
      } else {
        console.log('从模拟数据中查找知识库详情');
        // 从模拟数据中查找
        currentKnowledge.value = mockKnowledgeData.find(item => item.id === id);
      }
      
      // 确保文件列表存在
      if (currentKnowledge.value && (!currentKnowledge.value.files || !Array.isArray(currentKnowledge.value.files))) {
        console.log('初始化文件列表为空数组');
        currentKnowledge.value.files = [];
      }
      
      console.log('最终使用的知识库详情:', currentKnowledge.value);
    } catch (error) {
      console.error('获取知识库详情失败:', error);
      
      // 使用模拟数据
      console.log('从模拟数据中查找知识库详情(异常处理)');
      currentKnowledge.value = mockKnowledgeData.find(item => item.id === id);
      
      // 确保文件列表存在
      if (currentKnowledge.value && (!currentKnowledge.value.files || !Array.isArray(currentKnowledge.value.files))) {
        console.log('初始化文件列表为空数组(异常处理)');
        currentKnowledge.value.files = [];
      }
      
      console.log('(异常处理)最终使用的知识库详情:', currentKnowledge.value);
    } finally {
      loading.value = false;
    }
  }
  
  // 搜索知识库
  async function searchKnowledge(query) {
    loading.value = true;
    try {
      const response = await api.get('/knowledge', {
        params: { q: query }
      });
      return response.data && response.data.length ? response.data : mockKnowledgeData;
    } catch (error) {
      console.error('搜索知识库失败:', error);
      return mockKnowledgeData;
    } finally {
      loading.value = false;
    }
  }
  
  // 创建知识库
  async function createKnowledge(knowledgeData) {
    loading.value = true;
    try {
      const response = await api.post('/knowledge', knowledgeData);
      console.log('创建知识库成功:', response.data);
      return response.data;
    } catch (error) {
      console.error('创建知识库失败:', error);
      
      // 模拟成功，更新本地状态
      console.log('模拟创建知识库成功');
      knowledgeList.value.push(knowledgeData);
      return knowledgeData;
    } finally {
      loading.value = false;
    }
  }
  
  // 更新知识库
  async function updateKnowledge(knowledgeData) {
    loading.value = true;
    try {
      const response = await api.put(`/knowledge/${knowledgeData.id}`, knowledgeData);
      console.log('更新知识库成功:', response.data);
      
      // 更新当前查看的知识库（如果是同一个）
      if (currentKnowledge.value && currentKnowledge.value.id === knowledgeData.id) {
        // 保留原有的文件列表
        const files = currentKnowledge.value.files || [];
        currentKnowledge.value = {
          ...knowledgeData,
          files
        };
      }
      
      return response.data;
    } catch (error) {
      console.error('更新知识库失败:', error);
      
      // 模拟成功，更新本地状态
      console.log('模拟更新知识库成功');
      
      // 更新知识库列表
      const index = knowledgeList.value.findIndex(item => item.id === knowledgeData.id);
      if (index !== -1) {
        const files = knowledgeList.value[index].files || [];
        knowledgeList.value[index] = {
          ...knowledgeData,
          files
        };
      }
      
      // 更新当前查看的知识库（如果是同一个）
      if (currentKnowledge.value && currentKnowledge.value.id === knowledgeData.id) {
        const files = currentKnowledge.value.files || [];
        currentKnowledge.value = {
          ...knowledgeData,
          files
        };
      }
      
      return knowledgeData;
    } finally {
      loading.value = false;
    }
  }
  
  // 删除知识库
  async function deleteKnowledge(id) {
    loading.value = true;
    try {
      await api.delete(`/knowledge/${id}`);
      console.log('删除知识库成功');
      
      // 更新知识库列表
      knowledgeList.value = knowledgeList.value.filter(item => item.id !== id);
      
      // 清除当前知识库（如果是同一个）
      if (currentKnowledge.value && currentKnowledge.value.id === id) {
        currentKnowledge.value = null;
      }
      
      return true;
    } catch (error) {
      console.error('删除知识库失败:', error);
      
      // 模拟成功，更新本地状态
      console.log('模拟删除知识库成功');
      
      // 更新知识库列表
      knowledgeList.value = knowledgeList.value.filter(item => item.id !== id);
      
      // 清除当前知识库（如果是同一个）
      if (currentKnowledge.value && currentKnowledge.value.id === id) {
        currentKnowledge.value = null;
      }
      
      return true;
    } finally {
      loading.value = false;
    }
  }
  
  // 添加文件到知识库
  async function addFilesToKnowledge(knowledgeId, files) {
    console.log('添加文件到知识库:', knowledgeId, files);
    
    try {
      // 尝试调用API
      await api.post(`/knowledge/${knowledgeId}/files`, { files });
      
      // 更新本地状态
      if (currentKnowledge.value && currentKnowledge.value.id === knowledgeId) {
        if (!currentKnowledge.value.files) {
          currentKnowledge.value.files = [];
        }
        currentKnowledge.value.files = [...currentKnowledge.value.files, ...files];
        console.log('更新后的文件列表:', currentKnowledge.value.files);
      }
      return true;
    } catch (error) {
      console.error('添加文件失败:', error);
      
      // 模拟成功，更新本地状态
      if (currentKnowledge.value && currentKnowledge.value.id === knowledgeId) {
        if (!currentKnowledge.value.files) {
          currentKnowledge.value.files = [];
        }
        currentKnowledge.value.files = [...currentKnowledge.value.files, ...files];
        console.log('(错误处理)更新后的文件列表:', currentKnowledge.value.files);
      }
      return true;
    }
  }
  
  // 从知识库删除文件
  async function deleteFileFromKnowledge(knowledgeId, fileId) {
    console.log('删除文件:', knowledgeId, fileId);
    
    try {
      // 尝试调用API
      await api.delete(`/knowledge/${knowledgeId}/files/${fileId}`);
      
      // 更新本地状态
      if (currentKnowledge.value && currentKnowledge.value.id === knowledgeId) {
        currentKnowledge.value.files = currentKnowledge.value.files.filter(
          file => file.id !== fileId
        );
        console.log('删除后的文件列表:', currentKnowledge.value.files);
      }
      return true;
    } catch (error) {
      console.error('删除文件失败:', error);
      
      // 模拟成功，更新本地状态
      if (currentKnowledge.value && currentKnowledge.value.id === knowledgeId) {
        currentKnowledge.value.files = currentKnowledge.value.files.filter(
          file => file.id !== fileId
        );
        console.log('(错误处理)删除后的文件列表:', currentKnowledge.value.files);
      }
      return true;
    }
  }
  
  // 添加浏览历史记录
  async function addToHistory(historyRecord) {
    try {
      await api.post('/history', historyRecord);
    } catch (error) {
      console.error('添加历史记录失败:', error);
    }
  }
  
  return {
    knowledgeList,
    currentKnowledge,
    loading,
    loadKnowledgeList,
    loadKnowledgeDetail,
    searchKnowledge,
    createKnowledge,
    updateKnowledge,
    deleteKnowledge,
    addFilesToKnowledge,
    deleteFileFromKnowledge,
    addToHistory
  };
});
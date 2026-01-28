import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import api from '@/api';

// 模拟历史记录数据
const mockHistoryData = [
  {
    id: "1",
    title: "Vue 3组合式API查询",
    type: "chat",
    chatId: "chat-1",
    timestamp: "2024-03-22T14:20:00.000Z"
  },
  {
    id: "2",
    title: "查看Pinia状态管理文档",
    type: "knowledge",
    knowledgeId: "2",
    timestamp: "2024-03-21T09:20:00.000Z"
  },
  {
    id: "3",
    title: "Vue 3响应式系统研究",
    type: "knowledge",
    knowledgeId: "1",
    timestamp: "2024-03-20T11:15:00.000Z"
  },
  {
    id: "4",
    title: "Element Plus组件使用问题",
    type: "chat",
    chatId: "chat-2",
    timestamp: "2024-03-19T16:30:00.000Z"
  },
  {
    id: "5",
    title: "Vite构建配置优化",
    type: "knowledge",
    knowledgeId: "3",
    timestamp: "2024-03-18T10:00:00.000Z"
  },
  {
    id: "6",
    title: "前端性能优化讨论",
    type: "chat",
    chatId: "chat-3",
    timestamp: "2024-03-17T13:45:00.000Z"
  },
  {
    id: "7",
    title: "Vue Router用法总结",
    type: "knowledge",
    knowledgeId: "4",
    timestamp: "2024-03-16T09:30:00.000Z"
  },
  {
    id: "8",
    title: "CSS Grid布局技巧",
    type: "chat",
    chatId: "chat-4",
    timestamp: "2024-03-15T15:20:00.000Z"
  }
];

export const useHistoryStore = defineStore('history', () => {
  // 历史记录列表
  const historyList = ref([]);
  // 加载状态
  const loading = ref(false);
  // 总记录数
  const totalCount = ref(0);
  
  // 加载历史记录
  async function loadHistory(params = {}) {
    loading.value = true;
    try {
      const response = await api.get('/history', { params });
      
      if (response.data && Array.isArray(response.data) && response.data.length > 0) {
        historyList.value = response.data;
        
        // 获取总数
        const countHeader = response.headers['x-total-count'];
        totalCount.value = countHeader ? parseInt(countHeader) : response.data.length;
      } else {
        console.log('使用模拟历史记录数据');
        
        // 处理过滤
        let filteredData = [...mockHistoryData];
        
        // 类型过滤
        if (params.type && params.type !== 'all') {
          filteredData = filteredData.filter(item => item.type === params.type);
        }
        
        // 日期过滤
        if (params.timestamp_gte) {
          const startDate = new Date(params.timestamp_gte);
          filteredData = filteredData.filter(item => new Date(item.timestamp) >= startDate);
        }
        
        if (params.timestamp_lte) {
          const endDate = new Date(params.timestamp_lte);
          filteredData = filteredData.filter(item => new Date(item.timestamp) <= endDate);
        }
        
        // 排序
        if (params._sort === 'timestamp') {
          filteredData.sort((a, b) => {
            const dateA = new Date(a.timestamp);
            const dateB = new Date(b.timestamp);
            return params._order === 'desc' ? dateB - dateA : dateA - dateB;
          });
        }
        
        // 分页
        const page = params._page || 1;
        const limit = params._limit || 10;
        const start = (page - 1) * limit;
        const end = start + limit;
        
        historyList.value = filteredData.slice(start, end);
        totalCount.value = filteredData.length;
      }
    } catch (error) {
      console.error('获取历史记录失败:', error);
      console.log('错误时使用模拟历史记录数据');
      
      // 使用模拟数据
      historyList.value = mockHistoryData;
      totalCount.value = mockHistoryData.length;
    } finally {
      loading.value = false;
    }
  }
  
  // 删除历史记录
  async function deleteHistory(id) {
    try {
      await api.delete(`/history/${id}`);
      return true;
    } catch (error) {
      console.error('删除历史记录失败:', error);
      
      // 模拟删除成功
      console.log('模拟删除历史记录成功');
      return true;
    }
  }
  
  // 添加历史记录
  async function addHistory(historyRecord) {
    try {
      await api.post('/history', historyRecord);
      return true;
    } catch (error) {
      console.error('添加历史记录失败:', error);
      return false;
    }
  }
  
  return {
    historyList,
    totalCount,
    loading,
    loadHistory,
    deleteHistory,
    addHistory
  };
}); 
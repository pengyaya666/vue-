<template>
  <div class="history-view">
    <div class="page-header">
      <h1>历史记录</h1>
      <div class="filter-actions">
        <el-radio-group v-model="filterType" size="large">
          <el-radio-button label="all">全部</el-radio-button>
          <el-radio-button label="chat">对话</el-radio-button>
          <el-radio-button label="knowledge">知识库</el-radio-button>
        </el-radio-group>
        
        <el-date-picker
          v-model="dateRange"
          type="daterange"
          range-separator="至"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          :size="'default'"
          style="margin-left: 10px;"
          @change="handleDateRangeChange"
        />
      </div>
    </div>
    
    <el-table
      :data="historyList"
      style="width: 100%"
      v-loading="loading"
      empty-text="暂无历史记录"
    >
      <el-table-column prop="title" label="标题" min-width="200" />
      <el-table-column label="类型" width="120">
        <template #default="scope">
          <el-tag :type="getTypeTagType(scope.row.type)">
            {{ getTypeLabel(scope.row.type) }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="时间" width="180">
        <template #default="scope">
          {{ formatDate(scope.row.timestamp) }}
        </template>
      </el-table-column>
      <el-table-column fixed="right" label="操作" width="150">
        <template #default="scope">
          <el-button link type="primary" @click="openHistoryItem(scope.row)">
            查看
          </el-button>
          <el-button link type="danger" @click="deleteHistoryItem(scope.row)">
            删除
          </el-button>
        </template>
      </el-table-column>
    </el-table>
    
    <div class="pagination-container">
      <el-pagination
        background
        layout="prev, pager, next"
        :total="totalCount"
        :page-size="pageSize"
        :current-page="currentPage"
        @current-change="handlePageChange"
      />
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue';
import { useRouter } from 'vue-router';
import { useTabsStore } from '@/stores/tabs';
import { useHistoryStore } from '@/stores/history';
import { ElMessage, ElMessageBox } from 'element-plus';

const router = useRouter();
const tabsStore = useTabsStore();
const historyStore = useHistoryStore();

// 状态
const pageSize = ref(10);
const currentPage = ref(1);
const filterType = ref('all');
const dateRange = ref(null);

// 从 store 中获取数据
const historyList = computed(() => historyStore.historyList);
const totalCount = computed(() => historyStore.totalCount);
const loading = computed(() => historyStore.loading);

// 格式化日期
const formatDate = (dateString) => {
  return new Date(dateString).toLocaleString();
};

// 获取类型标签
const getTypeLabel = (type) => {
  return type === 'chat' ? '对话' : '知识库';
};

// 获取标签类型
const getTypeTagType = (type) => {
  return type === 'chat' ? 'success' : 'info';
};

// 获取历史记录
const fetchHistory = async () => {
  // 构建查询参数
  let queryParams = {
    _page: currentPage.value,
    _limit: pageSize.value,
    _sort: 'timestamp',
    _order: 'desc'
  };
  
  // 添加类型过滤
  if (filterType.value !== 'all') {
    queryParams.type = filterType.value;
  }
  
  // 添加日期过滤
  if (dateRange.value && dateRange.value.length === 2) {
    const startDate = dateRange.value[0].toISOString();
    const endDate = dateRange.value[1].toISOString();
    queryParams.timestamp_gte = startDate;
    queryParams.timestamp_lte = endDate;
  }
  
  // 使用 store 加载数据
  await historyStore.loadHistory(queryParams);
};

// 打开历史记录项
const openHistoryItem = (item) => {
  if (item.type === 'chat') {
    const tabConfig = {
      id: `chat-${item.chatId}`,
      title: '对话',
      route: { name: 'chat', params: { id: item.chatId } }
    };
    
    tabsStore.addTab(tabConfig);
    router.push({ name: 'chat', params: { id: item.chatId } });
  } else {
    const tabConfig = {
      id: `knowledge-${item.knowledgeId}`,
      title: `知识库: ${item.title}`,
      route: { name: 'knowledge-detail', params: { id: item.knowledgeId } }
    };
    
    tabsStore.addTab(tabConfig);
    router.push({ name: 'knowledge-detail', params: { id: item.knowledgeId } });
  }
};

// 删除历史记录项
const deleteHistoryItem = (item) => {
  ElMessageBox.confirm(
    '确定要删除这条历史记录吗？',
    '警告',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(async () => {
    try {
      const success = await historyStore.deleteHistory(item.id);
      if (success) {
        ElMessage.success('删除成功');
        // 重新获取数据
        fetchHistory();
      } else {
        ElMessage.error('删除失败');
      }
    } catch (error) {
      console.error('删除历史记录失败', error);
      ElMessage.error('删除历史记录失败');
    }
  }).catch(() => {
    // 取消删除
  });
};

// 页码变化
const handlePageChange = (page) => {
  currentPage.value = page;
  fetchHistory();
};

// 日期范围变化
const handleDateRangeChange = () => {
  currentPage.value = 1; // 重置到第一页
  fetchHistory();
};

// 监听过滤器变化
watch(filterType, () => {
  currentPage.value = 1; // 重置到第一页
  fetchHistory();
});

// 组件挂载时获取数据
onMounted(() => {
  fetchHistory();
});
</script>

<style scoped>
.history-view {
  padding: 20px;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.page-header h1 {
  font-size: 24px;
  margin: 0;
}

.filter-actions {
  display: flex;
  align-items: center;
}

.pagination-container {
  margin-top: 20px;
  display: flex;
  justify-content: center;
}
</style> 
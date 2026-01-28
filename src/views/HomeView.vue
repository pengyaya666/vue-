<template>
  <div class="home-view">
    <div class="welcome-section">
      <h1>欢迎使用AI知识库助手</h1>
      <p>您可以通过对话模式与AI进行交流，也可以浏览和搜索知识库</p>
    </div>
    
    <div class="action-cards">
      <el-card class="action-card" @click="startNewChat">
        <template #header>
          <div class="card-header">
            <el-icon><ChatDotRound /></el-icon>
            <span>开始新对话</span>
          </div>
        </template>
        <div class="card-content">
          与AI进行自然语言对话，快速获取您需要的信息
        </div>
      </el-card>
      
      <el-card class="action-card" @click="browseKnowledge">
        <template #header>
          <div class="card-header">
            <el-icon><Files /></el-icon>
            <span>浏览知识库</span>
          </div>
        </template>
        <div class="card-content">
          查看和搜索结构化的知识内容，深入了解相关主题
        </div>
      </el-card>
      
      <el-card class="action-card" @click="viewHistory">
        <template #header>
          <div class="card-header">
            <el-icon><Clock /></el-icon>
            <span>历史记录</span>
          </div>
        </template>
        <div class="card-content">
          查看您之前的对话和知识库浏览记录
        </div>
      </el-card>
    </div>
    
    <div class="recent-section" v-if="recentItems.length > 0">
      <h2>最近浏览</h2>
      <el-table :data="recentItems" style="width: 100%">
        <el-table-column prop="title" label="标题" width="280" />
        <el-table-column prop="typeLabel" label="类型" width="120" />
        <el-table-column prop="timeLabel" label="时间" width="180" />
        <el-table-column fixed="right" label="操作" width="120">
          <template #default="scope">
            <el-button link type="primary" @click="openItem(scope.row)">查看</el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { ChatDotRound, Files, Clock } from '@element-plus/icons-vue';
import { useTabsStore } from '@/stores/tabs';
import { useHistoryStore } from '@/stores/history';

const router = useRouter();
const tabsStore = useTabsStore();
const historyStore = useHistoryStore();

// 获取最近浏览记录，显示最多5条
const recentItems = computed(() => {
  // 格式化数据用于显示
  return historyStore.historyList.slice(0, 5).map(item => ({
    ...item,
    typeLabel: item.type === 'chat' ? '对话' : '知识库',
    timeLabel: new Date(item.timestamp).toLocaleString()
  }));
});

// 获取最近浏览记录
const fetchRecentItems = async () => {
  try {
    // 获取5条最新历史记录
    await historyStore.loadHistory({
      _sort: 'timestamp',
      _order: 'desc',
      _limit: 5
    });
  } catch (error) {
    console.error('获取历史记录失败', error);
  }
};

// 导航功能
const startNewChat = () => {
  // 创建新对话，通常会生成一个唯一ID
  const chatId = `chat-${Date.now()}`;
  
  const tabConfig = {
    id: `chat-${chatId}`,
    title: '新对话',
    route: { name: 'chat', params: { id: chatId } }
  };
  
  tabsStore.addTab(tabConfig);
  router.push({ name: 'chat', params: { id: chatId } });
};

const browseKnowledge = () => {
  const tabConfig = {
    id: 'knowledge',
    title: '知识库',
    route: { name: 'knowledge' }
  };
  
  tabsStore.addTab(tabConfig);
  router.push({ name: 'knowledge' });
};

const viewHistory = () => {
  const tabConfig = {
    id: 'history',
    title: '历史记录',
    route: { name: 'history' }
  };
  
  tabsStore.addTab(tabConfig);
  router.push({ name: 'history' });
};

// 打开历史记录项
const openItem = (item) => {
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
      title: `知识库: ${item.title || item.knowledgeId}`,
      route: { name: 'knowledge-detail', params: { id: item.knowledgeId } }
    };
    
    tabsStore.addTab(tabConfig);
    router.push({ name: 'knowledge-detail', params: { id: item.knowledgeId } });
  }
};

onMounted(() => {
  fetchRecentItems();
});
</script>

<style scoped>
.home-view {
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;
}

.welcome-section {
  text-align: center;
  margin-bottom: 40px;
}

.welcome-section h1 {
  font-size: 28px;
  margin-bottom: 10px;
  color: #303133;
}

.welcome-section p {
  font-size: 16px;
  color: #606266;
}

.action-cards {
  display: flex;
  gap: 20px;
  margin-bottom: 40px;
  flex-wrap: wrap;
}

.action-card {
  flex: 1;
  min-width: 250px;
  cursor: pointer;
  transition: transform 0.3s, box-shadow 0.3s;
}

.action-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 10px 20px rgba(0, 0, 0, 0.1);
}

.card-header {
  display: flex;
  align-items: center;
  font-size: 18px;
}

.card-header .el-icon {
  margin-right: 8px;
  font-size: 20px;
}

.card-content {
  color: #606266;
  line-height: 1.5;
}

.recent-section {
  margin-top: 30px;
}

.recent-section h2 {
  font-size: 20px;
  margin-bottom: 15px;
  color: #303133;
}
</style> 
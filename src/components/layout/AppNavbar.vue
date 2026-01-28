<template>
  <nav class="app-navbar">
    <div class="tabs-container">
      <el-tabs
        v-model="activeTab"
        type="card"
        closable
        @tab-remove="removeTab"
        @tab-click="handleTabClick"
      >
        <el-tab-pane
          v-for="tab in tabs"
          :key="tab.id"
          :label="tab.title"
          :name="tab.id"
          :closable="tab.id !== 'home'"
        >
        </el-tab-pane>
      </el-tabs>
    </div>
    <div class="user-actions">
      <el-tooltip content="设置" placement="bottom">
        <el-button circle>
          <el-icon><Setting /></el-icon>
        </el-button>
      </el-tooltip>
      <el-tooltip content="帮助" placement="bottom">
        <el-button circle>
          <el-icon><QuestionFilled /></el-icon>
        </el-button>
      </el-tooltip>
    </div>
  </nav>
</template>

<script setup>
import { useRouter } from 'vue-router';
import { useTabsStore } from '@/stores/tabs';
import { storeToRefs } from 'pinia';
import { watch } from 'vue';
import { Setting, QuestionFilled } from '@element-plus/icons-vue';

const router = useRouter();
const tabsStore = useTabsStore();
const { tabs, activeTab } = storeToRefs(tabsStore);

// 移除标签页
const removeTab = (tabName) => {
  // 移除标签前先记住当前活动标签
  const currentActiveTab = activeTab.value;
  
  // 移除标签并自动设置新的活动标签
  tabsStore.removeTab(tabName);
  
  // 如果活动标签改变了，则导航到新的活动标签页
  if (currentActiveTab !== activeTab.value) {
    const newActiveTab = tabs.value.find(tab => tab.id === activeTab.value);
    if (newActiveTab && newActiveTab.route) {
      router.push(newActiveTab.route);
    }
  }
};

// 点击标签页
const handleTabClick = (tab) => {
  const clickedTab = tabs.value.find(t => t.id === tab.props.name);
  if (clickedTab && clickedTab.route) {
    router.push(clickedTab.route);
  }
};

// 监听activeTab变化，确保路由同步更新
watch(activeTab, (newActiveTab) => {
  const currentTab = tabs.value.find(tab => tab.id === newActiveTab);
  if (currentTab && currentTab.route) {
    router.push(currentTab.route);
  }
});
</script>

<style scoped>
.app-navbar {
  padding: 0 16px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.tabs-container {
  flex: 1;
  overflow-x: auto;
}

.user-actions {
  display: flex;
  gap: 8px;
  margin-left: 16px;
}

:deep(.el-tabs__header) {
  margin-bottom: 0;
}

:deep(.el-tabs__nav) {
  border: none;
}
</style> 
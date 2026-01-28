<template>
  <div class="sidebar">
    <div class="user-profile">
      <el-avatar :size="50" class="user-avatar" @click="showUserMenu = !showUserMenu">
        <el-icon><User /></el-icon>
      </el-avatar>
      <div class="user-nickname">智慧探索家</div>
      <el-dropdown v-if="showUserMenu" class="user-menu">
        <span class="user-name">{{ userName }}</span>
        <template #dropdown>
          <el-dropdown-menu>
            <el-dropdown-item>个人设置</el-dropdown-item>
            <el-dropdown-item>退出登录</el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown>
    </div>
    
    <div class="nav-menu">
      <div 
        class="nav-item" 
        :class="{ active: activeMenu === 'home' }"
        @click="navigateTo('home')">
        <el-icon><ChatLineRound /></el-icon>
        <span>对话</span>
      </div>
      <div 
        class="nav-item" 
        :class="{ active: activeMenu === 'knowledge' }"
        @click="navigateTo('knowledge')">
        <el-icon><Files /></el-icon>
        <span>知识库</span>
      </div>
      <div 
        class="nav-item" 
        :class="{ active: activeMenu === 'history' }"
        @click="navigateTo('history')">
        <el-icon><Clock /></el-icon>
        <span>历史记录</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';
import { useTabsStore } from '@/stores/tabs';
import { useRouter, useRoute } from 'vue-router';
import { ChatLineRound, Files, Clock, User } from '@element-plus/icons-vue';

const router = useRouter();
const route = useRoute();
const tabsStore = useTabsStore();

const userAvatar = ref('');
const userName = ref('用户名');
const showUserMenu = ref(false);

const activeMenu = computed(() => {
  return route.name;
});

const navigateTo = (menuName) => {
  // 根据菜单名称添加或激活标签页
  const tabConfig = {
    id: menuName,
    title: menuName === 'home' ? '首页' : 
           menuName === 'knowledge' ? '知识库' : '历史记录',
    route: { name: menuName }
  };
  
  tabsStore.addTab(tabConfig);
  router.push({ name: menuName });
};
</script>

<style scoped>
.sidebar {
  display: flex;
  flex-direction: column;
  height: 100%;
  background-color: #f8f9fa;
  padding: 20px 0;
}

.user-profile {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 20px 0;
  position: relative;
}

.user-nickname {
  margin-top: 8px;
  font-size: 16px;
  font-weight: 500;
  color: #333;
}

.user-menu {
  margin-top: 10px;
}

.nav-menu {
  margin-top: 30px;
}

.nav-item {
  display: flex;
  align-items: center;
  padding: 12px 24px;
  cursor: pointer;
  transition: background-color 0.3s;
}

.nav-item:hover {
  background-color: #e9ecef;
}

.nav-item.active {
  background-color: #e9ecef;
  font-weight: bold;
}

.nav-item i {
  margin-right: 10px;
}

.user-avatar {
  background-color: #409eff;
  cursor: pointer;
}

.user-avatar :deep(.el-icon) {
  font-size: 30px;
  color: #ffffff;
}
</style> 
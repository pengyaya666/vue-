<template>
  <div class="app-container">
    <AppSidebar class="app-sidebar" />
    <div class="app-main">
      <AppNavbar class="app-navbar" />
      <div class="app-content">
        <router-view v-slot="{ Component }">
          <keep-alive>
            <component :is="Component" />
          </keep-alive>
        </router-view>
      </div>
    </div>
  </div>
</template>

<script setup>
import AppSidebar from '@/components/layout/AppSidebar.vue';
import AppNavbar from '@/components/layout/AppNavbar.vue';
</script>

<style scoped>
.app-container {
  display: flex;
  height: 100vh;
  width: 100vw;
  overflow: hidden;
}

.app-sidebar {
  width: 260px;
  height: 100%;
  border-right: 1px solid #eee;
}

.app-main {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.app-navbar {
  height: 64px;
  border-bottom: 1px solid #eee;
}

.app-content {
  flex: 1;
  overflow: auto;
  padding: 20px;
}
</style> 
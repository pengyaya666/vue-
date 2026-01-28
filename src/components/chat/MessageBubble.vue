<template>
  <div class="message-bubble" :class="[message.role]">
    <div class="avatar">
      <el-avatar :size="40" :icon="avatarIcon" />
    </div>
    <div class="content">
      <div class="role-name">{{ roleName }}</div>
      <div class="message-content" v-if="!isLoading">
        <div v-html="renderedContent"></div>
      </div>
      <div class="message-loading" v-else>
        <el-skeleton :rows="3" animated />
      </div>
      <div class="timestamp">{{ formattedTime }}</div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue';
import { marked } from 'marked';
import { User, Service } from '@element-plus/icons-vue';
import DOMPurify from 'dompurify';

const props = defineProps({
  message: {
    type: Object,
    required: true
  },
  isLoading: {
    type: Boolean,
    default: false
  }
});

// 头像图标
const avatarIcon = computed(() => {
  return props.message.role === 'user' ? User : Service;
});

// 角色名称
const roleName = computed(() => {
  return props.message.role === 'user' ? '用户' : 'AI助手';
});

// 格式化时间
const formattedTime = computed(() => {
  if (!props.message.timestamp) return '';
  
  const date = new Date(props.message.timestamp);
  return date.toLocaleString('zh-CN', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  });
});

// 渲染Markdown内容
const renderedContent = computed(() => {
  if (!props.message.content) return '';
  
  // 使用DOMPurify防止XSS攻击
  return DOMPurify.sanitize(marked(props.message.content));
});
</script>

<style scoped>
.message-bubble {
  display: flex;
  margin-bottom: 20px;
}

.avatar {
  margin-right: 12px;
}

.content {
  flex: 1;
  background-color: #f7f7f7;
  border-radius: 8px;
  padding: 12px;
  max-width: calc(100% - 60px);
}

.message-bubble.user .content {
  background-color: #e6f7ff;
}

.role-name {
  font-weight: bold;
  margin-bottom: 5px;
}

.message-content {
  white-space: pre-wrap;
  word-break: break-word;
}

.message-content :deep(pre) {
  background-color: #f0f0f0;
  padding: 10px;
  border-radius: 4px;
  overflow-x: auto;
}

.message-content :deep(code) {
  background-color: #f0f0f0;
  padding: 2px 4px;
  border-radius: 4px;
}

.timestamp {
  margin-top: 5px;
  font-size: 12px;
  color: #999;
  text-align: right;
}
</style> 
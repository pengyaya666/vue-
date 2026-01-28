<template>
  <div class="chat-view">
    <div class="chat-header">
      <h1>{{ chatTitle }}</h1>
    </div>
    
    <div class="messages-container" ref="messagesContainerRef">
      <div 
        v-for="message in messages" 
        :key="message.id" 
        :class="['message', message.type]"
      >
        <div class="message-avatar">
          <el-avatar :size="40" :class="message.type">
            <el-icon v-if="message.type === 'user'"><User /></el-icon>
            <el-icon v-else><ChatDotSquare /></el-icon>
          </el-avatar>
        </div>
        <div class="message-content">
          <div class="message-sender">
            {{ message.type === 'user' ? '你' : 'AI助手' }}
          </div>
          <div class="message-text" v-html="renderMessageContent(message.content)"></div>
          <div class="message-time">
            {{ formatTime(message.timestamp) }}
          </div>
        </div>
      </div>
      
      <div class="typing-indicator" v-if="isTyping">
        <span></span>
        <span></span>
        <span></span>
      </div>
    </div>
    
    <div class="input-area">
      <el-input
        v-model="userInput"
        type="textarea"
        :rows="3"
        placeholder="输入你想问的问题..."
        resize="none"
        @keydown.enter.prevent="sendMessage"
      />
      <div class="action-buttons">
        <el-button type="primary" @click="sendMessage" :disabled="!userInput.trim() || isTyping">
          发送
        </el-button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch, nextTick } from 'vue';
import { useRoute } from 'vue-router';
import { useChatStore } from '@/stores/chat';
import { marked } from 'marked';
import DOMPurify from 'dompurify';
import { User, ChatDotSquare } from '@element-plus/icons-vue';

const route = useRoute();
const chatStore = useChatStore();
const chatId = route.params.id;

// 状态
const userInput = ref('');
const messagesContainerRef = ref(null);
const isTyping = ref(false);

// 获取聊天信息
const chat = computed(() => chatStore.currentChat);
const messages = computed(() => chatStore.messages);
const chatTitle = computed(() => chat.value?.title || '新对话');

// 初始化聊天
onMounted(async () => {
  await chatStore.loadChat(chatId);
  scrollToBottom();
});

// 滚动到底部
const scrollToBottom = () => {
  nextTick(() => {
    if (messagesContainerRef.value) {
      messagesContainerRef.value.scrollTop = messagesContainerRef.value.scrollHeight;
    }
  });
};

// 监听消息变化，自动滚动
watch(messages, () => {
  scrollToBottom();
}, { deep: true });

// 格式化时间
const formatTime = (timestamp) => {
  const date = new Date(timestamp);
  return date.toLocaleString();
};

// 渲染消息内容（支持Markdown）
const renderMessageContent = (content) => {
  // 将Markdown转换为HTML，并使用DOMPurify清理
  return DOMPurify.sanitize(marked(content));
};

// 发送消息
const sendMessage = async () => {
  if (!userInput.value.trim() || isTyping.value) return;
  
  const messageContent = userInput.value;
  userInput.value = '';
  
  // 添加用户消息
  await chatStore.addMessage({
    type: 'user',
    content: messageContent,
    timestamp: new Date().toISOString()
  });
  
  // 模拟AI思考
  isTyping.value = true;
  
  setTimeout(async () => {
    // 模拟AI回复
    await chatStore.addMessage({
      type: 'assistant',
      content: simulateAIResponse(messageContent),
      timestamp: new Date().toISOString()
    });
    
    isTyping.value = false;
  }, 1000);
};

// 模拟AI回复
const simulateAIResponse = (userMessage) => {
  // 简单的回复逻辑，实际项目中应该调用后端API
  if (userMessage.includes('你好') || userMessage.includes('hello')) {
    return '你好！有什么我可以帮助你的吗？';
  } else if (userMessage.includes('vue') || userMessage.includes('Vue')) {
    return '关于Vue，我可以告诉你这是一个用于构建用户界面的渐进式框架。Vue 3引入了组合式API、更好的TS支持等重要特性。\n\n```js\n// Vue 3组合式API示例\nconst count = ref(0)\nconst increment = () => {\n  count.value++\n}\n```';
  } else if (userMessage.includes('pinia') || userMessage.includes('Pinia')) {
    return 'Pinia是Vue的官方状态管理库，是Vuex的替代品。它提供更简单的API和更好的TypeScript支持。\n\n```js\n// Pinia store示例\nimport { defineStore } from \'pinia\'\n\nexport const useCounterStore = defineStore(\'counter\', () => {\n  const count = ref(0)\n  function increment() {\n    count.value++\n  }\n  return { count, increment }\n})\n```';
  } else {
    return '抱歉，我现在无法理解你的问题。你可以尝试询问关于Vue或Pinia的问题，我会尽力回答。';
  }
};
</script>

<style scoped>
.chat-view {
  display: flex;
  flex-direction: column;
  height: 100%;
  max-width: 1000px;
  margin: 0 auto;
}

.chat-header {
  padding: 16px;
  border-bottom: 1px solid #eee;
}

.chat-header h1 {
  font-size: 20px;
  margin: 0;
}

.messages-container {
  flex: 1;
  overflow-y: auto;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.message {
  display: flex;
  max-width: 85%;
}

.message.user {
  align-self: flex-end;
  flex-direction: row-reverse;
}

.message.assistant {
  align-self: flex-start;
}

.message-avatar {
  margin: 0 12px;
}

.message-avatar :deep(.el-avatar.user) {
  background-color: #409eff;
}

.message-avatar :deep(.el-avatar.assistant) {
  background-color: #67c23a;
}

.message-avatar :deep(.el-icon) {
  font-size: 24px;
  line-height: 40px;
  width: 100%;
  height: 100%;
  text-align: center;
  color: #ffffff;
}

.message-content {
  background-color: #f4f6f8;
  padding: 12px;
  border-radius: 8px;
  position: relative;
}

.message.user .message-content {
  background-color: #ecf5ff;
}

.message-sender {
  font-weight: 500;
  margin-bottom: 4px;
  font-size: 14px;
  color: #666;
}

.message-text {
  line-height: 1.5;
  white-space: pre-wrap;
}

.message-text :deep(pre) {
  background-color: #f8f8f8;
  padding: 10px;
  border-radius: 4px;
  overflow-x: auto;
}

.message-text :deep(code) {
  font-family: monospace;
}

.message-time {
  font-size: 12px;
  color: #999;
  margin-top: 4px;
  text-align: right;
}

.input-area {
  padding: 16px;
  border-top: 1px solid #eee;
}

.action-buttons {
  display: flex;
  justify-content: flex-end;
  margin-top: 10px;
}

.typing-indicator {
  display: inline-flex;
  align-items: center;
  margin: 0 12px;
}

.typing-indicator span {
  height: 8px;
  width: 8px;
  background-color: #808080;
  border-radius: 50%;
  display: inline-block;
  margin: 0 2px;
  opacity: 0.6;
  animation: typing 1.4s infinite both;
}

.typing-indicator span:nth-child(2) {
  animation-delay: 0.2s;
}

.typing-indicator span:nth-child(3) {
  animation-delay: 0.4s;
}

@keyframes typing {
  0% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-10px);
  }
  100% {
    transform: translateY(0);
  }
}
</style> 
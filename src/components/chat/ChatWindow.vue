<template>
  <div class="chat-window">
    <div class="messages-container" ref="messagesContainer">
      <div v-if="messages.length === 0" class="empty-state">
        <el-empty description="开始一个新的对话吧" />
      </div>
      <template v-else>
        <message-bubble 
          v-for="(message, index) in messages" 
          :key="index"
          :message="message"
          :is-loading="message.id === loadingMessageId"
        />
      </template>
    </div>
    
    <div class="input-container">
      <message-input 
        v-model="inputMessage"
        :selected-knowledge-bases="selectedKnowledgeBases"
        @send="sendMessage"
        @select-knowledge="handleKnowledgeSelection"
      />
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, watch, nextTick } from 'vue';
import { useChatStore } from '@/stores/chat';
import MessageBubble from './MessageBubble.vue';
import MessageInput from './MessageInput.vue';

const props = defineProps({
  chatId: {
    type: String,
    required: true
  }
});

const chatStore = useChatStore();
const messagesContainer = ref(null);
const inputMessage = ref('');
const selectedKnowledgeBases = ref([]);
const loadingMessageId = ref(null);

// 获取当前对话的消息
const messages = ref([]);

// 初始化对话
onMounted(async () => {
  // 从store加载对话
  await chatStore.loadChat(props.chatId);
  messages.value = chatStore.getChatMessages(props.chatId);
  scrollToBottom();
});

// 发送消息
const sendMessage = async () => {
  if (!inputMessage.value.trim()) return;
  
  // 创建用户消息
  const userMessage = {
    id: `msg-${Date.now()}`,
    role: 'user',
    content: inputMessage.value,
    timestamp: new Date().toISOString(),
    knowledgeBases: selectedKnowledgeBases.value
  };
  
  // 添加用户消息到对话
  await chatStore.addMessage(props.chatId, userMessage);
  messages.value = chatStore.getChatMessages(props.chatId);
  
  // 清空输入框
  inputMessage.value = '';
  
  // 滚动到底部
  await scrollToBottom();
  
  // 创建AI回复的占位消息
  const aiMessage = {
    id: `msg-${Date.now() + 1}`,
    role: 'assistant',
    content: '',
    timestamp: new Date().toISOString(),
    isStreaming: true
  };
  
  // 添加AI消息到对话
  await chatStore.addMessage(props.chatId, aiMessage);
  messages.value = chatStore.getChatMessages(props.chatId);
  loadingMessageId.value = aiMessage.id;
  
  // 滚动到底部
  await scrollToBottom();
  
  try {
    // 调用API获取AI回复（流式响应）
    await chatStore.streamAiResponse(
      props.chatId, 
      aiMessage.id, 
      userMessage.content,
      selectedKnowledgeBases.value
    );
  } catch (error) {
    console.error('获取AI回复失败:', error);
    // 更新消息状态为错误
    chatStore.updateMessage(props.chatId, aiMessage.id, {
      content: '抱歉，获取回复失败，请稍后重试。',
      error: true,
      isStreaming: false
    });
  } finally {
    loadingMessageId.value = null;
    messages.value = chatStore.getChatMessages(props.chatId);
    await scrollToBottom();
  }
};

// 处理知识库选择
const handleKnowledgeSelection = (selected) => {
  selectedKnowledgeBases.value = selected;
};

// 滚动到底部
const scrollToBottom = async () => {
  await nextTick();
  if (messagesContainer.value) {
    messagesContainer.value.scrollTop = messagesContainer.value.scrollHeight;
  }
};

// 监听消息变化，自动滚动到底部
watch(() => messages.value.length, scrollToBottom);
</script>

<style scoped>
.chat-window {
  display: flex;
  flex-direction: column;
  height: 100%;
  overflow: hidden;
}

.messages-container {
  flex: 1;
  overflow-y: auto;
  padding: 20px;
}

.empty-state {
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.input-container {
  padding: 20px;
  border-top: 1px solid #eee;
}
</style> 
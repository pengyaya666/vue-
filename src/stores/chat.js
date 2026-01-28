import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import api from '@/api';

// 模拟聊天数据
const mockChatData = {
  "id": "chat-1",
  "title": "Vue 3相关问题",
  "createdAt": "2024-03-22T14:20:00.000Z",
  "messages": [
    {
      "id": "msg-1",
      "type": "user",
      "content": "Vue 3中如何使用组合式API？",
      "timestamp": "2024-03-22T14:20:10.000Z"
    },
    {
      "id": "msg-2",
      "type": "assistant",
      "content": "在Vue 3中，组合式API主要通过`<script setup>`语法使用，这是最简洁的写法。\n\n例如：\n```vue\n<script setup>\nimport { ref, onMounted } from 'vue'\n\n// 响应式状态\nconst count = ref(0)\n\n// 函数\nfunction increment() {\n  count.value++\n}\n\n// 生命周期钩子\nonMounted(() => {\n  console.log('组件已挂载')\n})\n</script>\n```\n\n这些声明的变量和函数都可以直接在模板中使用，无需return。",
      "timestamp": "2024-03-22T14:20:30.000Z"
    }
  ]
};

export const useChatStore = defineStore('chat', () => {
  // 当前聊天会话
  const currentChat = ref(null);
  // 聊天消息
  const messages = ref([]);
  // 加载状态
  const loading = ref(false);
  
  // 加载聊天会话
  const loadChat = async (chatId) => {
    loading.value = true;
    try {
      // 获取聊天会话信息
      const chatResponse = await api.get(`/chats/${chatId}`);
      
      if (chatResponse.data) {
        currentChat.value = chatResponse.data;
        
        // 加载消息
        if (currentChat.value && currentChat.value.messages) {
          messages.value = currentChat.value.messages || [];
        } else {
          messages.value = [];
        }
      } else if (chatId === 'chat-1') {
        // 使用模拟数据
        console.log('使用模拟聊天数据');
        currentChat.value = mockChatData;
        messages.value = mockChatData.messages;
      } else {
        // 如果是新聊天，创建一个空的聊天会话
        currentChat.value = {
          id: chatId,
          title: '新对话',
          createdAt: new Date().toISOString(),
          messages: []
        };
        messages.value = [];
      }
      
      // 添加浏览记录
      await addToHistory({
        title: currentChat.value.title || '对话',
        type: 'chat',
        chatId: currentChat.value.id,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      console.error('加载聊天失败:', error);
      
      if (chatId === 'chat-1') {
        // 出错时使用模拟数据
        console.log('出错时使用模拟聊天数据');
        currentChat.value = mockChatData;
        messages.value = mockChatData.messages;
      } else {
        // 如果是新聊天，创建一个空的聊天会话
        currentChat.value = {
          id: chatId,
          title: '新对话',
          createdAt: new Date().toISOString(),
          messages: []
        };
        messages.value = [];
      }
    } finally {
      loading.value = false;
    }
  };
  
  // 添加消息
  const addMessage = async (message) => {
    if (!currentChat.value) return;
    
    // 生成消息ID
    const messageId = `msg-${Date.now()}`;
    const newMessage = {
      id: messageId,
      ...message
    };
    
    // 添加到本地消息列表
    messages.value.push(newMessage);
    
    try {
      // 如果是第一条用户消息，更新聊天标题
      if (message.type === 'user' && messages.value.filter(m => m.type === 'user').length === 1) {
        const title = message.content.slice(0, 30) + (message.content.length > 30 ? '...' : '');
        currentChat.value.title = title;
        
        // 创建或更新聊天会话
        if (currentChat.value.id.startsWith('chat-')) {
          await api.post('/chats', {
            id: currentChat.value.id,
            title,
            createdAt: currentChat.value.createdAt,
            messages: messages.value
          }).catch(err => {
            console.error('创建聊天记录失败，但继续执行', err);
          });
        }
      } else {
        // 更新现有聊天的消息
        await api.put(`/chats/${currentChat.value.id}`, {
          ...currentChat.value,
          messages: messages.value
        }).catch(err => {
          console.error('更新聊天记录失败，但继续执行', err);
        });
      }
    } catch (error) {
      console.error('保存消息失败:', error);
      // 继续执行，不影响用户体验
    }
    
    return messageId;
  };
  
  // 添加到历史记录
  const addToHistory = async (historyRecord) => {
    try {
      await api.post('/history', historyRecord);
    } catch (error) {
      console.error('添加历史记录失败:', error);
      // 失败不影响用户体验
    }
  };
  
  return {
    currentChat,
    messages,
    loading,
    loadChat,
    addMessage,
    addToHistory
  };
}); 
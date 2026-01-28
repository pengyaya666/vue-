<template>
  <div class="knowledge-detail-view">
    <div class="knowledge-container">
      <!-- 左侧：知识库详情 -->
      <div class="knowledge-content">
        <div class="page-header">
          <div class="page-title">
            <el-breadcrumb separator="/">
              <el-breadcrumb-item :to="{ name: 'knowledge' }">知识库</el-breadcrumb-item>
              <el-breadcrumb-item>{{ knowledge?.title || '加载中...' }}</el-breadcrumb-item>
            </el-breadcrumb>
            <h1>{{ knowledge?.title || '加载中...' }}</h1>
          </div>
          
          <div class="page-actions">
            <el-button type="primary" @click="dialogVisible = true">
              <el-icon><Upload /></el-icon>
              上传文件
            </el-button>
            <el-button type="primary" plain @click="goBack">
              <el-icon><Back /></el-icon>
              返回列表
            </el-button>
          </div>
        </div>
        
        <div class="article-meta">
          <div class="tags">
            <el-tag 
              v-for="tag in knowledge?.tags || []" 
              :key="tag"
              type="info"
              effect="plain"
              class="tag"
            >
              {{ tag }}
            </el-tag>
          </div>
          <div class="dates">
            <span class="date-item">创建时间: {{ formatDate(knowledge?.createdAt) }}</span>
            <span class="date-item">更新时间: {{ formatDate(knowledge?.updatedAt) }}</span>
          </div>
        </div>
        
        <div class="article-description">
          {{ knowledge?.description || '暂无描述' }}
        </div>
        
        <el-divider content-position="left">正文内容</el-divider>
        
        <div class="article-content markdown-body" v-html="renderedContent"></div>
        
        <!-- 文件列表部分，移到最下方 -->
        <div class="files-section" v-if="knowledge?.files && knowledge.files.length > 0">
          <el-divider content-position="left">相关文件</el-divider>
          
          <el-table :data="knowledge.files" style="width: 100%">
            <el-table-column prop="name" label="文件名" min-width="180">
              <template #default="scope">
                <el-link type="primary" @click="handlePreviewFile(scope.row)">
                  {{ scope.row.name }}
                </el-link>
              </template>
            </el-table-column>
            <el-table-column prop="type" label="类型" width="120">
              <template #default="scope">
                <el-tag :type="getFileTagType(scope.row.type)" size="small">
                  {{ getFileTypeLabel(scope.row.type) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="size" label="大小" width="120">
              <template #default="scope">
                {{ formatFileSize(scope.row.size) }}
              </template>
            </el-table-column>
            <el-table-column prop="uploadDate" label="上传时间" width="180">
              <template #default="scope">
                {{ formatDate(scope.row.uploadDate) }}
              </template>
            </el-table-column>
            <el-table-column fixed="right" label="操作" width="180">
              <template #default="scope">
                <el-button link type="primary" @click="handlePreviewFile(scope.row)">
                  预览
                </el-button>
                <el-button link type="success" @click="downloadFile(scope.row)">
                  下载
                </el-button>
                <el-button link type="danger" @click="deleteFile(scope.row)">
                  删除
                </el-button>
              </template>
            </el-table-column>
          </el-table>
        </div>
      </div>
      
      <!-- 右侧：AI对话区域 -->
      <div class="ai-chat-container">
        <div class="chat-header">
          <h2>AI知识助手</h2>
          <p>基于当前知识库内容，向AI提问</p>
        </div>
        
        <div class="chat-messages" ref="chatMessagesRef">
          <div 
            v-for="(message, index) in chatMessages" 
            :key="index" 
            :class="['message', message.role === 'user' ? 'user-message' : 'ai-message']"
          >
            <div class="message-avatar">
              <el-avatar :size="40" :icon="message.role === 'user' ? UserFilled : Service" />
            </div>
            <div class="message-content">
              <div v-if="message.role === 'assistant' && message.loading" class="typing-indicator">
                <span></span>
                <span></span>
                <span></span>
              </div>
              <div v-else v-html="renderMessageContent(message.content)"></div>
            </div>
          </div>
        </div>
        
        <div class="chat-input">
          <el-input
            v-model="userInput"
            type="textarea"
            :rows="3"
            placeholder="输入您的问题..."
            :disabled="aiThinking"
            @keyup.enter.ctrl="sendMessage"
          />
          <div class="input-actions">
            <el-button 
              type="primary" 
              :disabled="!userInput.trim() || aiThinking" 
              @click="sendMessage"
            >
              发送
            </el-button>
            <div class="input-tip">提示: 按 Ctrl+Enter 快速发送</div>
          </div>
        </div>
      </div>
    </div>
    
    <!-- 文件上传对话框 -->
    <el-dialog
      v-model="dialogVisible"
      title="上传文件到知识库"
      width="500px"
    >
      <el-upload
        class="upload-area"
        drag
        multiple
        action="#"
        :auto-upload="false"
        :file-list="fileList"
        :on-change="handleFileChange"
        :on-remove="handleFileRemove"
      >
        <el-icon class="el-icon--upload"><upload-filled /></el-icon>
        <div class="el-upload__text">
          拖拽文件到此处或 <em>点击上传</em>
        </div>
        <template #tip>
          <div class="el-upload__tip">
            支持任何类型的文件，单个文件大小不超过20MB
          </div>
        </template>
      </el-upload>
      
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="uploadFiles" :loading="uploading">
            上传
          </el-button>
        </span>
      </template>
    </el-dialog>
    
    <!-- 文件预览对话框 -->
    <el-dialog
      v-model="previewDialogVisible"
      :title="previewFile?.name || '文件预览'"
      width="80%"
      destroy-on-close
    >
      <div class="file-preview-container">
        <!-- PDF预览 -->
        <iframe 
          v-if="previewFile && previewFile.type === 'pdf'" 
          :src="previewFile.url" 
          class="preview-iframe"
        ></iframe>
        
        <!-- 图片预览 -->
        <div v-else-if="previewFile && ['jpg', 'jpeg', 'png', 'gif'].includes(previewFile.type)" class="image-preview">
          <img :src="previewFile.url" :alt="previewFile.name">
        </div>
        
        <!-- 文本预览 -->
        <div v-else-if="previewFile && ['txt', 'md', 'json', 'html', 'css', 'js'].includes(previewFile.type)" class="text-preview">
          <el-alert type="info" title="文本文件预览仅供参考，某些格式可能显示不正确" :closable="false" />
          <div class="text-content">
            {{ previewContent }}
          </div>
        </div>
        
        <!-- 其他文件类型 -->
        <div v-else class="no-preview">
          <el-alert
            title="无法预览此类型的文件"
            type="warning"
            description="请下载后查看文件内容。"
            :closable="false"
            show-icon
          />
          <div class="preview-actions">
            <el-button type="primary" @click="downloadFile(previewFile)">
              下载文件
            </el-button>
          </div>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, nextTick, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useKnowledgeStore } from '@/stores/knowledge';
import { useTabsStore } from '@/stores/tabs';
import { Back, Upload, UploadFilled, UserFilled, Service } from '@element-plus/icons-vue';
import { marked } from 'marked';
import DOMPurify from 'dompurify';
import { ElMessage, ElMessageBox } from 'element-plus';

// 导入模拟数据，用于备用显示
const mockKnowledgeData = [
  {
    id: "1",
    title: "Vue 3 基础知识",
    description: "包含Vue 3的基本概念和使用方法",
    content: "# Vue 3 基础知识\n\n## 组合式API\n\n组合式API (Composition API) 是Vue 3的一大特点，它允许我们使用函数式的方式编写组件逻辑。",
    createdAt: "2024-03-20T10:30:00.000Z",
    updatedAt: "2024-03-20T10:30:00.000Z",
    tags: ["Vue", "前端", "JavaScript"],
    files: [
      {
        id: "file1",
        name: "Vue3基础示例代码.zip",
        type: "zip",
        size: 1024 * 1024 * 2.5, // 2.5MB
        uploadDate: "2024-03-20T11:15:00.000Z",
        url: "#"
      },
      {
        id: "file2",
        name: "Vue3学习笔记.pdf",
        type: "pdf",
        size: 1024 * 1024 * 1.8, // 1.8MB
        uploadDate: "2024-03-21T09:30:00.000Z",
        url: "#"
      }
    ]
  },
  {
    id: "2",
    title: "Pinia 状态管理",
    description: "Pinia是Vue的官方状态管理库，替代Vuex",
    content: "# Pinia 状态管理\n\nPinia 是 Vue 的官方状态管理库，是 Vuex 的替代品。",
    createdAt: "2024-03-21T09:15:00.000Z",
    updatedAt: "2024-03-21T09:15:00.000Z",
    tags: ["Pinia", "Vue", "状态管理"],
    files: [
      {
        id: "file3",
        name: "Pinia项目实战.pptx",
        type: "pptx",
        size: 1024 * 1024 * 3.2, // 3.2MB
        uploadDate: "2024-03-22T14:45:00.000Z",
        url: "#"
      }
    ]
  },
  {
    id: "3",
    title: "Vue Router 路由管理",
    description: "Vue Router是Vue.js官方的路由管理器",
    content: "# Vue Router 路由管理\n\nVue Router 是 Vue.js 官方的路由管理器。",
    createdAt: "2024-03-23T11:20:00.000Z",
    updatedAt: "2024-03-23T11:20:00.000Z",
    tags: ["Vue", "Vue Router", "前端"],
    files: [
      {
        id: "file4",
        name: "Vue Router示例代码.zip",
        type: "zip",
        size: 1024 * 1024 * 1.5, // 1.5MB
        uploadDate: "2024-03-24T10:30:00.000Z",
        url: "#"
      }
    ]
  }
];

const route = useRoute();
const router = useRouter();
const tabsStore = useTabsStore();
const knowledgeStore = useKnowledgeStore();
const knowledgeId = route.params.id;

// 上传相关状态
const dialogVisible = ref(false);
const fileList = ref([]);
const uploading = ref(false);

// 预览相关状态
const previewDialogVisible = ref(false);
const previewFile = ref(null);
const previewContent = ref('');

// AI聊天相关状态
const userInput = ref('');
const chatMessages = ref([
  { 
    role: 'assistant', 
    content: '您好！我是基于当前知识库的AI助手。您可以向我提问相关问题，我将尽力回答。' 
  }
]);
const aiThinking = ref(false);
const chatMessagesRef = ref(null);

// 默认的知识库对象
const defaultKnowledge = {
  id: '',
  title: '加载中...',
  description: '',
  content: '',
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
  tags: [],
  files: []
};

// 从 store 中获取知识库详情
const knowledge = computed(() => {
  // 检查是否有数据，如果没有使用模拟数据
  if (!knowledgeStore.currentKnowledge) {
    console.log('使用默认知识库对象');
    return defaultKnowledge;
  }
  
  // 如果没有文件数据，尝试从模拟数据中获取
  if (!knowledgeStore.currentKnowledge.files || knowledgeStore.currentKnowledge.files.length === 0) {
    const mockItem = mockKnowledgeData.find(item => item.id === knowledgeId);
    if (mockItem && mockItem.files && mockItem.files.length > 0) {
      console.log('注入模拟文件数据');
      // 创建一个新对象，以避免直接修改 store 中的数据
      return {
        ...knowledgeStore.currentKnowledge,
        files: [...mockItem.files]
      };
    }
  }
  
  return knowledgeStore.currentKnowledge;
});

// 渲染Markdown内容
const renderedContent = computed(() => {
  if (!knowledge.value.content) return '';
  return DOMPurify.sanitize(marked(knowledge.value.content));
});

// 格式化日期
const formatDate = (dateString) => {
  if (!dateString) return '暂无数据';
  return new Date(dateString).toLocaleDateString();
};

// 格式化文件大小
const formatFileSize = (sizeInBytes) => {
  if (!sizeInBytes) return '未知';
  
  const kb = 1024;
  const mb = kb * 1024;
  const gb = mb * 1024;
  
  if (sizeInBytes < kb) {
    return sizeInBytes + ' B';
  } else if (sizeInBytes < mb) {
    return (sizeInBytes / kb).toFixed(2) + ' KB';
  } else if (sizeInBytes < gb) {
    return (sizeInBytes / mb).toFixed(2) + ' MB';
  } else {
    return (sizeInBytes / gb).toFixed(2) + ' GB';
  }
};

// 获取文件类型标签
const getFileTypeLabel = (type) => {
  const typeMap = {
    'pdf': 'PDF',
    'doc': 'Word',
    'docx': 'Word',
    'xls': 'Excel',
    'xlsx': 'Excel',
    'ppt': 'PowerPoint',
    'pptx': 'PowerPoint',
    'txt': '文本',
    'jpg': '图片',
    'jpeg': '图片',
    'png': '图片',
    'gif': '图片',
    'zip': '压缩包',
    'rar': '压缩包'
  };
  
  return typeMap[type.toLowerCase()] || type.toUpperCase();
};

// 获取文件标签类型
const getFileTagType = (type) => {
  const typeMap = {
    'pdf': 'danger',
    'doc': 'primary',
    'docx': 'primary',
    'xls': 'success',
    'xlsx': 'success',
    'ppt': 'warning',
    'pptx': 'warning',
    'txt': 'info',
    'jpg': '',
    'jpeg': '',
    'png': '',
    'gif': '',
    'zip': 'info',
    'rar': 'info'
  };
  
  return typeMap[type.toLowerCase()] || '';
};

// 返回知识库列表
const goBack = () => {
  router.push({ name: 'knowledge' });
};

// 处理文件变化
const handleFileChange = (file) => {
  console.log('文件变化:', file);
  // 确保文件添加到文件列表中
  if (file.status === 'ready') {
    // fileList.value 会由 el-upload 自动管理
    console.log('当前文件列表:', fileList.value);
  }
};

// 处理文件移除
const handleFileRemove = (file) => {
  console.log('移除文件:', file);
};

// 上传文件
const uploadFiles = async () => {
  if (fileList.value.length === 0) {
    ElMessage.warning('请选择要上传的文件');
    return;
  }
  
  uploading.value = true;
  
  try {
    // 模拟文件上传
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    // 更新知识库文件列表
    const newFiles = fileList.value.map(file => ({
      id: Math.random().toString(36).substring(2, 10),
      name: file.name,
      type: file.name.split('.').pop(),
      size: file.size,
      uploadDate: new Date().toISOString(),
      url: URL.createObjectURL(file.raw)
    }));
    
    // 添加到知识库的文件列表中
    await knowledgeStore.addFilesToKnowledge(knowledgeId, newFiles);
    
    ElMessage.success('文件上传成功');
    fileList.value = [];
    dialogVisible.value = false;
  } catch (error) {
    console.error('文件上传失败:', error);
    ElMessage.error('文件上传失败');
  } finally {
    uploading.value = false;
  }
};

// 预览文件
const handlePreviewFile = async (file) => {
  previewFile.value = file;
  
  // 如果是文本文件，尝试获取内容
  if (['txt', 'md', 'json', 'html', 'css', 'js'].includes(file.type.toLowerCase())) {
    try {
      // 这里只是模拟，实际环境需要根据 URL 获取文本内容
      previewContent.value = '这是一个示例文本内容，实际应用中这里会显示文件的真实内容。';
    } catch (error) {
      console.error('获取文本内容失败:', error);
      previewContent.value = '无法加载文件内容';
    }
  }
  
  previewDialogVisible.value = true;
};

// 下载文件
const downloadFile = (file) => {
  if (file && file.url) {
    const a = document.createElement('a');
    a.href = file.url;
    a.download = file.name;
    a.click();
  } else {
    ElMessage.warning('文件链接不可用');
  }
};

// 删除文件
const deleteFile = (file) => {
  ElMessageBox.confirm(
    '确定要删除这个文件吗？',
    '警告',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(async () => {
    try {
      await knowledgeStore.deleteFileFromKnowledge(knowledgeId, file.id);
      ElMessage.success('文件删除成功');
    } catch (error) {
      console.error('删除文件失败:', error);
      ElMessage.error('删除文件失败');
    }
  }).catch(() => {
    // 取消删除
  });
};

// 发送消息给AI
const sendMessage = async () => {
  const message = userInput.value.trim();
  if (!message || aiThinking.value) return;
  
  // 添加用户消息
  chatMessages.value.push({ role: 'user', content: message });
  userInput.value = '';
  
  // 滚动到底部
  await nextTick();
  scrollToBottom();
  
  // 添加AI思考状态
  aiThinking.value = true;
  chatMessages.value.push({ role: 'assistant', content: '', loading: true });
  
  try {
    // 在实际应用中，这里应该调用后端API获取AI回复
    // 这里使用模拟数据演示
    await simulateAIResponse(message);
  } catch (error) {
    console.error('获取AI回复失败:', error);
    
    // 移除加载消息
    chatMessages.value.pop();
    
    // 添加错误消息
    chatMessages.value.push({ 
      role: 'assistant', 
      content: '抱歉，我无法处理您的请求。请稍后再试。'
    });
  } finally {
    aiThinking.value = false;
    scrollToBottom();
  }
};

// 模拟AI响应（实际应用中应该调用真实AI API）
const simulateAIResponse = async (message) => {
  // 模拟网络延迟
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  // 简单的回复逻辑（在实际应用中应使用真实API）
  let response = '';
  const knowledgeTitle = knowledge.value?.title?.toLowerCase() || '';
  const lowerMessage = message.toLowerCase();
  
  if (!knowledge.value || !knowledge.value.title) {
    response = `抱歉，我当前无法访问知识库信息，请稍后再试。`;
  } else if (lowerMessage.includes('什么') || lowerMessage.includes('介绍')) {
    response = `${knowledge.value.title}是${knowledge.value.description || '一个知识库'}`;
  } else if (lowerMessage.includes('文件') || lowerMessage.includes('资料')) {
    const fileCount = knowledge.value.files?.length || 0;
    if (fileCount > 0) {
      response = `这个知识库包含 ${fileCount} 个文件，包括：${knowledge.value.files.map(f => f.name).join('、')}`;
    } else {
      response = '这个知识库暂时没有上传任何文件。';
    }
  } else if (lowerMessage.includes('创建') || lowerMessage.includes('建立') || lowerMessage.includes('时间')) {
    response = `这个知识库创建于 ${formatDate(knowledge.value.createdAt)}，最后更新于 ${formatDate(knowledge.value.updatedAt)}。`;
  } else {
    // 使用知识库内容构建简单回复
    if (knowledge.value.content) {
      // 根据知识库内容生成回复
      response = `根据知识库内容，${knowledge.value.title}主要包含以下信息：${knowledge.value.content.substring(0, 200)}...`;
    } else {
      response = `抱歉，我无法回答这个问题。您可以尝试查看知识库的详细内容获取更多信息。`;
    }
  }
  
  // 移除加载消息
  chatMessages.value.pop();
  
  // 添加AI回复
  chatMessages.value.push({ role: 'assistant', content: response });
};

// 滚动到聊天底部
const scrollToBottom = () => {
  if (chatMessagesRef.value) {
    chatMessagesRef.value.scrollTop = chatMessagesRef.value.scrollHeight;
  }
};

// 渲染消息内容（支持简单的Markdown）
const renderMessageContent = (content) => {
  if (!content) return '';
  return DOMPurify.sanitize(marked(content));
};

// 监听知识库标题变化，更新欢迎消息
watch(() => knowledge.value?.title, (newTitle) => {
  if (newTitle && chatMessages.value.length > 0 && chatMessages.value[0].role === 'assistant') {
    chatMessages.value[0].content = `您好！我是基于当前知识库的AI助手。您可以向我提问关于"${newTitle}"的任何问题，我将尽力回答。`;
  }
}, { immediate: true });

// 组件加载时获取知识库详情
onMounted(async () => {
  try {
    console.log('加载知识库详情:', knowledgeId);
    await knowledgeStore.loadKnowledgeDetail(knowledgeId);
    console.log('知识库详情:', knowledgeStore.currentKnowledge);
    
    // 如果知识库中没有文件，但模拟数据中有
    if (knowledgeStore.currentKnowledge && 
        (!knowledgeStore.currentKnowledge.files || knowledgeStore.currentKnowledge.files.length === 0)) {
      
      // 查找模拟数据中是否有匹配的知识库
      const mockItem = mockKnowledgeData.find(item => item.id === knowledgeId);
      if (mockItem && mockItem.files && mockItem.files.length > 0) {
        console.log('使用模拟文件数据:', mockItem.files);
        knowledgeStore.currentKnowledge.files = [...mockItem.files];
      }
    }
    
    // 添加到浏览记录
    const historyRecord = {
      title: knowledge.value.title,
      type: 'knowledge',
      knowledgeId: knowledge.value.id,
      timestamp: new Date().toISOString()
    };
    
    await knowledgeStore.addToHistory(historyRecord);
  } catch (error) {
    console.error('获取知识库详情失败', error);
    ElMessage.error('获取知识库详情失败');
  }
});
</script>

<style scoped>
.knowledge-detail-view {
  padding: 20px;
  max-width: 1200px; /* 增加宽度以适应左右布局 */
  margin: 0 auto;
}

.knowledge-container {
  display: flex;
  gap: 30px;
  min-height: calc(100vh - 140px); /* 确保内容区域足够高 */
}

.knowledge-content {
  flex: 3; /* 左侧占用更多空间 */
  overflow-y: auto;
  padding-right: 20px;
  border-right: 1px solid #ececec;
}

.ai-chat-container {
  flex: 2; /* 右侧占用较少空间 */
  display: flex;
  flex-direction: column;
  height: calc(100vh - 140px);
  position: sticky;
  top: 20px;
  border: 1px solid #e4e7ed;
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.05);
}

.chat-header {
  background-color: #f5f7fa;
  padding: 15px;
  border-bottom: 1px solid #e4e7ed;
}

.chat-header h2 {
  font-size: 18px;
  margin: 0;
  color: #303133;
}

.chat-header p {
  font-size: 14px;
  margin: 5px 0 0 0;
  color: #606266;
}

.chat-messages {
  flex: 1;
  overflow-y: auto;
  padding: 15px;
  background-color: #f9fbfd;
}

.message {
  display: flex;
  margin-bottom: 16px;
  max-width: 85%;
}

.user-message {
  margin-left: auto;
  flex-direction: row-reverse;
}

.ai-message {
  margin-right: auto;
}

.message-avatar {
  margin: 0 10px;
  align-self: flex-start;
}

.message-content {
  padding: 12px 16px;
  border-radius: 12px;
  line-height: 1.5;
  word-break: break-word;
}

.user-message .message-content {
  background-color: #409eff;
  color: white;
}

.ai-message .message-content {
  background-color: white;
  border: 1px solid #dcdfe6;
  color: #303133;
}

/* 支持消息内容中的Markdown */
.message-content :deep(p) {
  margin: 0 0 8px 0;
}

.message-content :deep(p:last-child) {
  margin-bottom: 0;
}

.message-content :deep(pre) {
  background-color: rgba(0, 0, 0, 0.05);
  padding: 8px;
  border-radius: 4px;
  overflow-x: auto;
}

.message-content :deep(code) {
  font-family: monospace;
}

.user-message .message-content :deep(pre) {
  background-color: rgba(255, 255, 255, 0.2);
}

/* 打字指示器动画 */
.typing-indicator {
  display: flex;
  justify-content: center;
  padding: 10px 0;
}

.typing-indicator span {
  height: 8px;
  width: 8px;
  margin: 0 2px;
  background-color: #9e9ea1;
  border-radius: 50%;
  display: inline-block;
  opacity: 0.6;
}

.typing-indicator span:nth-child(1) {
  animation: bounce 1s infinite;
}

.typing-indicator span:nth-child(2) {
  animation: bounce 1s infinite 0.2s;
}

.typing-indicator span:nth-child(3) {
  animation: bounce 1s infinite 0.4s;
}

@keyframes bounce {
  0%, 60%, 100% {
    transform: translateY(0);
  }
  30% {
    transform: translateY(-5px);
  }
}

.chat-input {
  padding: 15px;
  background-color: white;
  border-top: 1px solid #e4e7ed;
}

.input-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 10px;
}

.input-tip {
  font-size: 12px;
  color: #909399;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 20px;
}

.page-title h1 {
  font-size: 24px;
  margin: 10px 0;
}

.page-actions {
  display: flex;
  gap: 10px;
}

.article-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.dates {
  color: #909399;
  font-size: 14px;
}

.date-item {
  margin-left: 12px;
}

.article-description {
  background-color: #f8f9fa;
  padding: 15px;
  border-radius: 4px;
  color: #606266;
  margin-bottom: 20px;
  font-size: 16px;
  line-height: 1.5;
}

.files-section {
  margin-bottom: 20px;
}

.article-content {
  font-size: 16px;
  line-height: 1.6;
  color: #303133;
}

.upload-area {
  width: 100%;
}

.file-preview-container {
  min-height: 400px;
  display: flex;
  flex-direction: column;
}

.preview-iframe {
  width: 100%;
  height: 600px;
  border: none;
}

.image-preview {
  display: flex;
  justify-content: center;
  padding: 20px;
}

.image-preview img {
  max-width: 100%;
  max-height: 600px;
  object-fit: contain;
}

.text-preview {
  padding: 10px;
}

.text-content {
  margin-top: 16px;
  padding: 16px;
  background-color: #f8f9fa;
  border-radius: 4px;
  font-family: monospace;
  white-space: pre-wrap;
  max-height: 500px;
  overflow-y: auto;
}

.no-preview {
  padding: 40px;
  text-align: center;
}

.preview-actions {
  margin-top: 24px;
  display: flex;
  justify-content: center;
}

/* Markdown样式 */
.markdown-body {
  color: #333;
}

.markdown-body :deep(h1) {
  font-size: 28px;
  border-bottom: 1px solid #eee;
  padding-bottom: 10px;
  margin-bottom: 16px;
}

.markdown-body :deep(h2) {
  font-size: 24px;
  border-bottom: 1px solid #eee;
  padding-bottom: 8px;
  margin: 24px 0 16px;
}

.markdown-body :deep(h3) {
  font-size: 20px;
  margin: 20px 0 16px;
}

.markdown-body :deep(pre) {
  background-color: #f6f8fa;
  border-radius: 6px;
  padding: 16px;
  overflow: auto;
  margin-bottom: 16px;
}

.markdown-body :deep(code) {
  font-family: monospace;
  font-size: 14px;
}

.markdown-body :deep(p) {
  margin-bottom: 16px;
  line-height: 1.6;
}

.markdown-body :deep(ul), .markdown-body :deep(ol) {
  padding-left: 24px;
  margin-bottom: 16px;
}

.markdown-body :deep(li) {
  margin-bottom: 8px;
}

.markdown-body :deep(blockquote) {
  padding: 0 16px;
  margin-left: 0;
  border-left: 4px solid #dfe2e5;
  color: #6a737d;
}

/* 自适应移动设备 */
@media (max-width: 768px) {
  .knowledge-container {
    flex-direction: column;
  }
  
  .knowledge-content {
    border-right: none;
    padding-right: 0;
    border-bottom: 1px solid #ececec;
    padding-bottom: 20px;
    margin-bottom: 20px;
  }
  
  .ai-chat-container {
    height: 500px;
  }
}
</style> 
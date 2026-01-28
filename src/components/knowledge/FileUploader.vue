<template>
  <div class="file-uploader">
    <el-upload
      :action="uploadUrl"
      :headers="uploadHeaders"
      :data="uploadData"
      :on-preview="handlePreview"
      :on-remove="handleRemove"
      :on-success="handleSuccess"
      :on-error="handleError"
      :before-upload="beforeUpload"
      :on-progress="onProgress"
      multiple
      :file-list="fileList"
      drag>
      <el-icon class="el-icon--upload"><upload-filled /></el-icon>
      <div class="el-upload__text">
        拖拽文件到此处或 <em>点击上传</em>
      </div>
      <template #tip>
        <div class="el-upload__tip">
          支持上传PDF、TXT、Markdown文件（最大20MB）
        </div>
      </template>
    </el-upload>
    
    <div class="upload-progress" v-if="isUploading">
      <el-progress :percentage="uploadProgress" />
    </div>
    
    <!-- 文件预览对话框 -->
    <el-dialog
      v-model="previewVisible"
      title="文件预览"
      width="70%">
      <div v-if="previewFile" class="preview-container">
        <div v-if="previewFile.raw.type.includes('pdf')">
          <iframe 
            :src="previewUrl" 
            width="100%" 
            height="500px"
            frameborder="0">
          </iframe>
        </div>
        <div v-else-if="previewFile.raw.type.includes('text') || previewFile.name.endsWith('.md')">
          <pre class="text-preview">{{ previewContent }}</pre>
        </div>
        <div v-else>
          <p>无法预览此类型的文件</p>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';
import { UploadFilled } from '@element-plus/icons-vue';
import { ElMessage } from 'element-plus';

const props = defineProps({
  knowledgeBaseId: {
    type: String,
    required: true
  }
});

const emit = defineEmits(['upload-success']);

const fileList = ref([]);
const isUploading = ref(false);
const uploadProgress = ref(0);
const previewVisible = ref(false);
const previewFile = ref(null);
const previewContent = ref('');
const previewUrl = ref('');

// 上传URL
const uploadUrl = computed(() => {
  return `/api/knowledge/${props.knowledgeBaseId}/upload`;
});

// 上传请求头
const uploadHeaders = computed(() => {
  return {
    Authorization: `Bearer ${localStorage.getItem('token') || ''}`
  };
});

// 上传附加数据
const uploadData = computed(() => {
  return {
    knowledgeBaseId: props.knowledgeBaseId
  };
});

// 处理上传前的验证
const beforeUpload = (file) => {
  // 检查文件类型
  const validTypes = ['application/pdf', 'text/plain', 'text/markdown'];
  const isValidType = validTypes.includes(file.type) || 
                     file.name.endsWith('.md') || 
                     file.name.endsWith('.txt');
  
  if (!isValidType) {
    ElMessage.error('只支持PDF、TXT和Markdown文件');
    return false;
  }
  
  // 检查文件大小
  const isLessThan20MB = file.size / 1024 / 1024 < 20;
  if (!isLessThan20MB) {
    ElMessage.error('文件大小不能超过20MB');
    return false;
  }
  
  return true;
};

// 处理上传进度
const onProgress = (event, file) => {
  isUploading.value = true;
  uploadProgress.value = Math.round(event.percent);
};

// 处理上传成功
const handleSuccess = (response, file, fileList) => {
  isUploading.value = false;
  uploadProgress.value = 0;
  ElMessage.success(`${file.name} 上传成功`);
  emit('upload-success');
};

// 处理上传错误
const handleError = (error, file) => {
  isUploading.value = false;
  uploadProgress.value = 0;
  ElMessage.error(`${file.name} 上传失败：${error.message || '未知错误'}`);
};

// 处理文件预览
const handlePreview = async (file) => {
  previewFile.value = file;
  previewVisible.value = true;
  
  // 如果是文本文件，读取内容
  if (file.raw.type.includes('text') || file.name.endsWith('.md')) {
    try {
      const content = await readFileAsText(file.raw);
      previewContent.value = content;
    } catch (error) {
      previewContent.value = '无法读取文件内容';
      console.error('读取文件内容失败:', error);
    }
  } else if (file.raw.type.includes('pdf')) {
    // 如果是PDF，创建URL
    previewUrl.value = URL.createObjectURL(file.raw);
  }
};

// 处理文件移除
const handleRemove = (file, fileList) => {
  // 可以在这里实现从后端删除文件的逻辑
};

// 读取文件内容为文本
const readFileAsText = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => resolve(e.target.result);
    reader.onerror = (e) => reject(e);
    reader.readAsText(file);
  });
};
</script>

<style scoped>
.file-uploader {
  width: 100%;
}

.upload-progress {
  margin-top: 20px;
}

.preview-container {
  max-height: 500px;
  overflow: auto;
}

.text-preview {
  white-space: pre-wrap;
  word-break: break-word;
  padding: 15px;
  background-color: #f8f9fa;
  border-radius: 4px;
  font-family: monospace;
}
</style> 
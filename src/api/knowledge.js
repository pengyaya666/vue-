import api from './index';

// 获取知识库列表
export const getKnowledgeBases = () => {
  return api.get('/knowledge');
};

// 创建知识库
export const createKnowledgeBase = (data) => {
  return api.post('/knowledge', data);
};

// 删除知识库
export const deleteKnowledgeBase = (id) => {
  return api.delete(`/knowledge/${id}`);
};

// 模拟文件上传
export const uploadFile = (knowledgeBaseId, file, onProgress) => {
  // 在实际应用中，这里应该使用FormData上传文件
  return new Promise((resolve) => {
    // 模拟上传进度
    let progress = 0;
    const interval = setInterval(() => {
      progress += 10;
      onProgress({ percent: progress });
      
      if (progress >= 100) {
        clearInterval(interval);
        resolve({ 
          success: true, 
          data: { name: file.name, url: URL.createObjectURL(file) }
        });
      }
    }, 300);
  });
}; 
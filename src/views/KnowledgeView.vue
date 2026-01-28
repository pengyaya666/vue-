<template>
  <div class="knowledge-view">
    <div class="page-header">
      <h1>知识库管理</h1>
      <div class="action-buttons">
        <el-button type="primary" @click="openCreateDialog">
          <el-icon><Plus /></el-icon>
          新建知识库
        </el-button>
        <div class="search-bar">
          <el-input
            v-model="searchQuery"
            placeholder="搜索知识库..."
            clearable
            @input="handleSearch"
          >
            <template #prefix>
              <el-icon><Search /></el-icon>
            </template>
          </el-input>
        </div>
      </div>
    </div>
    
    <div class="tag-filter" v-if="allTags.length > 0">
      <span class="tag-label">按标签筛选:</span>
      <el-tag
        v-for="tag in allTags"
        :key="tag"
        :type="activeTag === tag ? 'primary' : 'info'"
        effect="plain"
        class="tag-item"
        @click="toggleTagFilter(tag)"
      >
        {{ tag }}
      </el-tag>
      <el-button type="text" @click="clearTagFilter" v-if="activeTag">
        清除筛选
      </el-button>
    </div>
    
    <div class="knowledge-list" v-loading="loading">
      <template v-if="filteredKnowledge.length > 0">
        <el-table :data="filteredKnowledge" style="width: 100%" row-key="id">
          <el-table-column prop="title" label="标题" min-width="220">
            <template #default="scope">
              <el-link type="primary" @click="viewKnowledgeDetail(scope.row)">
                {{ scope.row.title }}
              </el-link>
            </template>
          </el-table-column>
          <el-table-column prop="description" label="简介" min-width="300" show-overflow-tooltip />
          <el-table-column label="标签" width="200">
            <template #default="scope">
              <div class="tag-container">
                <el-tag
                  v-for="tag in scope.row.tags.slice(0, 2)"
                  :key="tag"
                  size="small"
                  effect="plain"
                  class="tag"
                >
                  {{ tag }}
                </el-tag>
                <el-tag size="small" v-if="scope.row.tags.length > 2" type="info">
                  +{{ scope.row.tags.length - 2 }}
                </el-tag>
              </div>
            </template>
          </el-table-column>
          <el-table-column label="创建日期" width="160">
            <template #default="scope">
              {{ formatDate(scope.row.createdAt) }}
            </template>
          </el-table-column>
          <el-table-column label="更新日期" width="160">
            <template #default="scope">
              {{ formatDate(scope.row.updatedAt) }}
            </template>
          </el-table-column>
          <el-table-column label="操作" width="180" fixed="right">
            <template #default="scope">
              <el-button-group>
                <el-button size="small" @click="editKnowledge(scope.row)" type="primary" plain>
                  <el-icon><Edit /></el-icon>
                </el-button>
                <el-button size="small" @click="viewKnowledgeDetail(scope.row)" type="success" plain>
                  <el-icon><View /></el-icon>
                </el-button>
                <el-button size="small" @click="confirmDeleteKnowledge(scope.row)" type="danger" plain>
                  <el-icon><Delete /></el-icon>
                </el-button>
              </el-button-group>
            </template>
          </el-table-column>
        </el-table>
      </template>
      
      <el-empty
        v-else
        description="暂无知识库内容"
      />
    </div>

    <!-- 新建/编辑知识库对话框 -->
    <el-dialog
      v-model="knowledgeDialogVisible"
      :title="isEditing ? '编辑知识库' : '新建知识库'"
      width="550px"
    >
      <el-form :model="knowledgeForm" label-width="80px" :rules="knowledgeRules" ref="knowledgeFormRef">
        <el-form-item label="标题" prop="title">
          <el-input 
            v-model="knowledgeForm.title" 
            placeholder="请输入知识库标题"
            maxlength="20"
            show-word-limit
          ></el-input>
        </el-form-item>
        <el-form-item label="简介" prop="description">
          <el-input 
            v-model="knowledgeForm.description" 
            type="textarea" 
            :rows="3" 
            placeholder="请输入知识库简介"
            maxlength="100"
            show-word-limit
          ></el-input>
        </el-form-item>
        <el-form-item label="标签">
          <el-tag
            v-for="tag in knowledgeForm.tags"
            :key="tag"
            closable
            @close="removeTag(tag)"
            class="tag-item"
          >
            {{ tag }}
          </el-tag>
          <el-input
            v-if="tagInputVisible"
            ref="tagInputRef"
            v-model="tagInputValue"
            @keyup.enter="addTag"
            @blur="addTag"
            class="w-50 m-2"
            size="small"
          />
          <el-button v-else @click="showTagInput" plain size="small">+ 添加标签</el-button>
        </el-form-item>
        <el-form-item label="内容" prop="content">
          <el-input 
            v-model="knowledgeForm.content" 
            type="textarea" 
            :rows="8" 
            placeholder="使用Markdown格式编写知识库内容"
          ></el-input>
          <div class="form-tip">支持Markdown格式</div>
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="knowledgeDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="saveKnowledge" :loading="saving">保存</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch, nextTick } from 'vue';
import { useRouter } from 'vue-router';
import { useKnowledgeStore } from '@/stores/knowledge';
import { useTabsStore } from '@/stores/tabs';
import { Search, Edit, Delete, View, Plus } from '@element-plus/icons-vue';
import { ElMessage, ElMessageBox } from 'element-plus';

const router = useRouter();
const knowledgeStore = useKnowledgeStore();
const tabsStore = useTabsStore();

// 状态
const loading = ref(false);
const searchQuery = ref('');
const activeTag = ref('');
const knowledgeDialogVisible = ref(false);
const isEditing = ref(false);
const saving = ref(false);
const tagInputVisible = ref(false);
const tagInputValue = ref('');
const tagInputRef = ref(null);
const knowledgeFormRef = ref(null);

// 知识库表单
const knowledgeForm = ref({
  id: '',
  title: '',
  description: '',
  content: '',
  tags: []
});

// 表单校验规则
const knowledgeRules = {
  title: [
    { required: true, message: '请输入知识库标题', trigger: 'blur' },
    { min: 2, max: 20, message: '标题长度应在2到20个字符之间', trigger: 'blur' }
  ],
  description: [
    { required: true, message: '请输入知识库简介', trigger: 'blur' },
    { max: 100, message: '简介不能超过100个字符', trigger: 'blur' }
  ],
  content: [
    { required: true, message: '请输入知识库内容', trigger: 'blur' }
  ]
};

// 获取知识库列表
const knowledgeList = computed(() => knowledgeStore.knowledgeList);

// 根据搜索和标签过滤知识库
const filteredKnowledge = computed(() => {
  let result = [...knowledgeList.value];
  
  // 标签过滤
  if (activeTag.value) {
    result = result.filter(item => item.tags.includes(activeTag.value));
  }
  
  // 搜索过滤
  if (searchQuery.value.trim()) {
    const query = searchQuery.value.toLowerCase();
    result = result.filter(item => 
      item.title.toLowerCase().includes(query) || 
      item.description.toLowerCase().includes(query)
    );
  }
  
  return result;
});

// 获取所有标签
const allTags = computed(() => {
  const tagsSet = new Set();
  knowledgeList.value.forEach(item => {
    if (item.tags && Array.isArray(item.tags)) {
      item.tags.forEach(tag => tagsSet.add(tag));
    }
  });
  return Array.from(tagsSet);
});

// 格式化日期
const formatDate = (dateString) => {
  return new Date(dateString).toLocaleDateString();
};

// 搜索处理
const handleSearch = () => {
  // 可以在这里添加防抖逻辑
};

// 标签筛选切换
const toggleTagFilter = (tag) => {
  activeTag.value = activeTag.value === tag ? '' : tag;
};

// 清除标签筛选
const clearTagFilter = () => {
  activeTag.value = '';
};

// 查看知识库详情
const viewKnowledgeDetail = (item) => {
  // 创建标签页
  const tabConfig = {
    id: `knowledge-${item.id}`,
    title: `知识库: ${item.title}`,
    route: { name: 'knowledge-detail', params: { id: item.id } }
  };
  
  tabsStore.addTab(tabConfig);
  router.push({ name: 'knowledge-detail', params: { id: item.id } });
};

// 打开新建知识库对话框
const openCreateDialog = () => {
  isEditing.value = false;
  knowledgeForm.value = {
    id: '',
    title: '',
    description: '',
    content: '',
    tags: []
  };
  knowledgeDialogVisible.value = true;
};

// 编辑知识库
const editKnowledge = (item) => {
  isEditing.value = true;
  knowledgeForm.value = {
    id: item.id,
    title: item.title,
    description: item.description,
    content: item.content,
    tags: [...item.tags]
  };
  knowledgeDialogVisible.value = true;
};

// 确认删除知识库
const confirmDeleteKnowledge = (item) => {
  ElMessageBox.confirm(
    `确定要删除知识库"${item.title}"吗？此操作不可恢复。`,
    '删除确认',
    {
      confirmButtonText: '确定删除',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(() => {
    deleteKnowledge(item.id);
  }).catch(() => {
    // 取消删除
  });
};

// 删除知识库
const deleteKnowledge = async (id) => {
  try {
    loading.value = true;
    await knowledgeStore.deleteKnowledge(id);
    ElMessage.success('知识库删除成功');
    await knowledgeStore.loadKnowledgeList();
  } catch (error) {
    console.error('删除知识库失败:', error);
    ElMessage.error('删除知识库失败');
  } finally {
    loading.value = false;
  }
};

// 保存知识库
const saveKnowledge = async () => {
  if (!knowledgeFormRef.value) return;
  
  await knowledgeFormRef.value.validate(async (valid) => {
    if (!valid) return;
    
    saving.value = true;
    
    try {
      const now = new Date().toISOString();
      const knowledgeData = {
        ...knowledgeForm.value,
        updatedAt: now
      };
      
      if (isEditing.value) {
        // 编辑模式
        await knowledgeStore.updateKnowledge(knowledgeData);
        ElMessage.success('知识库更新成功');
      } else {
        // 新建模式
        knowledgeData.id = 'knowledge-' + Date.now().toString();
        knowledgeData.createdAt = now;
        knowledgeData.files = [];
        
        await knowledgeStore.createKnowledge(knowledgeData);
        ElMessage.success('知识库创建成功');
      }
      
      knowledgeDialogVisible.value = false;
      await knowledgeStore.loadKnowledgeList();
    } catch (error) {
      console.error('保存知识库失败:', error);
      ElMessage.error('保存知识库失败');
    } finally {
      saving.value = false;
    }
  });
};

// 显示标签输入框
const showTagInput = () => {
  tagInputVisible.value = true;
  nextTick(() => {
    tagInputRef.value?.focus();
  });
};

// 添加标签
const addTag = () => {
  if (tagInputValue.value) {
    const tag = tagInputValue.value.trim();
    if (tag && !knowledgeForm.value.tags.includes(tag)) {
      knowledgeForm.value.tags.push(tag);
    }
  }
  tagInputVisible.value = false;
  tagInputValue.value = '';
};

// 移除标签
const removeTag = (tag) => {
  knowledgeForm.value.tags = knowledgeForm.value.tags.filter(t => t !== tag);
};

// 加载知识库列表
const fetchKnowledge = async () => {
  loading.value = true;
  try {
    await knowledgeStore.loadKnowledgeList();
  } catch (error) {
    console.error('获取知识库列表失败', error);
    ElMessage.error('获取知识库列表失败');
  } finally {
    loading.value = false;
  }
};

// 组件挂载时获取数据
onMounted(() => {
  fetchKnowledge();
});
</script>

<style scoped>
.knowledge-view {
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.page-header h1 {
  font-size: 24px;
  margin: 0;
}

.action-buttons {
  display: flex;
  align-items: center;
  gap: 16px;
}

.search-bar {
  width: 280px;
}

.tag-filter {
  margin-bottom: 20px;
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
}

.tag-label {
  color: #606266;
  margin-right: 4px;
}

.tag-item {
  cursor: pointer;
  margin-right: 4px;
}

.tag-container {
  display: flex;
  gap: 4px;
}

.form-tip {
  font-size: 12px;
  color: #909399;
  margin-top: 4px;
}

.knowledge-list {
  margin-bottom: 20px;
}
</style> 
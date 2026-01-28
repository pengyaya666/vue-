<template>
  <div class="knowledge-selector">
    <div class="selector-header">
      <span>选择知识库</span>
      <el-button type="text" @click="$emit('close')">
        <el-icon><Close /></el-icon>
      </el-button>
    </div>
    
    <div class="search-box">
      <el-input
        v-model="searchQuery"
        placeholder="搜索知识库..."
        prefix-icon="Search"
      />
    </div>
    
    <div class="knowledge-list">
      <el-checkbox
        v-model="selectAll"
        :indeterminate="isIndeterminate"
        @change="handleSelectAllChange">
        全选
      </el-checkbox>
      
      <el-checkbox-group v-model="selectedIds"
        @change="handleSelectedChange">
        <el-checkbox
          v-for="knowledgeBase in filteredKnowledgeBases"
          :key="knowledgeBase.id"
          :label="knowledgeBase.id">
          {{ knowledgeBase.name }}
        </el-checkbox>
      </el-checkbox-group>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';
import { useKnowledgeStore } from '@/stores/knowledge';
import { Close, Search } from '@element-plus/icons-vue';

const props = defineProps({
  modelValue: {
    type: Array,
    default: () => []
  }
});

const emit = defineEmits(['update:modelValue', 'select', 'close']);

const knowledgeStore = useKnowledgeStore();
const searchQuery = ref('');
const selectedIds = ref(props.modelValue.map(kb => kb.id));

// 计算过滤后的知识库列表
const filteredKnowledgeBases = computed(() => {
  return knowledgeStore.knowledgeBases.filter(kb => {
    return kb.name.toLowerCase().includes(searchQuery.value.toLowerCase());
  });
});

// 是否全选
const selectAll = computed({
  get: () => selectedIds.value.length === filteredKnowledgeBases.value.length,
  set: (value) => {
    selectedIds.value = value ? filteredKnowledgeBases.value.map(kb => kb.id) : [];
  }
});

// 是否半选
const isIndeterminate = computed(() => {
  return selectedIds.value.length > 0 && selectedIds.value.length < filteredKnowledgeBases.value.length;
});

// 处理全选变化
const handleSelectAllChange = (value) => {
  selectedIds.value = value ? filteredKnowledgeBases.value.map(kb => kb.id) : [];
  emitSelected();
};

// 处理选择变化
const handleSelectedChange = (value) => {
  emitSelected();
};

// 发送选择事件
const emitSelected = () => {
  const selected = filteredKnowledgeBases.value.filter(kb => selectedIds.value.includes(kb.id));
  emit('update:modelValue', selected);
  emit('select', selected);
};
</script>

<style scoped>
.knowledge-selector {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: #fff;
  border: 1px solid #eee;
  border-radius: 4px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
  z-index: 100;
  display: flex;
  flex-direction: column;
}

.selector-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px;
  border-bottom: 1px solid #eee;
}

.search-box {
  padding: 10px;
}

.knowledge-list {
  flex: 1;
  overflow-y: auto;
  padding: 10px;
}
</style>
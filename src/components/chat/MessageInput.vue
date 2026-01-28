<template>
  <div class="message-input">
    <div class="input-wrapper">
      <el-input
        v-model="localMessage"
        type="textarea"
        :rows="3"
        :autosize="{ minRows: 1, maxRows: 5 }"
        placeholder="输入消息，使用 # 触发知识库选择..."
        @input="handleInput"
        @keydown.enter.exact.prevent="sendMessage"
      />
      
      <!-- 知识库选择器 -->
      <knowledge-selector
        v-if="showKnowledgeSelector"
        v-model="selectedKnowledgeBases"
        @select="handleKnowledgeSelect"
        @close="showKnowledgeSelector = false"
      />
    </div>
    
    <div class="selected-knowledge" v-if="selectedKnowledgeBases.length > 0">
      <el-tag 
        v-for="kb in selectedKnowledgeBases" 
        :key="kb.id"
        closable
        @close="removeKnowledgeBase(kb.id)">
        {{ kb.name }}
      </el-tag>
    </div>
    
    <div class="actions">
      <el-button 
        type="primary" 
        :disabled="!canSend"
        @click="sendMessage">
        发送
      </el-button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue';
import KnowledgeSelector from './KnowledgeSelector.vue';

const props = defineProps({
  modelValue: {
    type: String,
    default: ''
  },
  selectedKnowledgeBases: {
    type: Array,
    default: () => []
  }
});

const emit = defineEmits(['update:modelValue', 'send', 'select-knowledge']);

const localMessage = ref(props.modelValue);
const showKnowledgeSelector = ref(false);
const selectedKnowledgeBases = ref(props.selectedKnowledgeBases);

// 监听输入变化
watch(() => props.modelValue, (newValue) => {
  localMessage.value = newValue;
});

// 监听知识库选择变化
watch(() => props.selectedKnowledgeBases, (newValue) => {
  selectedKnowledgeBases.value = newValue;
});

// 监听本地消息变化
watch(localMessage, (newValue) => {
  emit('update:modelValue', newValue);
});

// 监听本地知识库选择变化
watch(selectedKnowledgeBases, (newValue) => {
  emit('select-knowledge', newValue);
});

// 是否可以发送消息
const canSend = computed(() => {
  return localMessage.value.trim().length > 0;
});

// 处理输入
const handleInput = (value) => {
  // 检测是否输入了 #
  if (value.includes('#') && !showKnowledgeSelector.value) {
    showKnowledgeSelector.value = true;
  }
};

// 处理知识库选择
const handleKnowledgeSelect = (selected) => {
  selectedKnowledgeBases.value = selected;
  showKnowledgeSelector.value = false;
  
  // 移除输入中的 # 符号
  localMessage.value = localMessage.value.replace(/#/g, '');
};

// 移除已选择的知识库
const removeKnowledgeBase = (id) => {
  selectedKnowledgeBases.value = selectedKnowledgeBases.value.filter(kb => kb.id !== id);
};

// 发送消息
const sendMessage = () => {
  if (canSend.value) {
    emit('send');
  }
};
</script>

<style scoped>
.message-input {
  display: flex;
  flex-direction: column;
}

.input-wrapper {
  position: relative;
}

.selected-knowledge {
  margin-top: 10px;
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
}

.actions {
  margin-top: 10px;
  display: flex;
  justify-content: flex-end;
}
</style> 
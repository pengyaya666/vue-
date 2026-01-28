import { defineStore } from 'pinia';
import { ref, watch } from 'vue';

export const useTabsStore = defineStore('tabs', () => {
  // 从localStorage恢复标签页状态
  const storedTabs = localStorage.getItem('ai-chat-tabs');
  const storedActiveTab = localStorage.getItem('ai-chat-active-tab');
  
  // 标签页列表
  const tabs = ref(storedTabs ? JSON.parse(storedTabs) : [
    { id: 'home', title: '首页', route: { name: 'home' } }
  ]);
  
  // 当前激活的标签页
  const activeTab = ref(storedActiveTab || 'home');
  
  // 添加标签页
  function addTab(tabConfig) {
    // 检查标签页是否已存在
    const existingTab = tabs.value.find(tab => tab.id === tabConfig.id);
    
    if (!existingTab) {
      tabs.value.push(tabConfig);
    }
    
    // 激活标签页
    activeTab.value = tabConfig.id;
  }
  
  // 移除标签页
  function removeTab(tabId) {
    const index = tabs.value.findIndex(tab => tab.id === tabId);
    
    if (index !== -1) {
      // 首先保存将要删除的标签页的信息
      const isActiveTab = activeTab.value === tabId;
      
      // 删除标签页
      tabs.value.splice(index, 1);
      
      // 如果关闭的是当前激活的标签页，需要确定下一个激活的标签页
      if (isActiveTab) {
        if (tabs.value.length > 0) {
          // 如果还有标签页
          if (index < tabs.value.length) {
            // 如果删除的不是最后一个标签，激活后一个标签
            activeTab.value = tabs.value[index].id;
          } else if (index > 0) {
            // 如果删除的是最后一个标签，激活前一个标签
            activeTab.value = tabs.value[index - 1].id;
          } else {
            // 如果只剩下一个标签，激活它
            activeTab.value = tabs.value[0].id;
          }
        } else {
          // 如果没有标签页了（这种情况理论上不会发生，因为home标签页不可关闭）
          // 但为了安全，我们添加首页标签并激活它
          const homeTab = { id: 'home', title: '首页', route: { name: 'home' } };
          tabs.value.push(homeTab);
          activeTab.value = 'home';
        }
      }
      
      // 确保始终至少有一个标签页（首页）
      if (tabs.value.length === 0) {
        const homeTab = { id: 'home', title: '首页', route: { name: 'home' } };
        tabs.value.push(homeTab);
        activeTab.value = 'home';
      }
    }
  }
  
  // 设置激活的标签页
  function setActiveTab(tabId) {
    activeTab.value = tabId;
  }
  
  // 监听状态变化，保存到localStorage
  watch(tabs, (newTabs) => {
    localStorage.setItem('ai-chat-tabs', JSON.stringify(newTabs));
  }, { deep: true });
  
  watch(activeTab, (newActiveTab) => {
    localStorage.setItem('ai-chat-active-tab', newActiveTab);
  });
  
  return {
    tabs,
    activeTab,
    addTab,
    removeTab,
    setActiveTab
  };
}); 
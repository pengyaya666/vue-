import api from './index';

// 发送消息
export const sendMessage = (chatId, message) => {
  return api.post(`/chats/${chatId}/messages`, message);
};

// 模拟流式响应
export const getStreamResponse = (prompt, knowledgeBaseIds = [], signal) => {
  // 在实际应用中，这里应该连接到SSE或WebSocket
  return new Promise((resolve) => {
    // 模拟一些基于prompt的回复
    let response;
    
    if (prompt.includes('Vue')) {
      response = new Response(streamMock([
        'Vue是一个流行的JavaScript前端框架，',
        '它的特点是易于上手且灵活。',
        '\n\n',
        'Vue3引入了Composition API，',
        '提高了代码的可复用性和组织性。'
      ]));
    } else if (prompt.includes('React')) {
      response = new Response(streamMock([
        'React是由Facebook开发的前端库，',
        '主要用于构建用户界面。',
        '\n\n',
        'React使用JSX语法，',
        '允许在JavaScript中编写类似HTML的代码。'
      ]));
    } else {
      response = new Response(streamMock([
        '您好！我是AI助手，',
        '很高兴为您提供帮助。',
        '\n\n',
        '您可以询问我任何问题，',
        '我会尽力给您提供准确的回答。'
      ]));
    }
    
    resolve(response);
  });
};

// 模拟流式数据源
function streamMock(chunks) {
  return new ReadableStream({
    start(controller) {
      let index = 0;
      
      function push() {
        if (index < chunks.length) {
          controller.enqueue(new TextEncoder().encode(chunks[index]));
          index++;
          setTimeout(push, 300); // 每300ms发送一个数据块
        } else {
          controller.close();
        }
      }
      
      push();
    }
  });
} 
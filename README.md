# AI 知识库助手

一个基于 Vue 3 的 AI 知识库和对话助手应用程序。

## 功能特性

- 知识库浏览和搜索
- 知识库详情查看，支持 Markdown 渲染
- 与 AI 助手对话
- 历史记录管理
- 标签页管理

## 技术栈

- Vue 3
- Vue Router
- Pinia 状态管理
- Element Plus UI 组件库
- Vite 构建工具
- JSON Server 模拟后端 API

## 安装和运行

### 安装依赖

```bash
npm install
```

### 运行开发服务器和 Mock 服务器

```bash
# 同时启动前端和模拟服务器
npm run dev:all

# 或者分别启动
npm run dev      # 启动前端开发服务器
npm run mock     # 启动模拟 API 服务器
```

## 项目结构

```
src/
├── api/             # API 请求
├── assets/          # 静态资源
├── components/      # 组件
│   ├── chat/        # 聊天相关组件
│   ├── knowledge/   # 知识库相关组件
│   └── layout/      # 布局组件
├── router/          # 路由配置
├── stores/          # Pinia 状态管理
├── views/           # 页面视图
├── App.vue          # 根组件
└── main.js          # 入口文件

mock/                # 模拟数据
├── db.json          # JSON Server 数据文件
```

## 解决常见问题

### 页面显示空白

可能原因：
1. 模拟 API 服务器未启动，请确保运行 `npm run mock`
2. 组件加载失败，检查浏览器控制台错误信息

### 知识库内容不显示

如果你遇到知识库列表为空或内容不显示的问题，可以尝试以下解决方案：

1. **模拟 API 服务器问题**：
   - 确保 JSON Server 正确启动：`npm run mock`
   - 访问 http://localhost:3001/knowledge 检查是否返回数据
   - 项目已配置备用方案，即使 API 服务器不可用，也会显示模拟数据

2. **浏览器缓存问题**：
   - 清除浏览器缓存并刷新页面
   - 使用浏览器隐私模式打开应用

3. **跨域请求问题**：
   - 检查浏览器控制台是否有跨域 (CORS) 错误
   - 确保 Vite 代理配置正确

### 如何使用模拟数据

本项目已内置模拟数据，即使后端 API 服务不可用，也能展示基本功能：

- 知识库模拟数据在 `src/stores/knowledge.js` 中
- 聊天模拟数据在 `src/stores/chat.js` 中
- 应用程序会自动检测 API 请求失败并使用模拟数据 
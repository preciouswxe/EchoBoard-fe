# EchoBoard 前端

> 后端仓库：[EchoBoard](https://github.com/preciouswxe/EchoBoard)

产品需求模拟：
一个面向开发者的轻量级技术分享平台，采用"小红书"式内容流与互动设计，
实现高性能读写与全文搜索、相关推荐能力。
本项目旨在降低学习技术的知识获取门槛，让学技术变得"上瘾"。

## 项目截图

| 首页推荐 | 搜索结果 |
| :---: | :---: |
| ![社区首页推荐流](static/markdown_photo/home.png) | ![帖子搜索结果](static/markdown_photo/search.png) |
| **Echo 提问** | **Echo 回答** |
| ![Echo 初始页面](static/markdown_photo/echo_init.png) | ![Echo 搜帖与回答](static/markdown_photo/echo_answer.png) |
| **发布帖子** | **个人中心** |
| ![发布帖子页面](static/markdown_photo/publish.png) | ![个人中心页面](static/markdown_photo/personal-center.png) |

## 技术栈

Vue 3（Composition API `<script setup>`）+ Vue Router + Vuex +
Vite 7 + Element Plus + Axios + Less

## 功能亮点

- **首页推荐流**：4 列瀑布流布局 + 滚动懒加载，Wilson 置信区间排序的推荐 feed（游标分页）
- **详情弹窗**：小红书式左右分栏 —— 左卡媒体（图片原比例贴合 / 视频撑满+黑边填充）、右键作者信息 + 正文 + 评论
- **评论 / 点赞 / 收藏**：弹窗内直接操作，实时更新计数与态
- **发布**：支持纯文字 / 图文（最多 6 张）/ 视频 三种类型，选择话题；视频自动截取首帧生成封面
- **媒体上传**：图片/视频先传后端转存 OSS，返回 URL 后随帖子一起提交
- **搜索**：基于 Elasticsearch 的技术内容关键词检索
- **登录鉴权**：JWT token 注入请求头；响应拦截器统一处理 1006/1007/1008 登录失效跳转
- **曝光上报**：点击帖子详情时批量上报 impression（`/feed/impressions`），作为推荐算法分母，游客不上报

## 项目结构

```
src/
├── assets/            # 静态资源（图片 / 图标 / 字体 / 全局样式）
│   ├── css/           # modal.css、postCard.less、iconfont.css
│   └── icons/         # 点赞、收藏、发布等 svg 图标
├── components/
│   ├── HeadBar.vue    # 顶部导航栏
│   ├── LeftNav.vue    # 左侧导航
│   ├── PostCard.vue   # 帖子卡片（列表项）
│   ├── PostModal.vue  # 帖子详情弹窗（媒体查看 + 评论互动）
│   └── ToTop.vue      # 回到顶部
├── constant/errCode.js  # 后端错误码常量
├── router/index.js      # 路由 + 登录守卫
├── service/api.js       # Axios 封装（baseURL / JWT 注入 / 响应拦截）
├── store/index.js       # Vuex 状态管理
├── utils/media.js       # 帖子 media 字段解析工具
└── views/
    ├── Home.vue       # 首页推荐流
    ├── Content.vue    # 帖子详情页
    ├── Publish.vue    # 发布页
    ├── Search.vue     # 搜索页
    ├── Login.vue      # 登录
    └── SignUp.vue     # 注册
```

## 快速开始

环境要求：Node.js `^20.19.0 || >=22.12.0`

```bash
# 1. 安装依赖
npm install

# 2. 启动开发服务器
npm run dev
```

### 代理配置

开发环境通过 Vite 代理将 `/api/v1` 转发到后端服务（默认 `http://127.0.0.1:8081`），
修改 `vite.config.js` 中的 `server.proxy` 即可：

```js
server: {
  proxy: {
    '/api/v1': {
      target: 'http://127.0.0.1:8081',
      changeOrigin: true
    }
  }
}
```

### 构建部署

```bash
npm run build     # 产物输出到 dist/
npm run preview   # 本地预览构建产物
```

> 注意：本项目需配合后端 `EchoBoard_backend` 一起运行，且整站登录鉴权，请先在登录页注册/登录。

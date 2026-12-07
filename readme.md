# 茶韵 · 传统茶文化展示网页设计与实现

- **学号**：24001010525
- **姓名**：郑雯迪
- **项目类别**：自选
- **技术栈**：原生 HTML / CSS / JavaScript + Node.js（Express） + MySQL（AI 问答接入硅基流动大模型）

## 项目简介

「茶韵」是一个传统茶文化展示网站，以宣纸质感与茶汤配色呈现中国茶的品类、产地与冲泡之道。
前端不使用任何第三方框架与 CDN，后端采用 RESTful + MVC 风格，接口统一以 `/api/` 为前缀，
并由 Express 以 `express.static` 托管 `frontend/` 目录。

## 目录结构

```
├── frontend/               前端静态页面
│   ├── index.html          首页（项目介绍 + 页面导航）
│   ├── css/                样式
│   ├── js/                 脚本
│   ├── fonts/              iconfont 图标文件
│   └── images/             图片资源
├── backend/                后端服务
│   ├── app.js              入口（端口 525）
│   ├── routes/             路由层
│   ├── controllers/        控制器层
│   ├── models/             数据访问层
│   ├── middleware/         鉴权中间件
│   ├── .env                数据库连接凭据（不纳入版本管理）
│   ├── zheng_interface.md  接口记录
│   └── zheng_database.md   数据库脚本记录
├── AGENTS.md               项目开发约定
├── zhengwendi_prompt.md    提示词记录
└── readme.md
```

## 静态资源说明

- 图标字体：`frontend/fonts/zheng_iconfont.woff2`，基于开源的 Bootstrap Icons（MIT 协议），
  对应样式类见 `frontend/css/zheng_iconfont.css`。
- 图片资源：`frontend/images/` 下 6 张茶主题图片，取自维基共享资源（Wikimedia Commons），
  文件名均为英文且含义明确。

## 本地运行

1. 安装依赖：

   ```bash
   cd backend
   cnpm i        # 失败时可改用 npm i
   ```

2. 在 `backend/.env` 中配置数据库连接（`DB_USER`、`DB_PASSWORD`、`DB_HOST`、`DB_NAME`），
   并按 `backend/zheng_database.md` 中的 SQL 重建数据库。

   使用 AI 茶艺伴读还需在同一文件中补充：

   - `SILICONFLOW_API_KEY`（必填，硅基流动平台申请的密钥，缺失时 `/api/ai/chat` 会返回未配置提示）
   - `SILICONFLOW_BASE_URL`（可选，默认 `https://api.siliconflow.cn/v1`）
   - `SILICONFLOW_MODEL`（可选，默认 `deepseek-ai/DeepSeek-V4-Flash`）
   - `JWT_SECRET`（签发与校验登录 token 的密钥）

3. 启动服务：

   ```bash
   cd backend
   npm start
   ```

4. 浏览器访问：<http://localhost:525>

## 测试账号

| 角色 | 用户名 | 密码 | 入口 |
| --- | --- | --- | --- |
| 管理员 | `admin` | `123456` | `frontend/admin/login.html` |
| 普通用户 | `demo` | `123456` | `frontend/login.html` |

## 页面清单

| 页面 | 路径 |
| --- | --- |
| 首页 | `frontend/index.html` |
| 茶品列表 | `frontend/list.html` |
| 茶品详情 | `frontend/detail.html?id=1` |
| 关键词搜索 | `frontend/search.html` |
| 茶讯（科技新闻） | `frontend/news.html` |
| 茶图（图文列表） | `frontend/gallery.html` |
| 登录 | `frontend/login.html` |
| 注册 | `frontend/register.html` |
| 个人中心 | `frontend/profile.html` |
| 关于项目 | `frontend/about.html` |
| 后台登录 | `frontend/admin/login.html` |
| 后台数据总览 | `frontend/admin/index.html` |
| 后台茶品管理 | `frontend/admin/tea.html` |
| 后台分类管理 | `frontend/admin/category.html` |
| 后台用户管理 | `frontend/admin/user.html` |
| 数据库工具 | `frontend/database.html` |

全部页面共用 `frontend/css/zheng_common.css` 中的吸顶导航与页脚（`zheng_topbar` / `zheng_footer_pc`），
当前页导航项由 `frontend/js/zheng_common.js` 依据 `data-nav` 自动高亮。

## 页面与接口概览

- 首页：茶类导航 `GET /api/category/list`、轮播与精选 `GET /api/tea/list`。
- 茶品列表 / 搜索 / 详情：`GET /api/tea/list`、`GET /api/tea/search`、`GET /api/tea/detail`、
  `GET /api/tea/recommend`。
- 茶讯 / 茶图：`GET /api/news`、`GET /api/gallery`。
- 登录 / 注册 / 个人中心：`POST /api/user/login`、`POST /api/user/register`、
  `GET /api/user/profile`、`GET /api/favorite/list`、`POST /api/favorite/toggle`（需登录）。
- AI 茶艺伴读：`POST /api/ai/chat`（硅基流动大模型，需配置 `SILICONFLOW_API_KEY`）。
- 后台管理：`GET /api/admin/stat/overview` 及茶品、分类、用户的增删改查接口（需管理员）。
- 数据库工具：`POST /api/database/connect`；健康检查：`GET /api/health`。

所有接口统一返回 `{ "code": 0, "msg": "提示信息", "data": {} }`，`code = 0` 表示成功。

# 茶韵 · 传统茶文化展示网页设计与实现

- **学号**：24001010525
- **姓名**：郑雯迪
- **项目类别**：自选
- **技术栈**：原生 HTML / CSS / JavaScript + Node.js（Express） + MySQL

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
│   ├── .env                数据库连接凭据（不纳入版本管理）
│   ├── zheng_interface.md  接口记录
│   └── zheng_database.md   数据库脚本记录
├── AGENTS.md               项目开发约定
├── zhengwendi_prompt.md    提示词记录
└── readme.md
```

## 本地运行

1. 安装依赖：

   ```bash
   cd backend
   cnpm i        # 失败时可改用 npm i
   ```

2. 在 `backend/.env` 中配置数据库连接（`DB_USER`、`DB_PASSWORD`、`DB_HOST`、`DB_NAME`），
   并按 `backend/zheng_database.md` 中的 SQL 重建数据库。

3. 启动服务：

   ```bash
   cd backend
   npm start
   ```

4. 浏览器访问：<http://localhost:525>

## 页面清单

| 页面 | 路径 | 状态 |
| --- | --- | --- |
| 首页 | `frontend/index.html` | 已完成 |

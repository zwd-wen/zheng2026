# 提示词记录

> 每次向 AI 发出开发指令后追加记录：时间 | 提示词全文 | 大模型名称

---

## 2026-12-03 15:35

**大模型**：DeepSeek-V4.1-Flash

**提示词全文**：

```text
初始化项目。

提示词参考:       请初始化本项目:

1、git init+.gitignore(排除 node_modules、.env)+ 首次提交

2、按 AGENTS.md 规则创建前后端目录骨架、安装依赖、

3、创建前端首页index.html，包括姓名：郑雯迪、学号：24001010525、项目名称、项目类别(自选、模仿)，所有完成的html页面的超链接。有canvas背景动画。主体是页面链接导航。页面美观。

4、创建readme.md，在根目录下，包括学号、姓名。
```

---

## 2026-12-03 15:38

**大模型**：DeepSeek-V4.1-Flash

**提示词全文**：

```text
创建运行项目的bat文件，在根目录下。
```

---

## 2026-12-03 15:42

**大模型**：DeepSeek-V4.1-Flash

**提示词全文**：

```text
创建database.html页面，输入用户名，密码，链接数据库，数据库使用mysql，成功和错误都有提示，默认用户名root，密码123456
```

---

## 2026-12-03 15:43

**大模型**：DeepSeek-V4.1-Flash

**提示词全文**：

```text
/plan 完善`d:/高级网页设计/24001010525-郑雯迪/start.bat`使其运用后自动跳转到前端首页
```

---

## 2026-12-03 15:49

**大模型**：DeepSeek-V4.1-Flash

**提示词全文**：

```text
完成科技新闻列表页面，新闻的数据存在数据库表里。网页显示后端接口链接和数据内容。
```

---

## 2026-12-03 15:52

**大模型**：DeepSeek-V4.1-Flash

**提示词全文**：

```text
完成图文列表，图片可以使用网络图片或创建图片，创建一个新的表，网页显示后端接口链接和数据内容。
```

---

## 2026-12-03 16:17

**大模型**：DeepSeek-V4.1-Flash

**提示词全文**：

```text
大作业1阶段任务：创建目录，创建规则，初始化项目，链接数据库和查看结果（网页） supbase方向的同学需要安装mcp和链接数据库（见群里视频），在iconfont目录选择图标并下载到frontend目录下的fonts目录，寻找合适的图片并下载到frontend目录的images目录下，注意图片名不要带汉字，尽量有意义。
```

---

## 2026-12-03 16:20

**大模型**：DeepSeek-V4.1-Flash

**提示词全文**：

```text
你在 Windows 的课程项目 d:\高级网页设计\24001010525-郑雯迪 中工作，负责后端全部实现。请先阅读 AGENTS.md、backend/app.js、backend/routes/zheng_api_routes.js、backend/models/zheng_db.js、backend/.env、backend/zheng_interface.md、backend/zheng_database.md 了解现状。不要修改 frontend/ 任何文件。

一、数据库（MySQL，库名 zheng_tea，root/123456）
用 node + mysql2（backend 已安装）执行 SQL 最稳，注意项目路径含中文、mysql CLI 有编码问题。新建 4 张表，字段一律 zheng_ 前缀，utf8mb4：
1. zheng_category：zheng_id PK AI、zheng_name、zheng_slug、zheng_intro、zheng_cover、zheng_sort INT。
2. zheng_tea：zheng_id、zheng_category_id(FK)、zheng_title、zheng_subtitle、zheng_summary、zheng_content TEXT（多段纯文本，段落用 \n\n 分隔）、zheng_tags VARCHAR(200)（逗号分隔，用于推荐）、zheng_cover、zheng_views INT、zheng_publish_time DATETIME。
3. zheng_user：zheng_id、zheng_username UNIQUE、zheng_email UNIQUE、zheng_password(VARCHAR 100，bcrypt)、zheng_role VARCHAR(10) 默认 'user'、zheng_created_time。
4. zheng_favorite：zheng_id、zheng_user_id、zheng_tea_id、zheng_created_time，UNIQUE(user_id,tea_id)。

测试数据（每表 ≥8 条，真实业务意义）：
- 分类 8 条：绿茶、白茶、黄茶、乌龙茶、红茶、黑茶、茶器、茶艺。
- 茶品 ≥10 条，覆盖各分类；封面用项目已有的本地图片路径循环使用，标签 2-3 个如「绿茶,西湖,春茶」，正文写 3-5 段有内容的中文。
- 用户 8 个：admin/123456（role=admin）、demo/123456（user），其余 6 个普通用户，密码都用 bcrypt 加密（Node 里 bcryptjs.hashSync 生成后插入）。
- 收藏 10+ 条，分布在不同用户与茶品，时间分布在近 7 天（用于折线图）。

把本次全部 SQL（建表+INSERT，含 bcrypt 生成的密码值）按执行顺序追加到 backend/zheng_database.md。

二、依赖与配置
- 在 backend 执行 npm i jsonwebtoken bcryptjs（本机没有 cnpm）。
- backend/.env 追加：JWT_SECRET=（自拟一段随机字符串）、SILICONFLOW_API_KEY=（留空，实际值由用户填写）、SILICONFLOW_BASE_URL=https://api.siliconflow.cn/v1、SILICONFLOW_MODEL=deepseek-ai/DeepSeek-V4-Flash。不要把 key 写进任何代码或 md。

三、接口（统一 {code,msg,data}，code=0 成功；沿用 /api 前缀与 MVC 分层）
鉴权：JWT Bearer；中间件 requireAuth（无效/缺失返回 HTTP 401 + {code:401,...}），requireAdmin 额外校验 role。
公开：
1. GET /api/category/list
2. GET /api/tea/list?page=1&size=8&categoryId=&kw=
3. GET /api/tea/detail?id=
4. GET /api/tea/search?kw=
5. GET /api/tea/recommend?tags=a,b&excludeId=&limit=6（标签余弦相似度*0.85 + 时效性30天内线性衰减*0.15）
用户：
6. POST /api/user/register
7. POST /api/user/login
8. GET /api/user/profile（需登录）
9. GET /api/favorite/list（需登录）
10. POST /api/favorite/toggle（需登录）
AI：
11. POST /api/ai/chat（代理硅基流动 /chat/completions，解析冲泡参数 JSON，未配置 Key 时友好提示）
后台（需管理员）：
12. GET /api/admin/stat/overview（分类分布、近7天收藏趋势补0、各表总量）
13-15. 茶品 / 分类 / 用户的后台分页、新增、修改、删除；删除 admin 账号或自己需拒绝。
每个接口都要校验参数并返回可读 msg。

四、代码规范：文件头注释块（2026-12-03）、zheng_ 前缀命名、MVC 分层、不破坏已有接口、每个新接口追加到 backend/zheng_interface.md、日志不打印密码/Token/API Key。

五、验证：启动 node app.js，用 Invoke-WebRequest 逐项验证全部接口与旧接口，全部通过后保持服务运行，最后汇报新增文件清单、验证结果、测试账号与 AI Key 待填写事项。
```

---

## 2026-12-03 22:18

**大模型**：DeepSeek-V4.1-Flash

**提示词全文**：

```text
项目 d:\高级网页设计\24001010525-郑雯迪，PC 端茶文化站，原生 HTML/CSS/JS，后端 http://localhost:525。先读 AGENTS.md、现有 frontend/css/zheng_common.css 与 frontend/js/zheng_common.js（了解 token 工具），但后台页面使用独立布局与样式。

创建：
- frontend/admin/login.html（后台登录）
- frontend/admin/index.html（仪表盘）
- frontend/admin/tea.html、frontend/admin/category.html、frontend/admin/user.html（数据管理）
- frontend/css/zheng_admin.css、frontend/js/zheng_admin.js（公共后台脚本：请求封装、鉴权守卫、菜单高亮、通用弹窗/分页/搜索工具，全部 zheng_ 前缀）
不要修改前台页面与 backend 代码。

后台接口（先实际调用确认返回结构；管理接口需管理员 token，测试账号 admin/123456）：
- POST /api/user/login {username,password} → data{token,user{id,username,email,role}}
- GET /api/admin/stat/overview → data{categoryStats[{name,value}], favoriteTrend[{date,count}], totals{category,tea,user,favorite}}
- GET /api/admin/tea/list?page&size&kw；POST /api/admin/tea；PUT /api/admin/tea/:id；DELETE /api/admin/tea/:id
- GET /api/admin/category/list?page&size&kw；POST/PUT/DELETE /api/admin/category……
- GET /api/admin/user/list?page&size&kw；POST/PUT/DELETE /api/admin/user……
（字段以实际 JSON 为准；茶品含 title/subtitle/summary/content/tags/cover/categoryId/views/publishTime 等）

要求：
1. 布局：经典「顶部 Header（站名+当前管理员+退出）+ 左侧 Sidebar（仪表盘/茶品管理/分类管理/用户管理/返回前台）+ 右侧内容区」，用 Flex 实现，内容区为主滚动区域，PC 宽屏优先，≤900px 侧栏收窄
2. 鉴权：未登录或非 admin 访问任何后台页跳 admin/login.html；所有请求带 `Authorization: Bearer <token>`；HTTP 401/403 统一清登录态并跳登录页；登录页成功校验 role=admin，否则提示无权限
3. 仪表盘 admin/index.html：4 个统计卡（分类/茶品/用户/收藏总数），ECharts 本地文件（`../js/echarts.min.js`）绘制「各分类茶品数量占比」饼图与「近 7 天收藏趋势」折线图，数据来自 overview 接口；图表随窗口 resize 自适应
4. 管理页（tea/category/user）：
   - 顶部搜索框（输入防抖 400ms）+「新增」按钮
   - 原生 `<table>` 展示数据，列合理（茶品：ID/封面缩略图/标题/分类/标签/阅读量/发布时间/操作；分类：ID/名称/简介/茶品数/操作；用户：ID/用户名/邮箱/角色/注册时间/操作）
   - 分页：上一页/页码/下一页 + 共 N 条
   - 新增/编辑用同一个弹窗表单（遮罩 + 居中卡片），提交调接口后刷新列表；删除前 confirm；操作成功/失败用页面右上角轻提示（不用 alert 作为主要反馈）
   - 表单校验必填；茶品/分类下拉从 /api/category/list 或管理列表接口获取
   - 后端对删除管理员账号/当前账号会拒绝，需展示其 msg
5. 所有接口数据与错误 console.log/console.error；图表与表格数据必须来自真实接口
6. 文件头注释 `姓名：郑雯迪 | 学号：24001010525 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash`；类名/函数 zheng_ 前缀；不引入第三方库；ECharts 用本地 ../js/echarts.min.js

验证：`node --check` 所有 js；五个页面 HTTP 200；首页 /admin/index.html 未登录应跳登录（静态逻辑检查）；用无头浏览器（如可用）以 admin/123456 登录后验证仪表盘两张图渲染、茶品列表分页/搜索、新增再删除一条测试数据（确保清理）、401 拦截；控制台无报错。汇报文件清单与验证结果。
```

---

## 2026-12-03 22:20

**大模型**：DeepSeek-V4.1-Flash

**提示词全文**：

```text
项目 d:\高级网页设计\24001010525-郑雯迪（PC 茶文化站，原生三件套）。先读 frontend/index.html 的页头页脚（新版统一导航），以及 frontend/news.html、frontend/gallery.html、frontend/database.html、frontend/css/zheng_main.css、frontend/css/zheng_common.css、frontend/js/zheng_common.js、readme.md。

任务：
1. 把 news.html、gallery.html、database.html 三个旧页面顶部的旧 `<header class="zheng_header">…</header>` 替换为 index.html 中新的统一页头 `<header class="zheng_topbar">…</header>`（data-nav 分别为 news / gallery；database 不设 data-nav），底部旧 `<footer class="zheng_footer">…</footer>` 替换为统一页脚 `<footer class="zheng_footer_pc">…</footer>`（数据库页页脚里的「数据库工具」链接可指向自身 index 入口即可，不要重复出现两个相同页脚）。
2. 三页引入 `css/zheng_common.css`（放在 zheng_main.css 之后、页面自身 css 之前），并在页面脚本前引入 `js/zheng_common.js`（在各自页面 js 之前）。保持各页原有主体内容、Canvas 背景、页面 css/js 与功能不变；旧 `.zheng_page` 容器如与新固定导航冲突（重叠/宽度异常），只做最小必要的间距或宽度修正，不要重写页面。不要改动 zheng_main.css / zheng_common.css 本身；如确需微调，只在各页的页面 css 末尾追加覆盖样式。
3. 确保三页在 1440 / 1100 / 760 宽度下无横向溢出，顶部导航高亮正确（news/gallery 页）。
4. 更新根目录 readme.md：页面清单补全为 index.html、list.html、detail.html?id=1、search.html、login.html、register.html、profile.html、about.html、news.html、gallery.html、admin/login.html、admin/index.html、admin/tea.html、admin/category.html、admin/user.html、database.html；补充测试账号（admin/123456 管理员、demo/123456 普通用户）、AI 需在 backend/.env 填 SILICONFLOW_API_KEY、页面与接口概览；保留原有运行说明。

规范：修改后的 HTML 仍保留文件头注释；不要新增无关文件。

验证（必须）：Invoke-WebRequest 三页 + 静态资源均 200；用无头浏览器（如可用）分别打开 news.html、gallery.html、database.html，确认统一导航显示、无控制台报错、无横向溢出；如无浏览器工具，用静态检查（类名/脚本引入顺序/闭合标签）并说明。汇报改动与验证结果。
```

---

## 2026-12-03 22:50

**大模型**：DeepSeek-V4.1-Flash

**提示词全文**：

```text
/spec `d:\高级网页设计\24001010525-郑雯迪\项目说明.txt``d:\高级网页设计\24001010525-郑雯迪\其他信息.txt``d:\高级网页设计\24001010525-郑雯迪\高级网页设计I 三级项目实验指导书.docx`，完成项目的规划，项目是pc端，项目名称传统茶文化展示网页设计与实现，管理端首页地址加在我的页面中，
```

---

## 2026-12-07 11:12

**大模型**：DeepSeek-V4.1-Flash

**提示词全文**：

```text
`d:\高级网页设计\24001010525-郑雯迪\高级网页设计I 三级项目报告2026.doc`根据项目内容填写项目报告
使用已有格式，直接填写此模版，不确定的地方标红，截图自己截。
```

---

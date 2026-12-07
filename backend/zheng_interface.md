# 接口文档记录

> 每次创建或修改接口后，按以下格式追加：接口路径 | HTTP 方法 | 请求参数（含示例） | 响应格式（含 JSON 示例） | 修改时间

---

## GET /api/health

| 项目 | 内容 |
| --- | --- |
| 接口路径 | `/api/health` |
| HTTP 方法 | `GET` |
| 请求参数 | 无 |
| 请求示例 | `GET http://localhost:525/api/health` |
| 修改时间 | 2026-12-03 15:35 |

**响应格式**：统一 JSON `{ "code": 0, "msg": "提示信息", "data": {...} }`

```json
{
  "code": 0,
  "msg": "服务运行正常",
  "data": {
    "service": "茶韵 · 传统茶文化展示网站",
    "author": "郑雯迪 24001010525",
    "time": "2026/12/3 15:35:00",
    "database": "connected"
  }
}
```

**说明**：用于检查后端服务与数据库连接状态，`data.database` 为 `connected` / `disconnected`。

---

## POST /api/database/connect

| 项目 | 内容 |
| --- | --- |
| 接口路径 | `/api/database/connect` |
| HTTP 方法 | `POST` |
| 请求参数 | `user`（用户名，必填）、`password`（密码，必填）；主机地址与目标数据库名取自 `backend/.env` |
| 请求示例 | `{ "user": "root", "password": "******" }` |
| 修改时间 | 2026-12-03 15:42 |

**成功响应示例**：

```json
{
  "code": 0,
  "msg": "数据库连接成功",
  "data": {
    "user": "root",
    "host": "localhost",
    "version": "8.0.43",
    "database": "zheng_tea",
    "database_exists": true,
    "table_count": 0
  }
}
```

**失败响应示例**：

```json
{
  "code": 1,
  "msg": "用户名或密码错误，无法连接数据库",
  "data": null
}
```

**说明**：接口使用页面提交的账号密码临时连接 MySQL，仅用于连通性测试，不会保存凭据；
用户名或密码为空时返回 `code: 400`。

---

## GET /api/news

| 项目 | 内容 |
| --- | --- |
| 接口路径 | `/api/news` |
| HTTP 方法 | `GET` |
| 请求参数 | 无 |
| 请求示例 | `GET http://localhost:525/api/news` |
| 修改时间 | 2026-12-03 15:49 |

**响应格式**：按 `zheng_publish_time` 倒序返回 `data.list`，`data.total` 为总数。

```json
{
  "code": 0,
  "msg": "获取科技新闻成功",
  "data": {
    "total": 10,
    "list": [
      {
        "id": 1,
        "title": "国产开源大模型发布 2.0 版本，推理成本下降四成",
        "summary": "新版模型在中文理解与代码生成两项基准测试中大幅提升，并首次支持端侧离线部署，多家终端厂商宣布接入。",
        "category": "人工智能",
        "source": "科技日报",
        "url": "https://example.com/tech/2026120201",
        "views": 12860,
        "publishTime": "2026-12-02T01:30:00.000Z"
      }
    ]
  }
}
```

**失败响应示例**：

```json
{ "code": 1, "msg": "获取科技新闻失败，请稍后重试", "data": null }
```

---

## GET /api/gallery

| 项目 | 内容 |
| --- | --- |
| 接口路径 | `/api/gallery` |
| HTTP 方法 | `GET` |
| 请求参数 | 无 |
| 请求示例 | `GET http://localhost:525/api/gallery` |
| 修改时间 | 2026-12-03 15:52 |

**响应格式**：按 `zheng_publish_time` 倒序返回 `data.list`，`data.total` 为总数。

```json
{
  "code": 0,
  "msg": "获取图文列表成功",
  "data": {
    "total": 8,
    "list": [
      {
        "id": 1,
        "title": "西湖龙井：一芽一叶的春日清香",
        "description": "清明前后的狮峰山麓，茶农只采一芽一叶，摊青、辉锅之后成就这一杯清冽豆香。",
        "category": "绿茶",
        "imageUrl": "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=...&image_size=landscape_4_3",
        "views": 9860,
        "publishTime": "2026-04-02T00:20:00.000Z"
      }
    ]
  }
}
```

**失败响应示例**：

```json
{ "code": 1, "msg": "获取图文列表失败，请稍后重试", "data": null }
```

---

## 2026-12-03 17:00 茶韵业务接口（分类 / 茶品 / 用户 / 收藏 / AI / 后台）

> 统一响应格式 `{ "code": 0, "msg": "...", "data": {...} }`，`code = 0` 表示成功。
> 需登录的接口在请求头携带 `Authorization: Bearer <token>`；缺失或无效返回 HTTP 401 + `code: 401`，非管理员访问后台返回 HTTP 403 + `code: 403`。

### GET /api/category/list

| 项目 | 内容 |
| --- | --- |
| 接口路径 | `/api/category/list` |
| HTTP 方法 | `GET` |
| 请求参数 | 无 |
| 请求示例 | `GET http://localhost:525/api/category/list` |
| 修改时间 | 2026-12-03 17:00 |

```json
{
  "code": 0,
  "msg": "获取分类列表成功",
  "data": {
    "list": [
      {
        "id": 1,
        "name": "绿茶",
        "slug": "green-tea",
        "intro": "不发酵茶，杀青后保留鲜叶本味，清汤绿叶，鲜爽回甘。",
        "cover": "/images/tea_garden_morning.jpg",
        "sort": 1,
        "teaCount": 2
      }
    ]
  }
}
```

### GET /api/tea/list

| 项目 | 内容 |
| --- | --- |
| 接口路径 | `/api/tea/list` |
| HTTP 方法 | `GET` |
| 请求参数 | `page`（默认 1）、`size`（默认 8，最大 100）、`categoryId`（可选）、`kw`（可选，匹配标题/简介/标签） |
| 请求示例 | `GET http://localhost:525/api/tea/list?page=1&size=8&categoryId=1&kw=龙井` |
| 修改时间 | 2026-12-03 17:00 |

```json
{
  "code": 0,
  "msg": "获取茶品列表成功",
  "data": {
    "page": 1,
    "size": 8,
    "total": 15,
    "totalPages": 2,
    "list": [
      {
        "id": 1,
        "title": "西湖龙井",
        "subtitle": "一芽一叶的春日清香",
        "summary": "清明前后的狮峰山麓，茶农只取一芽一叶初展，摊青、辉锅之后成就这一杯清冽豆香。",
        "categoryId": 1,
        "categoryName": "绿茶",
        "cover": "/images/longjing_tea_processing.jpg",
        "tags": ["绿茶", "西湖", "春茶"],
        "views": 9860,
        "publishTime": "2026-04-02T00:20:00.000Z"
      }
    ]
  }
}
```

### GET /api/tea/detail

| 项目 | 内容 |
| --- | --- |
| 接口路径 | `/api/tea/detail` |
| HTTP 方法 | `GET` |
| 请求参数 | `id`（茶品 ID，必填） |
| 请求示例 | `GET http://localhost:525/api/tea/detail?id=1` |
| 修改时间 | 2026-12-03 17:00 |

```json
{
  "code": 0,
  "msg": "获取茶品详情成功",
  "data": {
    "id": 1,
    "title": "西湖龙井",
    "subtitle": "一芽一叶的春日清香",
    "summary": "清明前后的狮峰山麓……",
    "categoryId": 1,
    "categoryName": "绿茶",
    "cover": "/images/longjing_tea_processing.jpg",
    "tags": ["绿茶", "西湖", "春茶"],
    "views": 9860,
    "publishTime": "2026-04-02T00:20:00.000Z",
    "content": "第一段正文……\n\n第二段正文……",
    "category": { "id": 1, "name": "绿茶" }
  }
}
```

失败（ID 不存在）：`{ "code": 1, "msg": "茶品不存在或已下架", "data": null }`

### GET /api/tea/search

| 项目 | 内容 |
| --- | --- |
| 接口路径 | `/api/tea/search` |
| HTTP 方法 | `GET` |
| 请求参数 | `kw`（关键词，必填，匹配标题/简介/标签） |
| 请求示例 | `GET http://localhost:525/api/tea/search?kw=白茶` |
| 修改时间 | 2026-12-03 17:00 |

```json
{
  "code": 0,
  "msg": "搜索完成",
  "data": {
    "kw": "白茶",
    "total": 2,
    "list": [
      {
        "id": 3,
        "title": "白毫银针",
        "subtitle": "只在清明前采下的芽头",
        "summary": "不炒不揉，只经萎凋与干燥……",
        "categoryId": 2,
        "categoryName": "白茶",
        "cover": "/images/white_tea_buds.jpg",
        "tags": ["白茶", "福鼎", "芽头"],
        "views": 7320,
        "publishTime": "2026-03-25T02:15:00.000Z"
      }
    ]
  }
}
```

`kw` 为空返回 `{ "code": 1, "msg": "请输入搜索关键词", "data": null }`。

### GET /api/tea/recommend

| 项目 | 内容 |
| --- | --- |
| 接口路径 | `/api/tea/recommend` |
| HTTP 方法 | `GET` |
| 请求参数 | `tags`（逗号分隔标签）、`excludeId`（排除的茶品 ID）、`limit`（默认 6，最大 20） |
| 请求示例 | `GET http://localhost:525/api/tea/recommend?tags=茶器,盖碗&excludeId=13&limit=6` |
| 修改时间 | 2026-12-03 17:00 |

**算法**：标签余弦相似度 × 0.85 + 时效性（30 天内线性衰减）× 0.15，按得分倒序。

```json
{
  "code": 0,
  "msg": "获取推荐茶品成功",
  "data": {
    "tags": ["茶器", "盖碗"],
    "list": [
      {
        "id": 14,
        "title": "紫砂石瓢壶",
        "summary": "宜兴原矿紫泥，二百毫升经典石瓢器型……",
        "cover": "/images/tea_room_interior.jpg",
        "tags": ["茶器", "紫砂", "宜兴"],
        "reason": "因为你关注了：茶器",
        "score": 0.347
      }
    ]
  }
}
```

### POST /api/user/register

| 项目 | 内容 |
| --- | --- |
| 接口路径 | `/api/user/register` |
| HTTP 方法 | `POST` |
| 请求参数 | `username`（必填）、`email`（必填，合法邮箱）、`password`（必填，≥6 位） |
| 请求示例 | `{ "username": "teafan", "email": "teafan@zhengtea.com", "password": "123456" }` |
| 修改时间 | 2026-12-03 17:00 |

```json
{
  "code": 0,
  "msg": "注册成功，请登录",
  "data": {
    "user": { "id": 9, "username": "teafan", "email": "teafan@zhengtea.com", "role": "user", "createdTime": "2026-12-03T08:42:37.000Z" }
  }
}
```

用户名/邮箱重复、密码过短均返回 `code: 1` 与可读提示。

### POST /api/user/login

| 项目 | 内容 |
| --- | --- |
| 接口路径 | `/api/user/login` |
| HTTP 方法 | `POST` |
| 请求参数 | `username`、`password` |
| 请求示例 | `{ "username": "admin", "password": "123456" }` |
| 修改时间 | 2026-12-03 17:00 |

```json
{
  "code": 0,
  "msg": "登录成功",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9....",
    "user": { "id": 1, "username": "admin", "email": "admin@zhengtea.com", "role": "admin" }
  }
}
```

账号或密码错误：`{ "code": 1, "msg": "用户名或密码错误", "data": null }`

### GET /api/user/profile

| 项目 | 内容 |
| --- | --- |
| 接口路径 | `/api/user/profile` |
| HTTP 方法 | `GET` |
| 请求参数 | 请求头 `Authorization: Bearer <token>` |
| 请求示例 | `GET http://localhost:525/api/user/profile` |
| 修改时间 | 2026-12-03 17:00 |

```json
{
  "code": 0,
  "msg": "获取个人资料成功",
  "data": {
    "user": { "id": 2, "username": "demo", "email": "demo@zhengtea.com", "role": "user", "createdTime": "2026-11-05T02:20:00.000Z" }
  }
}
```

### GET /api/favorite/list

| 项目 | 内容 |
| --- | --- |
| 接口路径 | `/api/favorite/list` |
| HTTP 方法 | `GET` |
| 请求参数 | 请求头 `Authorization: Bearer <token>` |
| 请求示例 | `GET http://localhost:525/api/favorite/list` |
| 修改时间 | 2026-12-03 17:00 |

```json
{
  "code": 0,
  "msg": "获取收藏列表成功",
  "data": {
    "total": 2,
    "list": [
      {
        "favoriteId": 3,
        "favoriteTime": "2026-11-28T02:05:00.000Z",
        "id": 7,
        "title": "武夷岩茶肉桂",
        "subtitle": "岩骨花香里的辛锐",
        "summary": "武夷山正岩茶区的肉桂……",
        "categoryId": 4,
        "categoryName": "乌龙茶",
        "cover": "/images/tea_ceremony.jpg",
        "tags": ["乌龙茶", "武夷山", "岩韵"],
        "views": 6810,
        "publishTime": "2026-02-28T07:40:00.000Z"
      }
    ]
  }
}
```

### POST /api/favorite/toggle

| 项目 | 内容 |
| --- | --- |
| 接口路径 | `/api/favorite/toggle` |
| HTTP 方法 | `POST` |
| 请求参数 | 请求头 `Authorization: Bearer <token>`；body `teaId`（茶品 ID） |
| 请求示例 | `{ "teaId": 5 }` |
| 修改时间 | 2026-12-03 17:00 |

```json
{ "code": 0, "msg": "收藏成功", "data": { "favorited": true } }
```

再次调用取消收藏：`{ "code": 0, "msg": "已取消收藏", "data": { "favorited": false } }`

### POST /api/ai/chat

| 项目 | 内容 |
| --- | --- |
| 接口路径 | `/api/ai/chat` |
| HTTP 方法 | `POST` |
| 请求参数 | `pageTitle`（当前页面标题）、`tags`（页面标签，逗号分隔）、`message`（用户问题，必填） |
| 请求示例 | `{ "pageTitle": "西湖龙井", "tags": "绿茶,西湖", "message": "这款茶怎么冲泡？" }` |
| 修改时间 | 2026-12-03 17:00 |

后台代理硅基流动 `/chat/completions`，System Prompt 注入页面标题与标签；冲泡类问题要求模型在回复末尾输出 JSON 代码块，后端提取后放入 `params`。

```json
{
  "code": 0,
  "msg": "AI 回复成功",
  "data": {
    "reply": "西湖龙井建议用 85℃ 左右的水温……\n\n```json\n{\"water_temp\":\"85℃\",\"ratio\":\"1:50\",\"time\":\"2分钟\",\"tips\":\"先润茶再高冲\"}\n```",
    "params": { "water_temp": "85℃", "ratio": "1:50", "time": "2分钟", "tips": "先润茶再高冲" }
  }
}
```

未配置 Key：`{ "code": 1, "msg": "未配置 SILICONFLOW_API_KEY，请在 backend/.env 中填写后重试", "data": null }`
超时：`{ "code": 1, "msg": "AI 服务响应超时，请稍后重试", "data": null }`

### GET /api/admin/stat/overview

| 项目 | 内容 |
| --- | --- |
| 接口路径 | `/api/admin/stat/overview` |
| HTTP 方法 | `GET` |
| 请求参数 | 请求头需管理员 Token |
| 请求示例 | `GET http://localhost:525/api/admin/stat/overview` |
| 修改时间 | 2026-12-03 17:00 |

```json
{
  "code": 0,
  "msg": "获取统计数据成功",
  "data": {
    "categoryStats": [ { "name": "绿茶", "value": 2 } ],
    "favoriteTrend": [
      { "date": "2026-11-27", "count": 2 },
      { "date": "2026-11-28", "count": 1 },
      { "date": "2026-11-29", "count": 2 },
      { "date": "2026-11-30", "count": 1 },
      { "date": "2026-12-01", "count": 2 },
      { "date": "2026-12-02", "count": 2 },
      { "date": "2026-12-03", "count": 2 }
    ],
    "totals": { "category": 8, "tea": 15, "user": 8, "favorite": 12 }
  }
}
```

### GET /api/admin/tea/list

| 项目 | 内容 |
| --- | --- |
| 接口路径 | `/api/admin/tea/list` |
| HTTP 方法 | `GET` |
| 请求参数 | 请求头需管理员 Token；`page`、`size`、`kw` |
| 请求示例 | `GET http://localhost:525/api/admin/tea/list?page=1&size=10&kw=茶` |
| 修改时间 | 2026-12-03 17:00 |

```json
{
  "code": 0,
  "msg": "获取茶品列表成功",
  "data": {
    "page": 1,
    "size": 10,
    "total": 15,
    "totalPages": 2,
    "list": [
      {
        "id": 1,
        "title": "西湖龙井",
        "subtitle": "一芽一叶的春日清香",
        "summary": "清明前后的狮峰山麓……",
        "categoryId": 1,
        "categoryName": "绿茶",
        "cover": "/images/longjing_tea_processing.jpg",
        "tags": ["绿茶", "西湖", "春茶"],
        "views": 9860,
        "publishTime": "2026-04-02T00:20:00.000Z",
        "content": "第一段正文……\n\n第二段正文……"
      }
    ]
  }
}
```

### POST /api/admin/tea

| 项目 | 内容 |
| --- | --- |
| 接口路径 | `/api/admin/tea` |
| HTTP 方法 | `POST` |
| 请求参数 | `title`（必填）、`categoryId`（必填）、`subtitle`、`summary`、`content`、`tags`（字符串或数组）、`cover`、`views`、`publishTime` |
| 请求示例 | `{ "categoryId": 1, "title": "测试茶品", "summary": "简介", "content": "第一段\n\n第二段", "tags": ["绿茶","测试"], "cover": "/images/tea_garden_morning.jpg", "views": 12, "publishTime": "2026-12-03 10:00:00" }` |
| 修改时间 | 2026-12-03 17:00 |

```json
{ "code": 0, "msg": "新增茶品成功", "data": { "id": 16 } }
```

### PUT /api/admin/tea/:id

| 项目 | 内容 |
| --- | --- |
| 接口路径 | `/api/admin/tea/:id` |
| HTTP 方法 | `PUT` |
| 请求参数 | 路径 `id`；body 字段同新增，可只传需要修改的字段 |
| 请求示例 | `PUT /api/admin/tea/16`，body `{ "title": "测试茶品·已修改", "views": 99 }` |
| 修改时间 | 2026-12-03 17:00 |

```json
{ "code": 0, "msg": "修改茶品成功", "data": { "id": 16 } }
```

### DELETE /api/admin/tea/:id

| 项目 | 内容 |
| --- | --- |
| 接口路径 | `/api/admin/tea/:id` |
| HTTP 方法 | `DELETE` |
| 请求参数 | 路径 `id` |
| 请求示例 | `DELETE /api/admin/tea/16` |
| 修改时间 | 2026-12-03 17:00 |

```json
{ "code": 0, "msg": "删除茶品成功", "data": { "id": 16 } }
```

不存在时：`{ "code": 1, "msg": "茶品不存在或已被删除", "data": null }`

### GET /api/admin/category/list

| 项目 | 内容 |
| --- | --- |
| 接口路径 | `/api/admin/category/list` |
| HTTP 方法 | `GET` |
| 请求参数 | 管理员 Token；`page`、`size`、`kw`（匹配名称/slug） |
| 请求示例 | `GET http://localhost:525/api/admin/category/list?page=1&size=10&kw=绿茶` |
| 修改时间 | 2026-12-03 17:00 |

```json
{
  "code": 0,
  "msg": "获取分类列表成功",
  "data": {
    "page": 1,
    "size": 10,
    "total": 1,
    "totalPages": 1,
    "list": [
      { "id": 9, "name": "测试分类", "slug": "test-category", "intro": "联调用分类", "cover": "/images/tea_ceremony.jpg", "sort": 99 }
    ]
  }
}
```

### POST /api/admin/category

| 项目 | 内容 |
| --- | --- |
| 接口路径 | `/api/admin/category` |
| HTTP 方法 | `POST` |
| 请求参数 | `name`（必填）、`slug`（必填，唯一）、`intro`、`cover`、`sort` |
| 请求示例 | `{ "name": "测试分类", "slug": "test-category", "intro": "联调用分类", "cover": "/images/tea_ceremony.jpg", "sort": 99 }` |
| 修改时间 | 2026-12-03 17:00 |

```json
{ "code": 0, "msg": "新增分类成功", "data": { "id": 9 } }
```

### PUT /api/admin/category/:id

| 项目 | 内容 |
| --- | --- |
| 接口路径 | `/api/admin/category/:id` |
| HTTP 方法 | `PUT` |
| 请求参数 | 路径 `id`；body 可部分字段 |
| 请求示例 | `PUT /api/admin/category/9`，body `{ "name": "测试分类·改", "intro": "已修改" }` |
| 修改时间 | 2026-12-03 17:00 |

```json
{ "code": 0, "msg": "修改分类成功", "data": { "id": 9 } }
```

### DELETE /api/admin/category/:id

| 项目 | 内容 |
| --- | --- |
| 接口路径 | `/api/admin/category/:id` |
| HTTP 方法 | `DELETE` |
| 请求参数 | 路径 `id`（删除分类会级联删除其下茶品） |
| 请求示例 | `DELETE /api/admin/category/9` |
| 修改时间 | 2026-12-03 17:00 |

```json
{ "code": 0, "msg": "删除分类成功，该分类下的茶品已一并移除", "data": { "id": 9 } }
```

### GET /api/admin/user/list

| 项目 | 内容 |
| --- | --- |
| 接口路径 | `/api/admin/user/list` |
| HTTP 方法 | `GET` |
| 请求参数 | 管理员 Token；`page`、`size`、`kw`（匹配用户名/邮箱/角色） |
| 请求示例 | `GET http://localhost:525/api/admin/user/list?page=1&size=5&kw=demo` |
| 修改时间 | 2026-12-03 17:00 |

```json
{
  "code": 0,
  "msg": "获取用户列表成功",
  "data": {
    "page": 1,
    "size": 5,
    "total": 8,
    "totalPages": 2,
    "list": [
      { "id": 2, "username": "demo", "email": "demo@zhengtea.com", "role": "user", "createdTime": "2026-11-05T02:20:00.000Z" }
    ]
  }
}
```

### POST /api/admin/user

| 项目 | 内容 |
| --- | --- |
| 接口路径 | `/api/admin/user` |
| HTTP 方法 | `POST` |
| 请求参数 | `username`、`email`、`password`（≥6 位）、`role`（`admin` / `user`，默认 `user`） |
| 请求示例 | `{ "username": "tempuser", "email": "tempuser@zhengtea.com", "password": "123456", "role": "user" }` |
| 修改时间 | 2026-12-03 17:00 |

```json
{ "code": 0, "msg": "新增用户成功", "data": { "id": 10 } }
```

### PUT /api/admin/user/:id

| 项目 | 内容 |
| --- | --- |
| 接口路径 | `/api/admin/user/:id` |
| HTTP 方法 | `PUT` |
| 请求参数 | 路径 `id`；`username`、`email`、`password`（留空则不改）、`role` 均可选 |
| 请求示例 | `PUT /api/admin/user/10`，body `{ "email": "tempuser2@zhengtea.com" }` |
| 修改时间 | 2026-12-03 17:00 |

```json
{ "code": 0, "msg": "修改用户成功", "data": { "id": 10 } }
```

### DELETE /api/admin/user/:id

| 项目 | 内容 |
| --- | --- |
| 接口路径 | `/api/admin/user/:id` |
| HTTP 方法 | `DELETE` |
| 请求参数 | 路径 `id` |
| 请求示例 | `DELETE /api/admin/user/10` |
| 修改时间 | 2026-12-03 17:00 |

```json
{ "code": 0, "msg": "删除用户成功", "data": { "id": 10 } }
```

删除自己：`{ "code": 1, "msg": "不能删除当前登录的账号", "data": null }`
删除其他管理员：`{ "code": 1, "msg": "不能删除管理员账号", "data": null }`

---


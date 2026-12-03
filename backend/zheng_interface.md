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

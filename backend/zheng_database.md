# 数据库脚本记录

> 每次建表、改表或插入数据后，按执行顺序追加对应 SQL 语句（含测试数据的 INSERT）。
> 仅凭本文件即可在新机器上完整重建数据库。

---

## 2026-12-03 15:35 创建数据库

```sql
-- 创建项目数据库（utf8mb4 支持中文）
CREATE DATABASE IF NOT EXISTS zheng_tea
  DEFAULT CHARACTER SET utf8mb4
  COLLATE utf8mb4_general_ci;
```

---

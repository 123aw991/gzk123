<!-- 姓名：高梓括 | 学号：24001011019 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash -->

# 数据库 SQL 记录（按执行顺序追加写入）

## 2026-12-03

本阶段项目初始化仅包含数据库连接测试接口，尚未建立业务数据表。

### 1. 创建项目数据库
```sql
CREATE DATABASE IF NOT EXISTS `gzk`
  DEFAULT CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;
```

执行结果：数据库 gzk 创建成功（MySQL 8.0.30）。

后续建表、改表或插入测试数据时，将按执行顺序在此追加完整 SQL。

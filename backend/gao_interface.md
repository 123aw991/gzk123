<!-- 姓名：高梓括 | 学号：24001011019 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash -->

# 接口记录（追加写入）

## 2026-12-03

### 数据库连接测试
- 接口路径：/api/database/test
- HTTP 方法：POST
- 请求参数（JSON，示例）：
```json
{
  "gaoUser": "root",
  "gaoPassword": "root",
  "gaoHost": "127.0.0.1",
  "gaoPort": 3306,
  "gaoDatabase": "gzk"
}
```
  - gaoUser：数据库用户名，必填
  - gaoPassword：数据库密码，必填
  - gaoHost：数据库主机，默认 127.0.0.1
  - gaoPort：数据库端口，默认 3306
  - gaoDatabase：数据库名，可选，留空则只测试服务器连接

- 响应格式（成功示例）：
```json
{
  "code": 0,
  "msg": "数据库连接成功",
  "data": {
    "gaoVersion": "8.0.36",
    "gaoUser": "root@localhost",
    "gaoDatabase": null,
    "gaoHost": "127.0.0.1:3306",
    "gaoCost": 12
  }
}
```
- 响应格式（失败示例）：
```json
{
  "code": 1,
  "msg": "数据库连接失败：Access denied for user 'root'@'localhost' (using password: YES)（错误码：ER_ACCESS_DENIED_ERROR）",
  "data": {
    "gaoHost": "127.0.0.1:3306",
    "gaoCost": 8
  }
}
```

- 修改时间：2026-12-03

### 服务健康检查
- 接口路径：/api/health
- HTTP 方法：GET
- 请求参数：无
- 响应格式（示例）：
```json
{
  "code": 0,
  "msg": "服务运行正常",
  "data": {
    "gaoTime": "2026-12-03T02:00:00.000Z"
  }
}
```
- 修改时间：2026-12-03

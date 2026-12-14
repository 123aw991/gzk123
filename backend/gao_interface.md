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

### 数据库连接测试（新增“使用项目配置”模式）
- 接口路径：/api/database/test
- HTTP 方法：POST
- 请求参数（JSON，示例）：
```json
{
  "gaoUseProject": true
}
```
  - gaoUseProject：为 true 时忽略前端传入的账号信息，改用 backend/.env 中的 DB_USER、DB_PASSWORD、DB_HOST、DB_NAME 连接，密码不经过前端
  - 省略该参数时，沿用上文 gaoUser / gaoPassword / gaoHost / gaoPort / gaoDatabase 的传参方式

- 响应格式（成功示例）：
```json
{
  "code": 0,
  "msg": "数据库连接成功",
  "data": {
    "gaoVersion": "8.0.30",
    "gaoUser": "gzk@localhost",
    "gaoDatabase": "gzk",
    "gaoHost": "127.0.0.1:3306",
    "gaoCost": 4
  }
}
```
- 响应格式（.env 缺失示例）：
```json
{
  "code": 1,
  "msg": "项目数据库配置缺失，请检查 backend/.env",
  "data": null
}
```

- 修改时间：2026-12-03

### 读取项目数据库配置
- 接口路径：/api/database/config
- HTTP 方法：GET
- 请求参数：无
- 响应格式（成功示例，不返回密码）：
```json
{
  "code": 0,
  "msg": "项目数据库配置读取成功",
  "data": {
    "gaoUser": "gzk",
    "gaoHost": "127.0.0.1",
    "gaoPort": 3306,
    "gaoDatabase": "gzk"
  }
}
```
- 响应格式（.env 缺失示例）：
```json
{
  "code": 1,
  "msg": "项目数据库配置缺失，请检查 backend/.env",
  "data": null
}
```
- 修改时间：2026-12-03

### 数据库连接测试（传参方式调整）
- 接口路径：/api/database/test
- HTTP 方法：POST
- 说明：gaoUser、gaoHost 为空时回退到 backend/.env 的 DB_USER、DB_HOST；gaoPassword 为空时回退到 DB_PASSWORD；gaoDatabase 为空表示只测试服务器连接，不回退
- 请求参数（JSON，示例：前端预填项目配置、密码留空）：
```json
{
  "gaoUser": "gzk",
  "gaoPassword": "",
  "gaoHost": "127.0.0.1",
  "gaoPort": 3306,
  "gaoDatabase": "gzk"
}
```
- 响应格式与上文一致（code=0 成功，code=1 失败）
- 修改时间：2026-12-03

### 读取项目数据库配置（改为返回完整配置）
- 接口路径：/api/database/config
- HTTP 方法：GET
- 请求参数：无
- 响应格式（成功示例）：
```json
{
  "code": 0,
  "msg": "项目数据库配置读取成功",
  "data": {
    "gaoUser": "gzk",
    "gaoPassword": "********",
    "gaoHost": "127.0.0.1",
    "gaoPort": 3306,
    "gaoDatabase": "gzk"
  }
}
```
- 说明：页面加载后把完整配置填入表单，密码来自同源接口、同一份 backend/.env，不在前端代码中硬编码
- 修改时间：2026-12-03

### 数据库连接测试（改为严格按表单凭据连接）
- 接口路径：/api/database/test
- HTTP 方法：POST
- 请求参数（JSON，示例）：
```json
{
  "gaoUser": "gzk",
  "gaoPassword": "********",
  "gaoHost": "127.0.0.1",
  "gaoPort": 3306,
  "gaoDatabase": "gzk"
}
```
- 说明：全部使用表单提交的凭据真实连接，不再回退 backend/.env；gaoUseProject 模式已移除；用户名或密码为空直接返回失败
- 响应格式（成功示例）：
```json
{
  "code": 0,
  "msg": "数据库连接成功",
  "data": {
    "gaoVersion": "8.0.30",
    "gaoUser": "gzk@localhost",
    "gaoDatabase": "gzk",
    "gaoHost": "127.0.0.1:3306",
    "gaoCost": 5
  }
}
```
- 响应格式（密码错误示例）：
```json
{
  "code": 1,
  "msg": "数据库连接失败：Access denied for user 'gzk'@'localhost' (using password: YES)（错误码：ER_ACCESS_DENIED_ERROR）",
  "data": {
    "gaoHost": "127.0.0.1:3306",
    "gaoCost": 6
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

---

## 2026-12-03（音乐平台业务接口）

除登录、注册、验证码外，需要登录的接口统一在请求头携带：
`Authorization: Bearer <token>`；未登录或 token 过期返回 `{"code": 401, "msg": "未登录或登录已过期", "data": null}`。

### 1. 歌曲列表
- 接口路径：/api/song/list
- HTTP 方法：GET
- 请求参数（Query，示例）：`/api/song/list?page=1&size=10&genre=流行`
  - page：页码，默认 1
  - size：每页条数，默认 10，最大 50
  - genre：流派筛选，`全部` 或省略表示不筛选
- 响应格式（示例）：
```json
{
  "code": 0,
  "msg": "歌曲列表获取成功",
  "data": {
    "total": 42,
    "page": 1,
    "size": 10,
    "list": [
      {
        "id": 1,
        "title": "晚风告白",
        "artist": "林晚星",
        "cover": "images/gao_cover_pop.svg",
        "genre": "流行",
        "mood_tags": "治愈,轻快",
        "scene_tags": "通勤,回忆",
        "language": "华语",
        "year": 2021,
        "popularity": 9820,
        "playlist_id": 4,
        "likeCount": 4
      }
    ]
  }
}
```
- 修改时间：2026-12-03

### 2. 歌曲详情
- 接口路径：/api/song/detail
- HTTP 方法：GET（可选登录：带 token 时返回 isLiked）
- 请求参数（Query，示例）：`/api/song/detail?id=1`
- 响应格式（示例，节选）：
```json
{
  "code": 0,
  "msg": "歌曲详情获取成功",
  "data": {
    "id": 1,
    "title": "晚风告白",
    "artist": "林晚星",
    "genre": "流行",
    "mood_tags": "治愈,轻快",
    "scene_tags": "通勤,回忆",
    "language": "华语",
    "year": 2021,
    "popularity": 9820,
    "lyric": "把疲惫折成纸船\n让它顺着急流漂远\n……",
    "playlist_id": 4,
    "playlistName": "华语流行精选",
    "likeCount": 4,
    "isLiked": false,
    "related": [
      { "id": 3, "title": "夏日信号", "artist": "苏见月", "cover": "images/gao_cover_pop.svg" }
    ]
  }
}
```
- 缺少 id：`{"code": 400, "msg": "缺少歌曲 id", "data": null}`
- 歌曲不存在：`{"code": 404, "msg": "歌曲不存在", "data": null}`
- 修改时间：2026-12-03

### 3. 歌曲搜索
- 接口路径：/api/song/search
- HTTP 方法：GET
- 请求参数（Query，示例）：`/api/song/search?kw=深夜&page=1&size=10`
  - kw：关键词，匹配歌名、歌手、流派、情绪标签、场景标签，必填
- 响应格式：与歌曲列表一致（data.total / page / size / list）
- 关键词为空：`{"code": 400, "msg": "搜索关键词不能为空", "data": null}`
- 修改时间：2026-12-03

### 4. 歌单列表
- 接口路径：/api/playlist/list
- HTTP 方法：GET
- 请求参数（Query，示例）：`/api/playlist/list?category=深夜`
  - category：分类筛选，可选
- 响应格式（示例）：
```json
{
  "code": 0,
  "msg": "歌单列表获取成功",
  "data": {
    "total": 10,
    "list": [
      {
        "id": 1,
        "name": "深夜写代码",
        "cover": "images/gao_cover_night.svg",
        "description": "凌晨两点的屏幕光，陪你把代码一行行写完。",
        "category": "深夜",
        "play_count": 128000,
        "songCount": 5
      }
    ]
  }
}
```
- 修改时间：2026-12-03

### 5. 歌单详情
- 接口路径：/api/playlist/detail
- HTTP 方法：GET
- 请求参数（Query，示例）：`/api/playlist/detail?id=1`
- 响应格式（示例，节选）：
```json
{
  "code": 0,
  "msg": "歌单详情获取成功",
  "data": {
    "id": 1,
    "name": "深夜写代码",
    "category": "深夜",
    "play_count": 128000,
    "songCount": 5,
    "songs": [
      { "id": 2, "title": "城市霓虹", "artist": "陈以南", "cover": "images/gao_cover_pop.svg", "genre": "流行", "popularity": 8730 }
    ]
  }
}
```
- 修改时间：2026-12-03

### 6. 图形验证码
- 接口路径：/api/user/captcha
- HTTP 方法：GET
- 请求参数：无
- 响应格式（示例，svg 为字符串，前端直接插入容器）：
```json
{
  "code": 0,
  "msg": "验证码获取成功",
  "data": {
    "captchaId": "69ccbc65f3322303",
    "svg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"120\" height=\"44\">...</svg>"
  }
}
```
- 说明：验证码保存在服务端内存 Map，2 分钟过期，登录校验通过后立即失效
- 修改时间：2026-12-03

### 7. 用户注册
- 接口路径：/api/user/register
- HTTP 方法：POST
- 请求参数（JSON，示例）：
```json
{
  "username": "gaotest",
  "nickname": "小高",
  "password": "abc123",
  "confirmPassword": "abc123"
}
```
  - username：4~16 位字母、数字或下划线
  - password：6~20 位且同时包含字母与数字
  - confirmPassword：必须与 password 一致
- 响应格式（成功示例）：
```json
{
  "code": 0,
  "msg": "注册成功，请登录",
  "data": {
    "user": { "id": 16, "username": "gaotest", "nickname": "小高", "role": "user" }
  }
}
```
- 响应格式（失败示例）：
```json
{ "code": 400, "msg": "该用户名已被注册", "data": null }
```
- 修改时间：2026-12-03

### 8. 用户登录
- 接口路径：/api/user/login
- HTTP 方法：POST
- 请求参数（JSON，示例）：
```json
{
  "username": "admin",
  "password": "admin123",
  "captchaId": "69ccbc65f3322303",
  "captchaCode": "L2EE"
}
```
- 响应格式（成功示例）：
```json
{
  "code": 0,
  "msg": "登录成功",
  "data": {
    "token": "eyJ1aWQiOjEsInJvbGUiOiJhZG1pbiJ9.8f1c...",
    "user": {
      "id": 1,
      "username": "admin",
      "nickname": "平台管理员",
      "avatar": "images/gao_avatar_admin.svg",
      "role": "admin",
      "created_at": "2026-12-03 16:37:57"
    }
  }
}
```
- 验证码错误：`{"code": 400, "msg": "图形验证码错误或已过期", "data": null}`
- 密码错误：`{"code": 400, "msg": "用户名或密码错误", "data": null}`
- 修改时间：2026-12-03

### 9. 个人信息
- 接口路径：/api/user/profile
- HTTP 方法：GET（需要登录）
- 请求参数：无（请求头携带 token）
- 响应格式（示例）：
```json
{
  "code": 0,
  "msg": "个人信息获取成功",
  "data": {
    "id": 2,
    "username": "gzk",
    "nickname": "高梓括",
    "avatar": "images/gao_avatar.svg",
    "role": "user",
    "created_at": "2026-12-03 16:37:57",
    "likeCount": 8
  }
}
```
- 修改时间：2026-12-03

### 10. 收藏歌曲
- 接口路径：/api/like
- HTTP 方法：POST（需要登录）
- 请求参数（JSON，示例）：
```json
{ "songId": 1 }
```
- 响应格式（示例）：
```json
{ "code": 0, "msg": "已加入我的收藏", "data": { "liked": true, "likeCount": 5 } }
```
- 修改时间：2026-12-03

### 11. 取消收藏
- 接口路径：/api/like/:songId
- HTTP 方法：DELETE（需要登录）
- 请求参数（路径参数，示例）：`/api/like/1`
- 响应格式（示例）：
```json
{ "code": 0, "msg": "已取消收藏", "data": { "liked": false, "likeCount": 4 } }
```
- 修改时间：2026-12-03

### 12. 我的收藏
- 接口路径：/api/like/mine
- HTTP 方法：GET（需要登录）
- 请求参数：无
- 响应格式（示例，节选）：
```json
{
  "code": 0,
  "msg": "我的收藏获取成功",
  "data": {
    "total": 8,
    "list": [
      { "id": 1, "title": "晚风告白", "artist": "林晚星", "genre": "流行", "likeTime": "2026-12-03 16:40:00" }
    ]
  }
}
```
- 修改时间：2026-12-03

### 13. 相似品味推荐（Jaccard）
- 接口路径：/api/recommend/similar
- HTTP 方法：GET（需要登录）
- 请求参数：无
- 计算说明：J(A,B)=|A∩B|/|A∪B|，取相似度 Top3 用户，对候选歌曲按相似度加权求和，取前 8 首
- 响应格式（示例，节选）：
```json
{
  "code": 0,
  "msg": "相似品味推荐成功",
  "data": {
    "list": [ { "id": 9, "title": "旧木吉他", "artist": "周野", "genre": "民谣" } ],
    "similarUsers": [ { "userId": 4, "nickname": "听歌的02", "similarity": 67 } ],
    "source": "jaccard",
    "tip": "和你收藏重合度 67% 的用户也在听"
  }
}
```
- 收藏为空时：`source` 为 `hot`，`list` 为热门歌曲，`similarUsers` 为空数组
- 修改时间：2026-12-03

### 14. AI 场景歌单生成（LLM）
- 接口路径：/api/llm/playlist
- HTTP 方法：POST
- 请求参数（JSON，示例）：
```json
{ "description": "适合深夜写代码的低保真电子" }
```
  - description：4~100 字
- 响应格式（示例，节选）：
```json
{
  "code": 0,
  "msg": "AI 解析成功",
  "data": {
    "description": "适合深夜写代码的低保真电子",
    "tags": {
      "genres": ["电子"],
      "moods": ["舒缓", "孤独"],
      "scenes": ["深夜", "学习"],
      "languages": [],
      "year_range": { "min": 1990, "max": 2030 }
    },
    "source": "llm",
    "llmError": "",
    "empty": false,
    "total": 12,
    "list": [ { "id": 22, "title": "深空回响", "artist": "NEBULA", "matchScore": 8 } ]
  }
}
```
- 未配置 LLM_API_KEY 或调用失败：`source` 为 `fallback`，msg 提示"已使用本地规则解析"，`llmError` 返回失败原因
- 修改时间：2026-12-03

### 15. 后台统计概览
- 接口路径：/api/admin/stat/overview
- HTTP 方法：GET（需要管理员 token）
- 请求参数：无
- 响应格式（示例，节选）：
```json
{
  "code": 0,
  "msg": "统计数据获取成功",
  "data": {
    "songTotal": 42,
    "playlistTotal": 10,
    "userTotal": 15,
    "likeTotal": 107,
    "categoryStat": [ { "name": "流行", "value": 8 } ],
    "languageStat": [ { "name": "华语", "value": 36 }, { "name": "英语", "value": 6 } ],
    "weekNew": [ { "date": "11-27", "count": 2 } ],
    "topSongs": [ { "name": "夏日信号", "value": 6 } ]
  }
}
```
- 修改时间：2026-12-03

### 16. 后台歌曲管理
- 接口路径与方法：
  - `GET /api/admin/song/list?page=1&size=8&kw=民谣` 列表 + 搜索 + 分页
  - `POST /api/admin/song` 新增
  - `PUT /api/admin/song/:id` 修改
  - `DELETE /api/admin/song/:id` 删除
- 请求参数（新增/修改 JSON，示例）：
```json
{
  "title": "晚风告白",
  "artist": "林晚星",
  "cover": "images/gao_cover_pop.svg",
  "genre": "流行",
  "mood_tags": "治愈,轻快",
  "scene_tags": "通勤,回忆",
  "language": "华语",
  "year": 2021,
  "popularity": 9820,
  "lyric": "把疲惫折成纸船",
  "playlist_id": 4
}
```
- 响应格式（列表示例）：
```json
{ "code": 0, "msg": "歌曲列表获取成功", "data": { "total": 42, "page": 1, "size": 8, "list": [ { "id": 1, "title": "晚风告白" } ] } }
```
- 响应格式（新增/修改/删除示例）：
```json
{ "code": 0, "msg": "歌曲新增成功", "data": { "id": 43 } }
```
- 修改时间：2026-12-03

### 17. 后台歌单管理
- 接口路径与方法：
  - `GET /api/admin/playlist/list?page=1&size=8&kw=深夜`
  - `POST /api/admin/playlist`
  - `PUT /api/admin/playlist/:id`
  - `DELETE /api/admin/playlist/:id`
- 请求参数（JSON，示例）：
```json
{ "name": "深夜写代码", "cover": "images/gao_cover_night.svg", "description": "凌晨两点的屏幕光", "category": "深夜", "play_count": 128000 }
```
- 响应格式同歌曲管理（data.list 中含 songCount）
- 修改时间：2026-12-03

### 18. 后台用户管理
- 接口路径与方法：
  - `GET /api/admin/user/list?page=1&size=8&kw=gzk`
  - `POST /api/admin/user`
  - `PUT /api/admin/user/:id`
  - `DELETE /api/admin/user/:id`
- 请求参数（新增 JSON，示例）：
```json
{ "username": "gaotest", "nickname": "小高", "password": "abc123", "role": "user" }
```
- 请求参数（修改 JSON，示例，password 留空表示不修改）：
```json
{ "nickname": "小高改", "role": "admin", "password": "" }
```
- 响应格式（列表示例，节选）：
```json
{
  "code": 0,
  "msg": "用户列表获取成功",
  "data": {
    "total": 15,
    "page": 1,
    "size": 8,
    "list": [ { "id": 2, "username": "gzk", "nickname": "高梓括", "role": "user", "likeCount": 8, "created_at": "2026-12-03 16:37:57" } ]
  }
}
```
- 未登录或非管理员：`{"code": 401, "msg": "未登录或登录已过期", "data": null}` / `{"code": 403, "msg": "无管理员权限", "data": null}`
- 修改时间：2026-12-03

## 2026-12-14（扩展功能：歌曲评论 / 播放历史）

### 19. 歌曲评论
- 接口路径与方法：
  - `GET /api/comment/list?songId=1&page=1&size=10`（无需登录）
  - `POST /api/comment`（需登录）
  - `DELETE /api/comment/:id`（需登录）
- 请求参数（GET，示例）：query `songId=1&page=1&size=5`；`page` 从 1 开始，`size` 默认 10、上限 50
- 请求参数（POST，JSON 示例，content 会去掉首尾空格，长度 1~300）：
```json
{ "songId": 1, "content": "副歌一响，整条通勤路都变成了电影里的长镜头。" }
```
- 请求参数（DELETE，示例）：路径参数 `id=16`，请求头 `Authorization: Bearer <token>`
- 响应格式（GET 列表示例，按 created_at 倒序）：
```json
{
  "code": 0,
  "msg": "评论列表获取成功",
  "data": {
    "total": 7,
    "page": 1,
    "size": 5,
    "hasMore": true,
    "list": [
      { "id": 1, "songId": 1, "userId": 3, "content": "副歌一响，整条通勤路都变成了电影里的长镜头。", "createdAt": "2026-12-14 15:22:28", "nickname": "听歌的01", "avatar": "images/gao_avatar.svg" }
    ]
  }
}
```
- 响应格式（POST 成功示例，返回新评论）：
```json
{ "code": 0, "msg": "评论发表成功", "data": { "id": 16, "songId": 1, "userId": 2, "content": "前端联调测试：这条评论来自 POST /api/comment", "createdAt": "2026-12-14 15:32:25", "nickname": "高梓括", "avatar": "images/gao_avatar.svg" } }
```
- 响应格式（DELETE 成功示例）：`{"code": 0, "msg": "评论已删除", "data": {"id": 16}}`
- 失败分支（均为 HTTP 200 + 业务 code）：
  - 未登录：`{"code": 401, "msg": "未登录或登录已过期", "data": null}`
  - 内容为空 / 超过 300 字 / 缺少 songId：`{"code": 400, "msg": "评论内容不能为空", "data": null}`
  - 歌曲不存在：`{"code": 404, "msg": "歌曲不存在", "data": null}`
  - 删除他人评论（非管理员）：`{"code": 403, "msg": "只能删除自己的评论", "data": null}`
  - 评论不存在：`{"code": 404, "msg": "评论不存在", "data": null}`
- 实测结果（用户 2 令牌）：列表 total=7 正常；发表返回 id=16；未登录 401；空内容 400；songId=999 返回 404；用户 2 删 id=1（作者 3）返回 403；管理员令牌可删他人评论；删除不存在 id 返回 404。
- 修改时间：2026-12-14

### 20. 播放历史
- 接口路径与方法：
  - `POST /api/history`（需登录）
  - `GET /api/history/mine`（需登录）
- 请求参数（POST，JSON 示例）：`{ "songId": 7 }`；写入用 `INSERT ... ON DUPLICATE KEY UPDATE played_at = NOW()`，同一用户同一首歌只保留一行
- 响应格式（POST 成功示例）：`{"code": 0, "msg": "播放记录已保存", "data": {"songId": 7}}`
- 响应格式（GET 示例，最近 20 条，按 played_at 倒序）：
```json
{
  "code": 0,
  "msg": "最近播放获取成功",
  "data": {
    "total": 9,
    "list": [
      { "songId": 7, "title": "夜色温柔", "artist": "苏见月", "cover": "images/gao_cover_pop.webp", "genre": "流行", "playedAt": "2026-12-14 15:32:26" }
    ]
  }
}
```
- 失败分支：未登录 401；缺少 songId 400；歌曲不存在 404
- 实测结果（用户 2 令牌）：POST songId=7 返回 code=0 且该歌被顶到列表首位（total 由 8 变 9）；未登录 POST/GET 均返回 401。
- 修改时间：2026-12-14

### 21. 路由修正（影响面说明）
`backend/routes/gao_admin.route.js` 的管理员校验由 `gaoRouter.use(gaoAdminAuth)` 改为 `gaoRouter.use('/admin', gaoAdminAuth)`。原写法在挂载到 `/api` 后会拦截所有未被前面路由匹配的 `/api/*` 请求，导致新增的 `/api/comment/list`、`/api/history/mine` 等被误判为 401；修正后 `/api/admin/*` 的鉴权行为保持不变，其余接口按自身中间件鉴权。
- 修改时间：2026-12-14

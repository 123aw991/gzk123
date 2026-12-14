<!-- 姓名：高梓括 | 学号：24001011019 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash -->

# 网易云音乐平台（移动端）· gzk

- 姓名：高梓括　学号：24001011019　日期：2026-12-07
- 课程：《高级网页设计I》三级项目
- 端：PC 桌面端为主（≥1000px 采用 1180px 居中栅格），并保留移动端样式（≤999px 仍为 420px 移动布局）
- 后端路径：A（Node.js + Express + MySQL 真实数据库）
- 仓库地址：https://github.com/123aw991/gzk123

## 一、项目概况

以网易云音乐为参考对象，独立实现一个音乐平台（PC 版式为主，保留移动端响应式）：围绕"发现音乐 → 查看详情 → 收藏互动 → 个性化推荐"的完整路径，包含 11 个前台页面、5 个后台管理页面、6 张业务表、23 个 RESTful 接口，以及五项自有扩展能力：

1. AI 场景歌单生成：自然语言描述 → 大模型解析成流派/情绪/场景/语言标签 → 与本地歌曲标签匹配排序；
2. 相似品味推荐：基于收藏集合的 Jaccard 相似度协同过滤，输出"和你收藏重合度 x% 的用户也在听"的可解释推荐；
3. 歌曲评论：评论列表分页、发表与删除（作者或管理员可删），详情页实时互动；
4. 播放历史：播放即记录（同一首歌 30 秒去重），个人中心「最近播放」展示最近 20 首；
5. 深色主题与操作增强：一键深浅色切换（localStorage 记忆）、空格/←/→/`/` 键盘快捷键、歌词逐行高亮跟随播放进度。

## 二、技术架构

| 层次 | 技术选型 |
| --- | --- |
| 表现层 | HTML5 + CSS3 + 原生 JavaScript（ES6+），无 Vue/React/jQuery/Bootstrap，无任何 CDN |
| 样式 | 全站唯一外部样式 `frontend/css/gaozikuo.css`（含后台样式） |
| 数据层 | Node.js + Express（RESTful + MVC），MySQL 8 存储业务数据 |
| 图表 | 本地 `frontend/js/vendor/echarts.min.js` |
| 图标 | iconfont 字体图标（本地 webfont `frontend/fonts/gao_iconfont.woff2`，通过 `gao_iconfont_*` 类名引用） |
| 鉴权 | HMAC-SHA256 token，前端 localStorage 保持登录态，请求头 Bearer |
| 安全 | 密码 scrypt 加盐哈希存储 + 图形验证码（两项均实现） |
| AI | SiliconFlow（deepseek-ai/DeepSeek-V4-Flash），密钥仅在 `backend/.env` |

## 三、目录结构

```
├─ AGENTS.md                     # 项目规则（命名 / 目录 / 代码风格）
├─ readme.md                     # 项目说明
├─ gaozikuo_prompt.md            # 提示词记录（追加写入）
├─ run.bat                       # 一键启动
├─ frontend/                     # 前台（9 页 + 数据库测试页）
│  ├─ index.html                 # 首页（PC 版）：左侧栏 + 顶栏搜索 + 每日推荐 / 推荐歌单 / 精选活动 / 榜单精选 / 最近常听 / 红心推荐 / 雷达歌单 / 黑胶 VIP / 说唱专区 / 每天听点
│  ├─ list.html                  # 分类列表 / 歌单详情（?genre= / ?playlist=）
│  ├─ detail.html                # 歌曲详情（?id=，歌词 + 相关推荐 + 收藏）
│  ├─ login.html                 # 登录（图形验证码）
│  ├─ register.html              # 注册（密码强度校验）
│  ├─ profile.html               # 个人中心（我的收藏 + 相似品味推荐）
│  ├─ search.html                # 搜索（历史记录 + 结果过滤）
│  ├─ ai-playlist.html           # AI 场景歌单生成
│  ├─ player.html                # 全屏播放页（模拟进度、上一首/下一首、收藏）
│  ├─ about.html                 # 关于 / 技术栈 / 图标展示
│  ├─ database.html              # 数据库连接测试
│  ├─ admin/                     # 后台 5 页
│  │  ├─ admin-login.html
│  │  ├─ dashboard.html          # ECharts 仪表盘
│  │  ├─ song.html               # 歌曲管理
│  │  ├─ playlist.html           # 歌单管理
│  │  └─ user.html               # 用户管理
│  ├─ css/gaozikuo.css
│  ├─ js/                        # gao_common.js + 各页面脚本 + vendor/echarts.min.js
│  ├─ fonts/                     # iconfont 字体文件（gao_iconfont.woff2）
│  └─ images/                    # 本地图片：真实封面（webp/jpg）、横幅、头像、logo
└─ backend/
   ├─ server.js                  # 入口：8019，全跨域，托管 frontend/
   ├─ config/gao_db.js           # MySQL 连接池
   ├─ utils/                     # 响应、密码、token、验证码工具
   ├─ middleware/gao_auth.js     # 登录 / 管理员 / 可选登录
   ├─ models/                    # 歌曲、歌单、用户、收藏
   ├─ controllers/               # 歌曲、歌单、用户、收藏、推荐、LLM、后台、数据库
   ├─ routes/                    # 对应路由
   ├─ sql/gao_init.sql           # 可重建数据库的完整脚本（含测试数据）
   ├─ .env                       # 数据库与 LLM 密钥（已加入 .gitignore）
   ├─ gao_interface.md           # 接口文档（追加写入）
   └─ gao_database.md            # 数据库文档（追加写入，含完整 SQL）
```

## 四、本地运行

1. 启动 MySQL（默认 127.0.0.1:3306），在 `backend/.env` 配置：
```
DB_USER=你的数据库用户名
DB_PASSWORD=你的数据库密码
DB_HOST=127.0.0.1
DB_NAME=gzk
TOKEN_SECRET=自定义签名密钥
LLM_API_KEY=你的 SiliconFlow API Key（可留空）
LLM_BASE_URL=https://api.siliconflow.cn/v1/chat/completions
LLM_MODEL=deepseek-ai/DeepSeek-V4-Flash
```
2. 重建数据库：`mysql -u 用户名 -p < backend/sql/gao_init.sql`
3. 安装依赖并启动：
```
cd backend
cnpm i            # 或 npm i
node server.js    # 或双击根目录 run.bat
```
4. 访问：
- 前台：http://localhost:8019/
- 后台：http://localhost:8019/admin/admin-login.html
- 数据库测试：http://localhost:8019/database.html

> 端口说明：AGENTS.md 规定端口为 019，浏览器禁止访问 1024 以下端口，因此实际监听 8019。

## 五、演示账号

| 角色 | 账号 | 密码 |
| --- | --- | --- |
| 管理员 | admin | admin123 |
| 普通用户 | gzk | 123456 |
| 模拟听众 | user01 ~ user13 | 123456 |

## 六、页面与接口对照

| 页面 | 主要接口 |
| --- | --- |
| index.html | `GET /api/playlist/list`、`GET /api/song/list` |
| list.html | `GET /api/song/list`、`GET /api/playlist/detail` |
| detail.html | `GET /api/song/detail`、`POST /api/like`、`DELETE /api/like/:id` |
| login.html | `GET /api/user/captcha`、`POST /api/user/login` |
| register.html | `POST /api/user/register` |
| profile.html | `GET /api/user/profile`、`GET /api/like/mine`、`GET /api/recommend/similar` |
| search.html | `GET /api/song/search` |
| ai-playlist.html | `POST /api/llm/playlist` |
| player.html | `GET /api/song/list`、`GET /api/song/detail`、`POST /api/like`、`DELETE /api/like/:id` |
| admin/dashboard.html | `GET /api/admin/stat/overview` |
| admin/{song,playlist,user}.html | `/api/admin/{实体}/list`、`POST`、`PUT`、`DELETE` |

接口详细请求与响应示例见 [backend/gao_interface.md](backend/gao_interface.md)。

## 七、JavaScript 效果与动画

| 编号 | 类型 | 效果 | 位置 |
| --- | --- | --- | --- |
| 1 | JS | 轮播图（自动播放 + 指示点切换 + 手势滑动/鼠标拖拽） | 首页 |
| 2 | JS | Tab 分类切换 | 列表页 |
| 3 | JS | 频道滚动跳转 + 页头滚动阴影、返回顶部 | 首页 / 全站 |
| 4 | JS | 本地存储（搜索历史、登录态、播放状态 sessionStorage） | 全站 |
| 5 | JS | 表单校验 | 登录 / 注册 / 后台 |
| 6 | JS | 搜索过滤（关键词 + 分类二次筛选） | 搜索页 |
| 7 | JS | 跨页面播放条联动（列表/详情/搜索页的播放按钮统一驱动） | 全站 |
| 8 | 动画 | canvas 波形动画（播放时律动） | 播放条 |
| 9 | 动画 | transition 卡片上浮与阴影 | 列表 / 歌单卡片 |
| 10 | 动画 | animation 唱片旋转、dots 拉伸、进度条推进、封面旋转 | 首页 / 播放页 |

## 八、数据库

4 张表：`gao_playlist`（歌单）、`gao_song`（歌曲）、`gao_user`（用户）、`gao_like`（收藏，唯一键 user_id + song_id）。
测试数据：歌单 10、歌曲 42、用户 15、收藏 107。完整建表与插入语句见 [backend/gao_database.md](backend/gao_database.md) 与 [backend/sql/gao_init.sql](backend/sql/gao_init.sql)。

## 九、图标方案（iconfont）

- 字体文件：`frontend/fonts/gao_iconfont.woff2`（本地托管，无 CDN）
- `@font-face` 与图标类名统一写在 `frontend/css/gaozikuo.css` 第 19 节
- 用法：`<i class="gao_iconfont gao_iconfont_home"></i>`，尺寸用 `gao_icon_lg` 调整
- 图标字形取自开源图标集 Font Awesome Free（Icons: CC BY 4.0，Fonts: SIL OFL 1.1），
  已重新映射为 `gao_iconfont_*` 前缀类名，满足项目命名规范
- 覆盖图标：首页、搜索、用户、音乐、播放、暂停、收藏、AI、返回、列表、图表、新增、编辑、删除、退出、时钟、箭头、关闭、数据库

## 十、成果物

- 提示词记录：[gaozikuo_prompt.md](gaozikuo_prompt.md)
- 接口文档：[backend/gao_interface.md](backend/gao_interface.md)
- 数据库文档：[backend/gao_database.md](backend/gao_database.md)
- 项目规则：[AGENTS.md](AGENTS.md)

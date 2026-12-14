<!-- 姓名：高梓括 | 学号：24001011019 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash -->

# 提示词记录

## 2026-12-03

提示词全文：

读取文件中的文档并生成

补充确认（AI 提问后的选择）：
- 生成范围：完整初始化项目（推荐）——AGENTS.md、git 初始化 + .gitignore、前后端目录骨架、带 canvas 动画的 index.html 首页、readme.md、运行 bat、database.html 数据库连接测试页
- 首页展示的项目名称：gzk

大模型名称：DeepSeek-V4.1-Flash

## 2026-12-03（第二次）

提示词全文：

（上传截图：database.html 使用默认 root/root 测试连接，返回“Access denied for user 'root'@'localhost'”，未附带文字说明）

处理方式：保留默认 root/root，新增“使用项目配置”按钮，由后端读取 backend/.env 中的项目数据库账号完成连接测试。

大模型名称：DeepSeek-V4.1-Flash

## 2026-12-03（第三次）

提示词全文：

（上传截图：database.html 表单区域，用户名 root、密码已填）帮我把这个位置直接都变成项目配置

处理方式：页面加载时调用 GET /api/database/config 自动填入项目数据库配置（用户名、主机、端口、数据库名），密码留空由后端从 backend/.env 读取；移除“使用项目配置”按钮，重置按钮改为“重置为项目配置”。

大模型名称：DeepSeek-V4.1-Flash

## 2026-12-03（第四次）

提示词全文：

我需要真正的连通

处理方式：改为严格按表单凭据连接——/api/database/config 返回完整配置（含密码）并在页面加载时填入表单，/api/database/test 不再回退 backend/.env，也不再保留 gaoUseProject 模式；输入错误密码即返回真实失败提示。

大模型名称：DeepSeek-V4.1-Flash

## 2026-12-03（第五次）

提示词全文：

第一个文件为项目指导书第二文件为我的框架，https://github.com/123aw991/gzk123 这个是我的 GitHub 网址，curl --request POST --url https://api.siliconflow.cn/v1/chat/completions -H "Content-Type: application/json" -H "Authorization: Bearer YOUR_API_KEY" -d '{"model":"deepseek-ai/DeepSeek-V4-Flash","messages":[{"role":"system","content":"You are a helpful assistant."},{"role":"user","content":"Hello, please introduce yourself."}]}' 这个是我的 API 现在交给你来帮我生成

产出与修改：按指导书 20 项评分标准与《网易云音乐平台（移动端）》框架文档，确定移动端方案（9 前台页 + 5 后台页）、路径 A（Express + MySQL）、4 张业务表、20+ 接口、LLM 场景歌单与 Jaccard 协同过滤；LLM 密钥改为后端 .env 注入，未配置时本地关键词兜底。

大模型名称：DeepSeek-V4.1-Flash

## 2026-12-03（第六次）

提示词全文：

先建库建表并插入真实业务测试数据，表名与字段都要 gao_ 前缀，测试数据要能支撑推荐算法与 LLM 匹配

产出与修改：生成 backend/sql/gao_init.sql，建立 gao_playlist、gao_song、gao_user、gao_like 四表，插入歌单 10、歌曲 42、用户 15、收藏 107 条；密码使用 scrypt 加盐哈希（salt:hash），收藏按流派分簇以保证 Jaccard 有区分度；歌曲按场景标签划分归属，避免空歌单。

大模型名称：DeepSeek-V4.1-Flash

## 2026-12-03（第七次）

提示词全文：

按 RESTful + MVC 写后端接口：歌曲列表/详情/搜索、歌单、登录注册验证码、收藏、推荐、LLM、后台统计与三实体 CRUD

产出与修改：新增 config/utils/middleware/models/controllers/routes 分层共 17 个文件；统一响应 {code,msg,data}；HMAC-SHA256 token（Bearer）；图形验证码服务端内存 2 分钟过期并返回 SVG；管理接口统一 gaoAdminAuth 拦截，未登录返回 code=401。

大模型名称：DeepSeek-V4.1-Flash

## 2026-12-03（第八次）

提示词全文：

写前台首页、列表页、详情页，移动端风格参考网易云，列表和详情必须由接口数据驱动，详情按 URL 参数 id 加载

产出与修改：index.html 采用 4 张轮播（自动播放 + 指示点）+ 横向歌单卡片 + 每日推荐 + canvas 波形动画；list.html 做 Tab 分类与分页，并兼容 ?playlist= 歌单详情模式；detail.html 用 URLSearchParams 取 id，展示封面大图、标签、歌词与相关推荐。

大模型名称：DeepSeek-V4.1-Flash

## 2026-12-03（第九次）

提示词全文：

登录注册页要表单校验、图形验证码、登录态保持，密码加密存储也要体现出来，普通用户和管理员都要能登录

产出与修改：login.html 增加 SVG 图形验证码（点击刷新）与正则校验；register.html 校验用户名 4~16 位、密码字母+数字、两次一致；token 与用户信息写 localStorage，刷新保持登录；管理员角色登录后跳转后台仪表盘。

大模型名称：DeepSeek-V4.1-Flash

## 2026-12-03（第十次）

提示词全文：

个人中心要有我的收藏和相似品味推荐，推荐算法要能解释相似度，用 Jaccard

产出与修改：profile.html 渲染用户信息卡、收藏统计、收藏列表；服务端 /api/recommend/similar 按 |A∩B|/|A∪B| 计算相似度，取 Top3 相似用户做加权投票，返回 Top8 歌曲与"重合 x%"的可解释文案；收藏为空时回退热门歌曲。

大模型名称：DeepSeek-V4.1-Flash

## 2026-12-03（第十一次）

提示词全文：

AI 歌单生成页要能真的工作，调用 SiliconFlow 的大模型解析自然语言，没密钥也不能白屏，要有兜底

产出与修改：ai-playlist.html 实现示例词、loading 态、标签展示、结果淡入动画；后端 /api/llm/playlist 使用 system prompt 强约束 JSON 输出，解析失败或未配置 key 时用本地关键词规则兜底，返回 source=llm/fallback；密钥只放在 backend/.env。

大模型名称：DeepSeek-V4.1-Flash

## 2026-12-03（第十二次）

提示词全文：

后台要仪表盘加歌曲、歌单、用户三个实体的增删改查、搜索、分页，图表必须来自接口真实数据

产出与修改：后台 5 页（admin-login、dashboard、song、playlist、user），侧边栏统一鉴权拦截；dashboard 用本地 echarts.min.js 绘制流派柱状图、近 7 天注册折线图、收藏 Top6 横向柱状图、语言饼图；三实体页面均含搜索框、分页组件与弹窗表单。

大模型名称：DeepSeek-V4.1-Flash

## 2026-12-03（第十三次）

提示词全文：

图片、图标、字体和 echarts 全部放本地，不许 CDN，样式统一到一个 css 文件，类名都要 gao_ 前缀

产出与修改：生成 10 张 SVG 封面、4 张轮播横幅、头像与 logo，图标做成 SVG 雪碧图（页面通过 use 引用，替代 iconfont）；安装 echarts 并复制 dist 到 frontend/js/vendor；全站唯一外部样式 frontend/css/gaozikuo.css。

大模型名称：DeepSeek-V4.1-Flash

## 2026-12-03（第十四次）

提示词全文：

帮我做完整自测：接口、页面、未登录拦截、图表数据来源，再把接口文档、数据库文档、readme 补齐

产出与修改：用 curl 验证全部接口（含 CRUD 与 401 拦截），用浏览器逐页验证首页、详情、AI 歌单、搜索、登录收藏、后台仪表盘；补齐 gao_interface.md、gao_database.md、readme.md 与提示词记录；按功能分阶段执行 git 提交。

大模型名称：DeepSeek-V4.1-Flash

## 2026-12-03（第十五次）

提示词全文：

我现在已经填写完 APIKey 密钥了

产出与修改：确认 backend/.env 的 LLM_API_KEY 已配置并重启服务；实测该模型带 reasoning 过程，首包超过 15 秒导致超时兜底，遂把 LLM 请求超时放宽到 45 秒并限制 max_tokens=900；重新请求 /api/llm/playlist 返回 source=llm，标签由大模型解析（电子/舒缓/深夜），前端标签区显示"大模型解析"。

大模型名称：DeepSeek-V4.1-Flash

## 2026-12-07（第十六次）

提示词全文：

我希望文件中的图标是从 iconfont中获取的

产出与修改：把原 SVG 雪碧图方案整体替换为本地 iconfont 字体图标：引入字体文件 frontend/fonts/gao_iconfont.woff2，在 gaozikuo.css 第 19 节写 @font-face 与 19 个 gao_iconfont_* 类名；全站 67 处图标标记由 svg+use 改为 <i class="gao_iconfont …">，公共函数 gaoIcon() 同步改造；删除 images/gao_icons.svg 与雪碧图注入逻辑；更新 about.html 图标说明与 readme 图标章节。浏览器验证：字体 status=loaded，首页 27 个、关于页 15 个图标可见，无 Console 报错。

大模型名称：DeepSeek-V4.1-Flash

## 2026-12-07（第十七次）

提示词全文：

我希望首页可以这么做（附 4 张网易云音乐首页截图：顶部频道 Tab、大轮播、2×4 快捷宫格、甄选歌单、时刻有音乐、新歌新碟、排行榜、探索更多、底部悬浮播放条与 Tab 栏）

产出与修改：按参考截图重构首页。index.html 改为：汉堡按钮 + 横滑频道（推荐/音乐/歌单/AI/关于）+ 搜索图标；大轮播卡（模糊封面背景、歌手推荐语、大标题、情绪副标题、右侧专辑封面、指示点、热歌推荐角标）；2×4 快捷宫格；甄选歌单横滑（播放量角标 + 圆形播放按钮 + 两行标题）；时刻有音乐横滑；新歌新碟列表（热度徽标 + 右侧播放按钮）；排行榜 3 张渐变卡（流行/民谣/说唱）；探索更多 8 行；悬浮播放条（圆形旋转封面 + 标题歌手 + 播放/暂停 + 列表，内含 canvas 波形）；底部 Tab 用头像表示“我的”；新增侧滑抽屉菜单。gao_index.js 重写（轮播、宫格、播放条、抽屉、频道滚动、canvas），gaozikuo.css 新增第 21 节首页样式并清理旧轮播/波形/AI 入口失效样式。浏览器验证：7 个区块齐全、轮播 4 点可切换、播放条状态联动、抽屉开合、频道滚动均通过，Console 无报错。

大模型名称：DeepSeek-V4.1-Flash

## 2026-12-07（第十八次）

提示词全文：

好的，按这个方案来

产出与修改：完成三项延伸：① 把悬浮播放条抽成公共组件写入 gao_common.js（sessionStorage 保存当前歌曲与播放状态，页面切换后保持；列表/详情/搜索/我的/AI 页的播放按钮统一用 data-gao-play 属性驱动，点击不跳转直接播放）；② 列表组件 gaoSongHTML 改为“封面链接 + 信息链接 + 独立播放按钮”，避免按钮嵌在 a 标签内；③ 新增全屏播放页 player.html 与 gao_player.js：圆形唱片旋转、标题歌手、模拟进度条（03:30）、收藏（调 /api/song/detail 取 isLiked 与 likeCount，POST/DELETE /api/like 切换）、上一首/下一首基于 50 首队列切换；④ 首页轮播增加 pointer 手势左右滑动切换（阈值 40px，滑动后拦截误触跳转）；⑤ 新增 gaoDel 支持请求选项、播放条在无底部导航页面自动贴底。浏览器验证：列表页点播放不跳转且播放条联动、播放页进度递增与切歌、收藏与轮播滑动逻辑均通过，Console 无报错。

大模型名称：DeepSeek-V4.1-Flash

## 2026-12-07（第十九次）

提示词全文：

把这一侧删除（附截图：首页侧边抽屉菜单）

产出与修改：按确认删除整个侧边抽屉菜单：index.html 移除汉堡按钮与抽屉 DOM；gao_index.js 删除 gaoInitDrawer 及其调用；gaozikuo.css 删除 .gao_home_menu 与全部 .gao_drawer* 样式（共 110 行）；readme 首页描述与动画说明同步去掉抽屉。浏览器验证：顶部仅剩频道 Tab 与搜索图标，DOM 无 #gao_drawer，首页各区块、播放条、底部导航正常，Console 无报错。

大模型名称：DeepSeek-V4.1-Flash

## 2026-12-07（第二十次）

提示词全文：

我希望我的首页跟这个一模一样（附 4 张网易云音乐首页截图）

产出与修改：按新参考重排首页并调整样式：区块顺序改为 轮播 → 2×4 宫格 → 甄选歌单 → 新歌新碟 → 排行榜 → 时刻有音乐 → 云村出品 → 宝藏音乐人 → 探索更多；轮播改为整图铺满 + 左下角“歌手 | 全新单曲/大标题/副标题”，右下“新歌首发”半透明角标；新歌新碟右侧改为无边框三角播放图标、标题带红色热度徽标；排行榜卡片文字居中、卡下展示前三首歌名；新增云村出品 300×150 大图卡与宝藏音乐人 110×138 竖版人物卡（由歌曲按歌手聚合）；章节标题补“›”；底部播放条改为单行“歌名 - 歌手”；探索更多文案改为按曲风/按歌手/音乐专区/歌单广场/宝藏曲库并保留后台等入口；搜索页支持 ?kw= 直达搜索。浏览器验证：9 个区块顺序、轮播结构、播放条单行、云村与音乐人卡片数量均通过，Console 无报错。

大模型名称：DeepSeek-V4.1-Flash

## 2026-12-07（第二十一次）

提示词全文：

我现在已经把图片文件保存到文件夹里了

产出与修改：读取项目根目录“图片”文件夹内 9 张素材（6 张方形专辑封面 + 3 张横版插画/照片），按内容映射为：流行/民谣/说唱/电子/摇滚/爵士 6 张 webp 封面、古风 jpg 封面、深夜/通勤/学习 3 张场景封面、4 张云村出品横幅、1 张头像；文件统一复制到 frontend/images 并按 gao_cover_<流派>.webp|jpg 命名。同步更新 gao_common.js 的流派封面映射、gao_index.js 的云村横幅列表、后台歌曲/歌单表单的封面下拉选项、头像引用（gao_avatar.webp）；用临时 Node 脚本按流派与分类更新数据库 42 首歌曲与 10 个歌单的 cover 字段，并回写 backend/sql/gao_init.sql 与 backend/gao_database.md；删除 15 个不再引用的 SVG 占位图；原始“图片”目录加入 .gitignore。浏览器验证：首页 26 张图片全部加载（broken=0）、头像与详情页封面正常、Console 无 404/报错。

大模型名称：DeepSeek-V4.1-Flash

## 2026-12-10（第二十二次）

提示词全文：

帮我改成pc端

产出与修改：在 gaozikuo.css 追加第 22 节“PC 桌面端（≥1000px）”，用媒体查询覆盖实现宽屏布局并保留移动端：页面浅灰背景 + 1180px 白底居中容器；首页顶部改为 64px 横向导航（logo「云音乐」+ 5 个频道 + 右侧搜索），轮播高 320、标题 40px 且图片铺满；8 列快捷宫格、5 列甄选歌单、5 列时刻有音乐、2 列新歌新碟、3 列排行榜、2 列云村出品、6 列宝藏音乐人、3 列探索更多；隐藏底部 Tab，播放条改为宽 1180 固定底部。列表页 4 列、搜索 5 列、个人中心 320px+1fr 两栏、AI 歌单 380px+1fr、播放器 900px 居中、关于/数据库限宽 900、登录注册 420 卡片居中、后台侧栏 220px。详情页改为上通栏（240 封面 + 信息，深色渐变底）+ 下两栏（歌词 1fr / 相关推荐 340px）。期间修复详情页 gao_fade_up 动画导致的半透明问题（桌面端禁用动画）与轮播容器高度不足导致的底部空带。验证：1440×900 下首页、列表、详情、搜索、个人中心、AI、播放器、登录、后台、关于逐页截图通过，390 宽移动端保持原样。

大模型名称：DeepSeek-V4.1-Flash

## 2026-12-10（第二十三次）

提示词全文：

我希望我的首页像这样，缺少图片先空出来我等会发给你（附 5 张网易云音乐 PC 网页版截图）

产出与修改：按网易云音乐 PC 网页版结构重写首页：新增 200px 深色左侧栏（logo、推荐/精选/播客/漫游/关注、我的、创建的歌单、收藏的歌单）、64px 顶栏（圆角搜索框 + 头像昵称 + VIP + 工具图标）、主内容 10 个区块（每日推荐 7 卡、推荐歌单 10 卡、精选活动 4 宽卡、榜单精选 6 卡、最近常听 4 卡、你的红心歌曲和相似推荐 9 行、雷达歌单 10 卡、黑胶 VIP 9 行、说唱专区 9 行、每天听点儿好音乐 12 卡）、底部三段式播放条（封面/歌名/收藏 + 上一首/播放/下一首 + 音量条）。数据全部复用现有接口（歌单、50 首歌曲、收藏与相似推荐，未登录显示占位），新增样式集中在 gaozikuo.css 第 23 节 gao_pc_*；修复播放条右侧溢出、搜索框挤压顶栏、窄屏播放条图标拥挤三个问题。验证：1440×900 与整页截图区块数量与顺序正确，390 宽下侧栏隐藏、卡片横向滚动，无横向滚动条。

大模型名称：DeepSeek-V4.1-Flash

## 2026-12-14（第二十四次）

提示词全文：

结合项目生成项目报告（附《高级网页设计I 三级项目报告2026.doc》模板与实验指导书）

产出与修改：按报告模板填写封面学号姓名与需求表（项目名称、选题来源、所选端、后端路径、AI 工具、大模型、发布地址、页面数量、JS 效果、动画数量、接口数量、后台实体、扩展技术、起止时间），并生成正文：2.1 各页面截图与说明（首页含原图与实现图、列表页、详情页、个人中心、登录注册、AI 歌单/播放器/搜索/数据库页）、2.2 佐证（目录结构、提示词记录节选、数据库表与 SQL、接口测试响应、后台仪表盘与管理页、Git 提交记录、AI 使用过程）、三、AI 使用说明与项目总结（问题与解决、总结）。截图通过无头浏览器在 1440×900 下实拍，登录态页面借助临时辅助页写入令牌后截取，生成后删除该辅助页。输出 15 页 Word 报告。

大模型名称：DeepSeek-V4.1-Flash

## 2026-12-14（第二十五次）

提示词全文：

请新增以下 3 组扩展功能并完成后端+前端+文档，全部通过真实接口与页面验证。统一规范：所有新增表名、字段、文件内变量/函数、CSS 类名以 gao_ 开头；每个新建或修改的文件头部保留/补齐注释块「姓名：高梓括 | 学号：24001011019 | 时间：2026-12-14 | 大模型：DeepSeek-V4.1-Flash」；接口统一返回 { code, msg, data }，需登录接口用现有鉴权中间件，未登录返回 code=401，管理员判断用 req.gaoAuthUser.role === 'admin'；前端无第三方库/CDN，样式只加到 frontend/css/gaozikuo.css 末尾新的一节（编号顺延，如 24. 扩展功能），不改已有规则；backend/sql/gao_init.sql 必须保持可完整重建，新表与测试数据同时写进该文件，并在 backend/gao_database.md 末尾追加同样 SQL；接口在 backend/gao_interface.md 末尾追加记录；不要 git 提交。
功能一 歌曲评论：新表 gao_comment(id PK AUTO_INCREMENT, song_id INT NOT NULL, user_id INT NOT NULL, content VARCHAR(300) NOT NULL, created_at DATETIME DEFAULT CURRENT_TIMESTAMP, KEY idx_song(song_id))，插入至少 10 条有真实语义的中文评论（user_id 取 2~15，song_id 取 1~42）；接口 GET /api/comment/list?songId=1&page=1&size=10（免登录，返回 total/page/size/hasMore/list[{id,content,createdAt,nickname,avatar}]，按 created_at 倒序）、POST /api/comment（需登录，body {songId, content}，content 去首尾空格后 1~300 字，songId 必须存在，返回新评论含 nickname/avatar/createdAt）、DELETE /api/comment/:id（需登录，仅作者或管理员可删，否则 403）；详情页 frontend/detail.html + frontend/js/gao_detail.js 在歌词/相关推荐下方新增「评论 (N)」区块（头像 36px + 昵称 + 时间 + 内容）、加载更多分页按钮、底部 textarea + 字数 x/300 + 发表按钮，未登录显示「登录后可发表评论」并可点击跳 login.html，发表成功后清空输入框并把新评论插到列表顶部，删除按钮仅对自己的评论显示；新增 backend/controllers/gao_comment.controller.js、models/gao_comment.model.js、routes/gao_comment.route.js 并在 server.js 挂载到 /api。
功能二 播放历史：新表 gao_history(id PK, user_id INT, song_id INT, played_at DATETIME DEFAULT CURRENT_TIMESTAMP, UNIQUE KEY uk_user_song(user_id, song_id))，插入 10 条测试数据；接口 POST /api/history（需登录，body {songId}，INSERT ... ON DUPLICATE KEY UPDATE played_at = NOW()，返回 code=0）、GET /api/history/mine（需登录，最近 20 条，data.list=[{songId,title,artist,cover,playedAt}]，按 played_at 倒序）；frontend/js/gao_common.js 在播放歌曲时若已登录则调用 POST /api/history，同一首歌 30 秒内不重复上报（内存变量），失败只 console.error 不打断播放；profile.html 与对应 js 在「相似品味推荐」下方新增「最近播放」区块（网格 4 列卡片：封面 + 歌名 + 歌手，点击卡片播放），无数据时显示「还没有播放记录」。
功能三 前端创新：深色主题（gao_common.js 注入右下角浮动圆形按钮，月亮/太阳图标用现有 iconfont 类，点击切换 document.body.dataset.gaoTheme = 'dark' | 'light'，存 localStorage 键 gao_theme，进入页面时读取并应用，CSS 用 body[data-gao-theme="dark"] 覆盖主要背景、卡片、文字、边框、播放条、侧边栏，至少 15 条规则，保证首页、列表、详情、个人中心、搜索、AI 页在深色下都能看清）；键盘快捷键（gao_common.js 全局监听，输入框/textarea 内不触发，空格=播放/暂停、←=上一首、→=下一首、/=聚焦搜索框，不存在跳 search.html）；歌词逐行高亮（详情页若当前播放歌曲就是本页歌曲，按播放进度/4 秒一行估算为歌词行添加 .gao_lyric_active 并平滑滚动到可视区，切换歌曲清除高亮，CSS 加高亮样式且深色下可见）。
验证：重启后端（Get-NetTCPConnection -LocalPort 8019 找 PID → Stop-Process → node server.js）并 curl /api/health 确认 200/code=0；用 node -e 生成 uid=2 的令牌，实测 POST /api/comment、DELETE /api/comment、POST /api/history、GET /api/history/mine 以及未登录 401；用无头 Edge 截图检查详情页评论区、个人中心最近播放、深色主题下的首页与详情页，截图存到 %TEMP%\gao_ext\*.png 并自行查看确认无错位/白屏。

产出与修改：新增 gao_comment、gao_history 两张表（评论 16 条、历史 10 条测试数据，SQL 同步进 gao_init.sql 与 gao_database.md）；新增后端 6 个文件（评论/历史的 model、controller、route）并在 server.js 挂载；发现并修复 gao_admin.route.js 中 gaoRouter.use(gaoAdminAuth) 会拦截所有后续 /api/* 接口的既有缺陷（改为 use('/admin', ...)），否则新接口一律 401；详情页新增评论区（分页、发表、仅本人可删的删除按钮、未登录提示）、歌词按 4 秒一行高亮并平滑滚动、播放按钮与全局播放器联动；个人中心新增 4 列「最近播放」卡片并在 gao_common.js 中加入播放上报（30 秒去重）、深色/浅色主题浮动按钮与 localStorage 持久化、空格与左右方向键与 / 快捷键；gaozikuo.css 追加第 24 节（评论、最近播放、歌词高亮、40 余条深色主题覆盖规则）。实测：评论列表/发表/删除（含 401/403/404/400 分支）、历史写入与最近 20 条读取全部通过；无头 Edge 截图验证详情页评论区、未登录提示、个人中心最近播放、深色首页与深色详情页均正常。

大模型名称：DeepSeek-V4.1-Flash

## 2026-12-14（第二十六次）

提示词全文：

帮我重新生成项目报告 / 帮我把新的扩展和创新功能加入到项目报告中

产出与修改：按模板重新生成《高级网页设计I 三级项目报告》，把本阶段新增的扩展功能写进报告：需求表更新为 11 个页面 + 5 个后台页、15 个 JS 效果、11 处动画、23 个接口（歌曲 3、歌单 2、用户 4、收藏 3、评论 3、播放历史 2、推荐 1、大模型 1、后台 4）、扩展技术含评论互动/播放历史/深色主题/快捷键/歌词高亮；新增 2.1.7「扩展与创新功能」小节（表 2-1 汇总 AI 歌单、相似推荐、歌曲评论、播放历史、深色主题、键盘快捷键、歌词逐行高亮 7 项，并逐项说明实现要点与接口）；2.1.4 个人中心补充「最近播放」，2.1.3 详情页补充评论区与歌词高亮；2.2.3 数据库改为 6 张表（新增 gao_comment 16 条、gao_history 10 条），SQL 节选补充两表建表与 INSERT；2.2.4 接口测试补充评论列表/发表/删除（含 403）与播放历史写入/查询（含 401）的实测响应；2.2.6 发布说明补充仓库与本地运行方式。截图全部重拍：登录注册、AI 歌单、播放页、搜索、数据库页改在 520 宽下截取并两两并排；个人中心重拍含最近播放；后台仪表盘重拍为 1440×1180 完整显示 4 个图表；新增深色主题首页与深色详情页两张截图。修复报告中同一锚点连续插入导致的段落倒序问题（改为占位段落插入法），代码类段落改为左对齐。最终 19 页、17 张图、约 6300 字。

大模型名称：DeepSeek-V4.1-Flash

<!-- 姓名：高梓括 | 学号：24001011019 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash -->

# gzk 全栈项目

- 姓名：高梓括
- 学号：24001011019
- 项目名称：gzk
- 项目类别：自选

## 技术栈
- 前端：原生 HTML / CSS / JavaScript（无第三方库、无 CDN），`frontend/`
- 后端：Node.js + Express（RESTful + MVC），`backend/`，所有接口以 `/api/` 为前缀
- 数据库：MySQL（凭据存于 `backend/.env`）

## 目录结构
```
├─ AGENTS.md                     # 项目开发规则
├─ readme.md                     # 项目说明
├─ gaozikuo_prompt.md            # 提示词记录（追加写入）
├─ run.bat                       # 一键启动脚本
├─ frontend/
│  ├─ index.html                 # 首页（canvas 背景动画 + 页面导航）
│  ├─ database.html              # 数据库连接测试页
│  ├─ css/gao_style.css
│  ├─ js/gao_canvas.js
│  ├─ js/gao_database.js
│  ├─ fonts/
│  └─ images/
└─ backend/
   ├─ server.js
   ├─ .env                       # 数据库凭据（已加入 .gitignore）
   ├─ routes/gao_database.route.js
   ├─ controllers/gao_database.controller.js
   ├─ models/gao_database.model.js
   ├─ gao_interface.md           # 接口记录（追加写入）
   └─ gao_database.md            # 数据库 SQL 记录（追加写入）
```

## 运行方式
1. 双击根目录 `run.bat`（或进入 `backend/` 执行 `npm start`）
2. 浏览器访问 `http://localhost:8019/`
3. 数据库连接测试页：`http://localhost:8019/database.html`

> 说明：AGENTS.md 规定端口为 019，浏览器禁止访问 1024 以下端口，因此实际监听 8019。

## 已完成页面
- 首页：[frontend/index.html](frontend/index.html)
- 数据库连接测试：[frontend/database.html](frontend/database.html)

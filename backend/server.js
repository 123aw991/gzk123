/**
 * 姓名：高梓括 | 学号：24001011019 | 时间：2026-12-14 | 大模型：DeepSeek-V4.1-Flash
 * 后端入口：Express 服务，托管 frontend/，接口统一以 /api/ 为前缀
 */
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const path = require('path');

const gaoSongRoute = require('./routes/gao_song.route');
const gaoPlaylistRoute = require('./routes/gao_playlist.route');
const gaoUserRoute = require('./routes/gao_user.route');
const gaoLikeRoute = require('./routes/gao_like.route');
const gaoLlmRoute = require('./routes/gao_llm.route');
const gaoAdminRoute = require('./routes/gao_admin.route');
const gaoDatabaseRoute = require('./routes/gao_database.route');
const gaoCommentRoute = require('./routes/gao_comment.route');
const gaoHistoryRoute = require('./routes/gao_history.route');

const gaoApp = express();
// AGENTS.md 规定端口为 019；浏览器禁止访问 1024 以下端口，故实际监听 8019
const GAO_PORT = 8019;

// 后端支持所有跨域访问
gaoApp.use(cors());
gaoApp.use(express.json({ limit: '1mb' }));
gaoApp.use(express.urlencoded({ extended: true }));

// 托管前端静态页面
gaoApp.use(express.static(path.join(__dirname, '..', 'frontend')));

// 健康检查
gaoApp.get('/api/health', (gaoReq, gaoRes) => {
  gaoRes.json({
    code: 0,
    msg: '服务运行正常',
    data: { gaoTime: new Date().toISOString() }
  });
});

// RESTful 接口
gaoApp.use('/api', gaoSongRoute);
gaoApp.use('/api', gaoPlaylistRoute);
gaoApp.use('/api', gaoUserRoute);
gaoApp.use('/api', gaoLikeRoute);
gaoApp.use('/api', gaoLlmRoute);
gaoApp.use('/api', gaoAdminRoute);
gaoApp.use('/api', gaoDatabaseRoute);
gaoApp.use('/api', gaoCommentRoute);
gaoApp.use('/api', gaoHistoryRoute);

// 未匹配的接口统一返回 404
gaoApp.use('/api', (gaoReq, gaoRes) => {
  gaoRes.status(404).json({ code: 404, msg: '接口不存在', data: null });
});

gaoApp.listen(GAO_PORT, () => {
  console.log('gzk 服务已启动：http://localhost:' + GAO_PORT + '/');
});

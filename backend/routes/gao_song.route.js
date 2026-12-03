/**
 * 姓名：高梓括 | 学号：24001011019 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 歌曲路由
 */
const express = require('express');
const gaoSongController = require('../controllers/gao_song.controller');
const { gaoOptionalAuth } = require('../middleware/gao_auth');

const gaoRouter = express.Router();

gaoRouter.get('/song/list', gaoSongController.gaoList);
gaoRouter.get('/song/detail', gaoOptionalAuth, gaoSongController.gaoDetail);
gaoRouter.get('/song/search', gaoSongController.gaoSearch);

module.exports = gaoRouter;

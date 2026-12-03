/**
 * 姓名：高梓括 | 学号：24001011019 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 歌单路由
 */
const express = require('express');
const gaoPlaylistController = require('../controllers/gao_playlist.controller');

const gaoRouter = express.Router();

gaoRouter.get('/playlist/list', gaoPlaylistController.gaoList);
gaoRouter.get('/playlist/detail', gaoPlaylistController.gaoDetail);

module.exports = gaoRouter;

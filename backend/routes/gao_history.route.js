/**
 * 姓名：高梓括 | 学号：24001011019 | 时间：2026-12-14 | 大模型：DeepSeek-V4.1-Flash
 * 播放历史路由：均需登录
 */
const express = require('express');
const gaoHistoryController = require('../controllers/gao_history.controller');
const { gaoAuth } = require('../middleware/gao_auth');

const gaoRouter = express.Router();

gaoRouter.post('/history', gaoAuth, gaoHistoryController.gaoAdd);
gaoRouter.get('/history/mine', gaoAuth, gaoHistoryController.gaoMine);

module.exports = gaoRouter;

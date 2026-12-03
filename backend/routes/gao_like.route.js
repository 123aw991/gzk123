/**
 * 姓名：高梓括 | 学号：24001011019 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 收藏与推荐路由
 */
const express = require('express');
const gaoLikeController = require('../controllers/gao_like.controller');
const gaoRecommendController = require('../controllers/gao_recommend.controller');
const { gaoAuth } = require('../middleware/gao_auth');

const gaoRouter = express.Router();

gaoRouter.post('/like', gaoAuth, gaoLikeController.gaoAdd);
gaoRouter.delete('/like/:songId', gaoAuth, gaoLikeController.gaoRemove);
gaoRouter.get('/like/mine', gaoAuth, gaoLikeController.gaoMine);
gaoRouter.get('/recommend/similar', gaoAuth, gaoRecommendController.gaoSimilar);

module.exports = gaoRouter;

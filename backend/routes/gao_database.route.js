/**
 * 姓名：高梓括 | 学号：24001011019 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 数据库连接测试路由
 */
const express = require('express');
const gaoDatabaseController = require('../controllers/gao_database.controller');

const gaoRouter = express.Router();

gaoRouter.get('/database/config', gaoDatabaseController.gaoGetConfig);
gaoRouter.post('/database/test', gaoDatabaseController.gaoTestConnection);

module.exports = gaoRouter;

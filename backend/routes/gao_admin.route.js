/**
 * 姓名：高梓括 | 学号：24001011019 | 时间：2026-12-14 | 大模型：DeepSeek-V4.1-Flash
 * 后台管理路由：统一需要管理员 token（仅对 /admin 前缀生效，避免拦截其他 /api 接口）
 */
const express = require('express');
const gaoAdminController = require('../controllers/gao_admin.controller');
const { gaoAdminAuth } = require('../middleware/gao_auth');

const gaoRouter = express.Router();

gaoRouter.use('/admin', gaoAdminAuth);

gaoRouter.get('/admin/stat/overview', gaoAdminController.gaoOverview);

gaoRouter.get('/admin/song/list', gaoAdminController.gaoSongList);
gaoRouter.post('/admin/song', gaoAdminController.gaoSongCreate);
gaoRouter.put('/admin/song/:id', gaoAdminController.gaoSongUpdate);
gaoRouter.delete('/admin/song/:id', gaoAdminController.gaoSongRemove);

gaoRouter.get('/admin/playlist/list', gaoAdminController.gaoPlaylistList);
gaoRouter.post('/admin/playlist', gaoAdminController.gaoPlaylistCreate);
gaoRouter.put('/admin/playlist/:id', gaoAdminController.gaoPlaylistUpdate);
gaoRouter.delete('/admin/playlist/:id', gaoAdminController.gaoPlaylistRemove);

gaoRouter.get('/admin/user/list', gaoAdminController.gaoUserList);
gaoRouter.post('/admin/user', gaoAdminController.gaoUserCreate);
gaoRouter.put('/admin/user/:id', gaoAdminController.gaoUserUpdate);
gaoRouter.delete('/admin/user/:id', gaoAdminController.gaoUserRemove);

module.exports = gaoRouter;

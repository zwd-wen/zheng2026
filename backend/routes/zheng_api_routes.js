/**
 * 姓名：郑雯迪 | 学号：24001010525 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 文件说明：接口路由表，统一挂载在 /api 前缀下（MVC 中的 Router 层）。
 */
const express = require('express');
const zheng_health_controller = require('../controllers/zheng_health_controller');

const zheng_router = express.Router();

// 服务健康检查
zheng_router.get('/health', zheng_health_controller.zheng_get_health);

module.exports = zheng_router;

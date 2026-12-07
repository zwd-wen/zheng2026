/**
 * 姓名：郑雯迪 | 学号：24001010525 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 文件说明：接口路由表，统一挂载在 /api 前缀下（MVC 中的 Router 层）。
 */
const express = require('express');
const zheng_health_controller = require('../controllers/zheng_health_controller');
const zheng_database_controller = require('../controllers/zheng_database_controller');
const zheng_news_controller = require('../controllers/zheng_news_controller');
const zheng_gallery_controller = require('../controllers/zheng_gallery_controller');
const zheng_category_controller = require('../controllers/zheng_category_controller');
const zheng_tea_controller = require('../controllers/zheng_tea_controller');
const zheng_user_controller = require('../controllers/zheng_user_controller');
const zheng_favorite_controller = require('../controllers/zheng_favorite_controller');
const zheng_ai_controller = require('../controllers/zheng_ai_controller');
const zheng_admin_controller = require('../controllers/zheng_admin_controller');
const { zheng_require_auth, zheng_require_admin } = require('../middleware/zheng_auth');

const zheng_router = express.Router();

// 服务健康检查
zheng_router.get('/health', zheng_health_controller.zheng_get_health);

// 数据库连接测试
zheng_router.post('/database/connect', zheng_database_controller.zheng_connect_database);

// 科技新闻列表
zheng_router.get('/news', zheng_news_controller.zheng_list_news);

// 茶文化图文列表
zheng_router.get('/gallery', zheng_gallery_controller.zheng_list_gallery);

// ------------------------- 公开接口 -------------------------

// 分类列表
zheng_router.get('/category/list', zheng_category_controller.zheng_list_categories);

// 茶品列表（分页、分类、关键词）
zheng_router.get('/tea/list', zheng_tea_controller.zheng_list_teas);

// 茶品详情
zheng_router.get('/tea/detail', zheng_tea_controller.zheng_get_tea_detail);

// 茶品搜索
zheng_router.get('/tea/search', zheng_tea_controller.zheng_search_teas);

// 茶品推荐（标签相似度 + 时效性）
zheng_router.get('/tea/recommend', zheng_tea_controller.zheng_recommend_teas);

// ------------------------- 用户接口 -------------------------

// 注册与登录
zheng_router.post('/user/register', zheng_user_controller.zheng_register);
zheng_router.post('/user/login', zheng_user_controller.zheng_login);

// 个人资料（需登录）
zheng_router.get('/user/profile', zheng_require_auth, zheng_user_controller.zheng_get_profile);

// 收藏列表与收藏切换（需登录）
zheng_router.get('/favorite/list', zheng_require_auth, zheng_favorite_controller.zheng_list_favorites);
zheng_router.post('/favorite/toggle', zheng_require_auth, zheng_favorite_controller.zheng_toggle_favorite);

// ------------------------- AI 接口 -------------------------

// AI 茶艺问答
zheng_router.post('/ai/chat', zheng_ai_controller.zheng_chat);

// ------------------------- 后台接口（需管理员） -------------------------

// 数据总览
zheng_router.get('/admin/stat/overview', zheng_require_admin, zheng_admin_controller.zheng_get_overview);

// 茶品管理
zheng_router.get('/admin/tea/list', zheng_require_admin, zheng_tea_controller.zheng_admin_list_teas);
zheng_router.post('/admin/tea', zheng_require_admin, zheng_tea_controller.zheng_admin_create_tea);
zheng_router.put('/admin/tea/:id', zheng_require_admin, zheng_tea_controller.zheng_admin_update_tea);
zheng_router.delete('/admin/tea/:id', zheng_require_admin, zheng_tea_controller.zheng_admin_delete_tea);

// 分类管理
zheng_router.get('/admin/category/list', zheng_require_admin, zheng_category_controller.zheng_admin_list_categories);
zheng_router.post('/admin/category', zheng_require_admin, zheng_category_controller.zheng_admin_create_category);
zheng_router.put('/admin/category/:id', zheng_require_admin, zheng_category_controller.zheng_admin_update_category);
zheng_router.delete('/admin/category/:id', zheng_require_admin, zheng_category_controller.zheng_admin_delete_category);

// 用户管理
zheng_router.get('/admin/user/list', zheng_require_admin, zheng_user_controller.zheng_admin_list_users);
zheng_router.post('/admin/user', zheng_require_admin, zheng_user_controller.zheng_admin_create_user);
zheng_router.put('/admin/user/:id', zheng_require_admin, zheng_user_controller.zheng_admin_update_user);
zheng_router.delete('/admin/user/:id', zheng_require_admin, zheng_user_controller.zheng_admin_delete_user);

module.exports = zheng_router;

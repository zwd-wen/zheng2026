/**
 * 姓名：郑雯迪 | 学号：24001010525 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 文件说明：后端入口。装配 Express 中间件、/api 路由与前端静态资源托管，端口固定 525。
 */
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const express = require('express');
const cors = require('cors');
const zheng_api_routes = require('./routes/zheng_api_routes');

const zheng_app = express();
const zheng_port = 525;

// 支持所有跨域访问
zheng_app.use(cors());
zheng_app.use(express.json());
zheng_app.use(express.urlencoded({ extended: true }));

// 托管 frontend/ 目录下的静态页面
zheng_app.use(express.static(path.join(__dirname, '..', 'frontend')));

// 所有接口统一以 /api 为前缀
zheng_app.use('/api', zheng_api_routes);

// /api 下未匹配的接口，返回统一 JSON 格式
zheng_app.use('/api', (zheng_req, zheng_res) => {
  zheng_res.status(404).json({ code: 404, msg: '接口不存在', data: null });
});

// 统一异常处理
zheng_app.use((zheng_err, zheng_req, zheng_res, zheng_next) => {
  console.error('[接口异常]', zheng_err);
  zheng_res.status(500).json({ code: 500, msg: '服务器内部错误', data: null });
});

zheng_app.listen(zheng_port, () => {
  console.log(`茶韵后端已启动：http://localhost:${zheng_port}`);
});

/**
 * 姓名：郑雯迪 | 学号：24001010525 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 文件说明：健康检查控制器（MVC 中的 Controller 层）。
 */
const { zheng_pool } = require('../models/zheng_db');

async function zheng_get_health(zheng_req, zheng_res) {
  let zheng_database = 'disconnected';
  try {
    await zheng_pool.query('SELECT 1');
    zheng_database = 'connected';
  } catch (zheng_err) {
    console.error('[健康检查] 数据库连接失败：', zheng_err.message);
  }

  zheng_res.json({
    code: 0,
    msg: '服务运行正常',
    data: {
      service: '茶韵 · 传统茶文化展示网站',
      author: '郑雯迪 24001010525',
      time: new Date().toLocaleString('zh-CN', { hour12: false }),
      database: zheng_database
    }
  });
}

module.exports = {
  zheng_get_health
};

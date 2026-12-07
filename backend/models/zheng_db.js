/**
 * 姓名：郑雯迪 | 学号：24001010525 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 文件说明：MySQL 连接池与查询封装（MVC 中的 Model 层），凭据从 backend/.env 读取。
 */
const mysql = require('mysql2/promise');

const zheng_pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  charset: 'utf8mb4',
  // MySQL 8 默认 caching_sha2_password，本地未启用 TLS 时需允许获取服务端公钥
  allowPublicKeyRetrieval: true
});

async function zheng_query(zheng_sql, zheng_params = []) {
  const [zheng_rows] = await zheng_pool.execute(zheng_sql, zheng_params);
  return zheng_rows;
}

module.exports = {
  zheng_pool,
  zheng_query
};

/**
 * 姓名：郑雯迪 | 学号：24001010525 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 文件说明：数据库连接控制器，使用页面提交的账号密码测试 MySQL 连接（不保存任何凭据）
 */
const mysql = require('mysql2/promise');

async function zheng_connect_database(zheng_req, zheng_res) {
  const zheng_user = String(zheng_req.body.user || '').trim();
  const zheng_password = String(zheng_req.body.password || '');
  const zheng_host = process.env.DB_HOST || 'localhost';
  const zheng_database_name = process.env.DB_NAME || '';

  if (!zheng_user) {
    return zheng_res.json({ code: 400, msg: '请输入数据库用户名', data: null });
  }
  if (!zheng_password) {
    return zheng_res.json({ code: 400, msg: '请输入数据库密码', data: null });
  }

  let zheng_connection = null;
  try {
    zheng_connection = await mysql.createConnection({
      host: zheng_host,
      user: zheng_user,
      password: zheng_password,
      connectTimeout: 5000,
      // 本地开发环境允许获取服务器公钥，便于 MySQL 8 默认认证插件校验密码
      allowPublicKeyRetrieval: true
    });

    const [zheng_version_rows] = await zheng_connection.query('SELECT VERSION() AS version');
    const [zheng_database_rows] = await zheng_connection.query('SHOW DATABASES LIKE ?', [zheng_database_name]);
    const [zheng_table_rows] = await zheng_connection.query(
      'SELECT COUNT(*) AS total FROM information_schema.tables WHERE table_schema = ?',
      [zheng_database_name]
    );

    zheng_res.json({
      code: 0,
      msg: '数据库连接成功',
      data: {
        user: zheng_user,
        host: zheng_host,
        version: zheng_version_rows[0].version,
        database: zheng_database_name,
        database_exists: zheng_database_rows.length > 0,
        table_count: zheng_table_rows[0].total
      }
    });
  } catch (zheng_err) {
    console.error('[数据库连接] 失败：', zheng_err.code || '', zheng_err.message);
    const zheng_message = zheng_err.code === 'ER_ACCESS_DENIED_ERROR'
      ? '用户名或密码错误，无法连接数据库'
      : '数据库连接失败：' + zheng_err.message;
    zheng_res.json({ code: 1, msg: zheng_message, data: null });
  } finally {
    if (zheng_connection) {
      await zheng_connection.end().catch(() => {});
    }
  }
}

module.exports = {
  zheng_connect_database
};

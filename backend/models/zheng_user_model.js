/**
 * 姓名：郑雯迪 | 学号：24001010525 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 文件说明：用户数据访问层（Model），含登录查询、注册写入与后台增删改查。
 */
const { zheng_query, zheng_pool } = require('./zheng_db');

const ZHENG_USER_FIELDS = `zheng_id AS id,
            zheng_username AS username,
            zheng_email AS email,
            zheng_role AS role,
            zheng_created_time AS createdTime`;

async function zheng_find_user_by_username(zheng_username) {
  const zheng_rows = await zheng_query(
    `SELECT ${ZHENG_USER_FIELDS}, zheng_password AS password FROM zheng_user WHERE zheng_username = ?`,
    [zheng_username]
  );
  return zheng_rows[0] || null;
}

async function zheng_find_user_by_email(zheng_email) {
  const zheng_rows = await zheng_query(
    'SELECT zheng_id AS id FROM zheng_user WHERE zheng_email = ?',
    [zheng_email]
  );
  return zheng_rows[0] || null;
}

async function zheng_find_user_by_id(zheng_id) {
  const zheng_rows = await zheng_query(`SELECT ${ZHENG_USER_FIELDS} FROM zheng_user WHERE zheng_id = ?`, [zheng_id]);
  return zheng_rows[0] || null;
}

// 仅取密码哈希，供后台修改用户时保留原密码
async function zheng_get_user_password(zheng_id) {
  const zheng_rows = await zheng_query('SELECT zheng_password AS password FROM zheng_user WHERE zheng_id = ?', [zheng_id]);
  return zheng_rows.length ? zheng_rows[0].password : null;
}

async function zheng_create_user({ zheng_username, zheng_email, zheng_password, zheng_role }) {
  const [zheng_result] = await zheng_pool.execute(
    'INSERT INTO zheng_user (zheng_username, zheng_email, zheng_password, zheng_role) VALUES (?, ?, ?, ?)',
    [zheng_username, zheng_email, zheng_password, zheng_role]
  );
  return zheng_result.insertId;
}

// 后台分页查询用户
async function zheng_admin_get_user_page({ zheng_page, zheng_size, zheng_kw }) {
  const zheng_where = zheng_kw
    ? 'WHERE (zheng_username LIKE ? OR zheng_email LIKE ? OR zheng_role LIKE ?)'
    : '';
  const zheng_params = zheng_kw ? [`%${zheng_kw}%`, `%${zheng_kw}%`, `%${zheng_kw}%`] : [];
  const zheng_total_rows = await zheng_query(
    `SELECT COUNT(*) AS total FROM zheng_user ${zheng_where}`,
    zheng_params
  );
  const zheng_offset = (zheng_page - 1) * zheng_size;
  const zheng_list = await zheng_query(
    `SELECT ${ZHENG_USER_FIELDS}
       FROM zheng_user ${zheng_where}
      ORDER BY zheng_id ASC
      LIMIT ${zheng_size} OFFSET ${zheng_offset}`,
    zheng_params
  );
  return { total: zheng_total_rows[0].total, list: zheng_list };
}

async function zheng_update_user(zheng_id, { zheng_username, zheng_email, zheng_password, zheng_role }) {
  const [zheng_result] = await zheng_pool.execute(
    `UPDATE zheng_user
        SET zheng_username = ?, zheng_email = ?, zheng_password = ?, zheng_role = ?
      WHERE zheng_id = ?`,
    [zheng_username, zheng_email, zheng_password, zheng_role, zheng_id]
  );
  return zheng_result.affectedRows;
}

async function zheng_delete_user(zheng_id) {
  const [zheng_result] = await zheng_pool.execute('DELETE FROM zheng_user WHERE zheng_id = ?', [zheng_id]);
  return zheng_result.affectedRows;
}

module.exports = {
  zheng_find_user_by_username,
  zheng_find_user_by_email,
  zheng_find_user_by_id,
  zheng_get_user_password,
  zheng_create_user,
  zheng_admin_get_user_page,
  zheng_update_user,
  zheng_delete_user
};

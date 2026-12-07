/**
 * 姓名：郑雯迪 | 学号：24001010525 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 文件说明：茶分类数据访问层（Model），含前台列表与后台增删改查。
 */
const { zheng_query, zheng_pool } = require('./zheng_db');

// 前台分类列表，附带每个分类下的茶品数量
async function zheng_get_category_list() {
  const zheng_rows = await zheng_query(
    `SELECT c.zheng_id AS id,
            c.zheng_name AS name,
            c.zheng_slug AS slug,
            c.zheng_intro AS intro,
            c.zheng_cover AS cover,
            c.zheng_sort AS sort,
            COUNT(t.zheng_id) AS teaCount
       FROM zheng_category c
       LEFT JOIN zheng_tea t ON t.zheng_category_id = c.zheng_id
      GROUP BY c.zheng_id, c.zheng_name, c.zheng_slug, c.zheng_intro, c.zheng_cover, c.zheng_sort
      ORDER BY c.zheng_sort ASC, c.zheng_id ASC`
  );
  return zheng_rows.map((zheng_row) => ({
    ...zheng_row,
    teaCount: Number(zheng_row.teaCount)
  }));
}

// 后台分页查询分类
async function zheng_admin_get_category_page({ zheng_page, zheng_size, zheng_kw }) {
  const zheng_where = zheng_kw ? 'WHERE (zheng_name LIKE ? OR zheng_slug LIKE ?)' : '';
  const zheng_params = zheng_kw ? [`%${zheng_kw}%`, `%${zheng_kw}%`] : [];

  const zheng_total_rows = await zheng_query(
    `SELECT COUNT(*) AS total FROM zheng_category ${zheng_where}`,
    zheng_params
  );
  const zheng_offset = (zheng_page - 1) * zheng_size;
  const zheng_list = await zheng_query(
    `SELECT zheng_id AS id,
            zheng_name AS name,
            zheng_slug AS slug,
            zheng_intro AS intro,
            zheng_cover AS cover,
            zheng_sort AS sort
       FROM zheng_category ${zheng_where}
      ORDER BY zheng_sort ASC, zheng_id ASC
      LIMIT ${zheng_size} OFFSET ${zheng_offset}`,
    zheng_params
  );
  return { total: zheng_total_rows[0].total, list: zheng_list };
}

async function zheng_get_category_by_id(zheng_id) {
  const zheng_rows = await zheng_query(
    `SELECT zheng_id AS id,
            zheng_name AS name,
            zheng_slug AS slug,
            zheng_intro AS intro,
            zheng_cover AS cover,
            zheng_sort AS sort
       FROM zheng_category
      WHERE zheng_id = ?`,
    [zheng_id]
  );
  return zheng_rows[0] || null;
}

async function zheng_create_category({ zheng_name, zheng_slug, zheng_intro, zheng_cover, zheng_sort }) {
  const [zheng_result] = await zheng_pool.execute(
    `INSERT INTO zheng_category (zheng_name, zheng_slug, zheng_intro, zheng_cover, zheng_sort)
     VALUES (?, ?, ?, ?, ?)`,
    [zheng_name, zheng_slug, zheng_intro, zheng_cover, zheng_sort]
  );
  return zheng_result.insertId;
}

async function zheng_update_category(zheng_id, { zheng_name, zheng_slug, zheng_intro, zheng_cover, zheng_sort }) {
  const [zheng_result] = await zheng_pool.execute(
    `UPDATE zheng_category
        SET zheng_name = ?, zheng_slug = ?, zheng_intro = ?, zheng_cover = ?, zheng_sort = ?
      WHERE zheng_id = ?`,
    [zheng_name, zheng_slug, zheng_intro, zheng_cover, zheng_sort, zheng_id]
  );
  return zheng_result.affectedRows;
}

async function zheng_delete_category(zheng_id) {
  const [zheng_result] = await zheng_pool.execute('DELETE FROM zheng_category WHERE zheng_id = ?', [zheng_id]);
  return zheng_result.affectedRows;
}

module.exports = {
  zheng_get_category_list,
  zheng_admin_get_category_page,
  zheng_get_category_by_id,
  zheng_create_category,
  zheng_update_category,
  zheng_delete_category
};

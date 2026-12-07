/**
 * 姓名：郑雯迪 | 学号：24001010525 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 文件说明：收藏数据访问层（Model），含收藏列表、收藏状态判断与切换写入。
 */
const { zheng_query, zheng_pool } = require('./zheng_db');
const { zheng_split_tags } = require('./zheng_tea_model');

// 查询某个用户的收藏茶品列表
async function zheng_get_favorite_list(zheng_user_id) {
  const zheng_rows = await zheng_query(
    `SELECT f.zheng_id AS favoriteId,
            f.zheng_created_time AS favoriteTime,
            t.zheng_id AS id,
            t.zheng_title AS title,
            t.zheng_subtitle AS subtitle,
            t.zheng_summary AS summary,
            t.zheng_category_id AS categoryId,
            c.zheng_name AS categoryName,
            t.zheng_cover AS cover,
            t.zheng_tags AS tags,
            t.zheng_views AS views,
            t.zheng_publish_time AS publishTime
       FROM zheng_favorite f
       JOIN zheng_tea t ON t.zheng_id = f.zheng_tea_id
       JOIN zheng_category c ON c.zheng_id = t.zheng_category_id
      WHERE f.zheng_user_id = ?
      ORDER BY f.zheng_created_time DESC, f.zheng_id DESC`,
    [zheng_user_id]
  );
  return zheng_rows.map((zheng_row) => ({
    ...zheng_row,
    tags: zheng_split_tags(zheng_row.tags)
  }));
}

async function zheng_find_favorite(zheng_user_id, zheng_tea_id) {
  const zheng_rows = await zheng_query(
    'SELECT zheng_id AS id FROM zheng_favorite WHERE zheng_user_id = ? AND zheng_tea_id = ?',
    [zheng_user_id, zheng_tea_id]
  );
  return zheng_rows[0] || null;
}

async function zheng_add_favorite(zheng_user_id, zheng_tea_id) {
  await zheng_pool.execute(
    'INSERT INTO zheng_favorite (zheng_user_id, zheng_tea_id) VALUES (?, ?)',
    [zheng_user_id, zheng_tea_id]
  );
}

async function zheng_remove_favorite(zheng_user_id, zheng_tea_id) {
  await zheng_pool.execute(
    'DELETE FROM zheng_favorite WHERE zheng_user_id = ? AND zheng_tea_id = ?',
    [zheng_user_id, zheng_tea_id]
  );
}

module.exports = {
  zheng_get_favorite_list,
  zheng_find_favorite,
  zheng_add_favorite,
  zheng_remove_favorite
};

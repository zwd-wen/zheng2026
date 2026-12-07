/**
 * 姓名：郑雯迪 | 学号：24001010525 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 文件说明：茶品数据访问层（Model），含分页、详情、搜索、推荐候选与后台增删改查。
 */
const { zheng_query, zheng_pool } = require('./zheng_db');

// 标签字符串转数组
function zheng_split_tags(zheng_tags) {
  return String(zheng_tags || '')
    .split(',')
    .map((zheng_item) => zheng_item.trim())
    .filter(Boolean);
}

// 统一时间格式，兼容 Date、ISO 字符串与 YYYY-MM-DD HH:mm:ss
function zheng_to_datetime(zheng_value) {
  if (!zheng_value) {
    const zheng_now = new Date();
    const zheng_pad = (zheng_num) => String(zheng_num).padStart(2, '0');
    return `${zheng_now.getFullYear()}-${zheng_pad(zheng_now.getMonth() + 1)}-${zheng_pad(zheng_now.getDate())} ` +
      `${zheng_pad(zheng_now.getHours())}:${zheng_pad(zheng_now.getMinutes())}:${zheng_pad(zheng_now.getSeconds())}`;
  }
  if (zheng_value instanceof Date) {
    return zheng_to_datetime(zheng_value.toISOString());
  }
  if (String(zheng_value).includes('T')) {
    const zheng_date = new Date(zheng_value);
    if (!Number.isNaN(zheng_date.getTime())) {
      const zheng_pad = (zheng_num) => String(zheng_num).padStart(2, '0');
      return `${zheng_date.getFullYear()}-${zheng_pad(zheng_date.getMonth() + 1)}-${zheng_pad(zheng_date.getDate())} ` +
        `${zheng_pad(zheng_date.getHours())}:${zheng_pad(zheng_date.getMinutes())}:${zheng_pad(zheng_date.getSeconds())}`;
    }
  }
  return String(zheng_value);
}

// 列表项字段映射
function zheng_map_tea_row(zheng_row) {
  return {
    id: zheng_row.id,
    title: zheng_row.title,
    subtitle: zheng_row.subtitle,
    summary: zheng_row.summary,
    categoryId: zheng_row.categoryId,
    categoryName: zheng_row.categoryName,
    cover: zheng_row.cover,
    tags: zheng_split_tags(zheng_row.tags),
    views: zheng_row.views,
    publishTime: zheng_row.publishTime
  };
}

const ZHENG_TEA_FIELDS = `t.zheng_id AS id,
            t.zheng_title AS title,
            t.zheng_subtitle AS subtitle,
            t.zheng_summary AS summary,
            t.zheng_category_id AS categoryId,
            c.zheng_name AS categoryName,
            t.zheng_cover AS cover,
            t.zheng_tags AS tags,
            t.zheng_views AS views,
            t.zheng_publish_time AS publishTime`;

// 前台分页查询茶品，可按分类与关键词过滤
async function zheng_get_tea_page({ zheng_page, zheng_size, zheng_category_id, zheng_kw }) {
  const zheng_conditions = [];
  const zheng_params = [];
  if (zheng_category_id) {
    zheng_conditions.push('t.zheng_category_id = ?');
    zheng_params.push(zheng_category_id);
  }
  if (zheng_kw) {
    zheng_conditions.push('(t.zheng_title LIKE ? OR t.zheng_summary LIKE ? OR t.zheng_tags LIKE ?)');
    zheng_params.push(`%${zheng_kw}%`, `%${zheng_kw}%`, `%${zheng_kw}%`);
  }
  const zheng_where = zheng_conditions.length ? `WHERE ${zheng_conditions.join(' AND ')}` : '';

  const zheng_total_rows = await zheng_query(
    `SELECT COUNT(*) AS total FROM zheng_tea t ${zheng_where}`,
    zheng_params
  );
  const zheng_offset = (zheng_page - 1) * zheng_size;
  const zheng_rows = await zheng_query(
    `SELECT ${ZHENG_TEA_FIELDS}
       FROM zheng_tea t
       JOIN zheng_category c ON c.zheng_id = t.zheng_category_id
       ${zheng_where}
      ORDER BY t.zheng_publish_time DESC, t.zheng_id DESC
      LIMIT ${zheng_size} OFFSET ${zheng_offset}`,
    zheng_params
  );
  return { total: zheng_total_rows[0].total, list: zheng_rows.map(zheng_map_tea_row) };
}

// 茶品详情，含正文与所属分类
async function zheng_get_tea_detail(zheng_id) {
  const zheng_rows = await zheng_query(
    `SELECT ${ZHENG_TEA_FIELDS},
            t.zheng_content AS content
       FROM zheng_tea t
       JOIN zheng_category c ON c.zheng_id = t.zheng_category_id
      WHERE t.zheng_id = ?`,
    [zheng_id]
  );
  if (!zheng_rows.length) return null;
  const zheng_row = zheng_rows[0];
  return {
    ...zheng_map_tea_row(zheng_row),
    content: zheng_row.content,
    category: { id: zheng_row.categoryId, name: zheng_row.categoryName }
  };
}

// 关键词模糊搜索，限制条数
async function zheng_search_tea(zheng_kw, zheng_limit = 20) {
  const zheng_rows = await zheng_query(
    `SELECT ${ZHENG_TEA_FIELDS}
       FROM zheng_tea t
       JOIN zheng_category c ON c.zheng_id = t.zheng_category_id
      WHERE t.zheng_title LIKE ? OR t.zheng_summary LIKE ? OR t.zheng_tags LIKE ?
      ORDER BY t.zheng_publish_time DESC, t.zheng_id DESC
      LIMIT ${zheng_limit}`,
    [`%${zheng_kw}%`, `%${zheng_kw}%`, `%${zheng_kw}%`]
  );
  return zheng_rows.map(zheng_map_tea_row);
}

// 推荐候选集，排除当前茶品
async function zheng_get_recommend_candidates(zheng_exclude_id) {
  const zheng_params = [];
  let zheng_where = '';
  if (zheng_exclude_id) {
    zheng_where = 'WHERE t.zheng_id <> ?';
    zheng_params.push(zheng_exclude_id);
  }
  const zheng_rows = await zheng_query(
    `SELECT ${ZHENG_TEA_FIELDS}
       FROM zheng_tea t
       JOIN zheng_category c ON c.zheng_id = t.zheng_category_id
       ${zheng_where}
      ORDER BY t.zheng_publish_time DESC`,
    zheng_params
  );
  return zheng_rows.map(zheng_map_tea_row);
}

// 后台分页查询，含正文便于编辑
async function zheng_admin_get_tea_page({ zheng_page, zheng_size, zheng_kw }) {
  const zheng_where = zheng_kw
    ? 'WHERE (t.zheng_title LIKE ? OR t.zheng_summary LIKE ? OR t.zheng_tags LIKE ?)'
    : '';
  const zheng_params = zheng_kw ? [`%${zheng_kw}%`, `%${zheng_kw}%`, `%${zheng_kw}%`] : [];
  const zheng_total_rows = await zheng_query(
    `SELECT COUNT(*) AS total FROM zheng_tea t ${zheng_where}`,
    zheng_params
  );
  const zheng_offset = (zheng_page - 1) * zheng_size;
  const zheng_rows = await zheng_query(
    `SELECT ${ZHENG_TEA_FIELDS},
            t.zheng_content AS content
       FROM zheng_tea t
       JOIN zheng_category c ON c.zheng_id = t.zheng_category_id
       ${zheng_where}
      ORDER BY t.zheng_publish_time DESC, t.zheng_id DESC
      LIMIT ${zheng_size} OFFSET ${zheng_offset}`,
    zheng_params
  );
  return {
    total: zheng_total_rows[0].total,
    list: zheng_rows.map((zheng_row) => ({
      ...zheng_map_tea_row(zheng_row),
      content: zheng_row.content
    }))
  };
}

async function zheng_create_tea({
  zheng_category_id,
  zheng_title,
  zheng_subtitle,
  zheng_summary,
  zheng_content,
  zheng_tags,
  zheng_cover,
  zheng_views,
  zheng_publish_time
}) {
  const [zheng_result] = await zheng_pool.execute(
    `INSERT INTO zheng_tea
       (zheng_category_id, zheng_title, zheng_subtitle, zheng_summary, zheng_content, zheng_tags, zheng_cover, zheng_views, zheng_publish_time)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      zheng_category_id,
      zheng_title,
      zheng_subtitle,
      zheng_summary,
      zheng_content,
      zheng_tags,
      zheng_cover,
      zheng_views,
      zheng_to_datetime(zheng_publish_time)
    ]
  );
  return zheng_result.insertId;
}

async function zheng_update_tea(zheng_id, zheng_data) {
  const [zheng_result] = await zheng_pool.execute(
    `UPDATE zheng_tea
        SET zheng_category_id = ?, zheng_title = ?, zheng_subtitle = ?, zheng_summary = ?,
            zheng_content = ?, zheng_tags = ?, zheng_cover = ?, zheng_views = ?, zheng_publish_time = ?
      WHERE zheng_id = ?`,
    [
      zheng_data.zheng_category_id,
      zheng_data.zheng_title,
      zheng_data.zheng_subtitle,
      zheng_data.zheng_summary,
      zheng_data.zheng_content,
      zheng_data.zheng_tags,
      zheng_data.zheng_cover,
      zheng_data.zheng_views,
      zheng_to_datetime(zheng_data.zheng_publish_time),
      zheng_id
    ]
  );
  return zheng_result.affectedRows;
}

async function zheng_delete_tea(zheng_id) {
  const [zheng_result] = await zheng_pool.execute('DELETE FROM zheng_tea WHERE zheng_id = ?', [zheng_id]);
  return zheng_result.affectedRows;
}

module.exports = {
  zheng_split_tags,
  zheng_to_datetime,
  zheng_get_tea_page,
  zheng_get_tea_detail,
  zheng_search_tea,
  zheng_get_recommend_candidates,
  zheng_admin_get_tea_page,
  zheng_create_tea,
  zheng_update_tea,
  zheng_delete_tea
};

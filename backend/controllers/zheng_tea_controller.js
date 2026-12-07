/**
 * 姓名：郑雯迪 | 学号：24001010525 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 文件说明：茶品控制器，含分页列表、详情、搜索、标签相似度推荐与后台增删改查。
 */
const zheng_tea_model = require('../models/zheng_tea_model');
const zheng_category_model = require('../models/zheng_category_model');
const {
  zheng_parse_paging,
  zheng_is_blank,
  zheng_to_positive_int,
  zheng_normalize_tags
} = require('../utils/zheng_common');

// GET /api/tea/list
async function zheng_list_teas(zheng_req, zheng_res) {
  try {
    const { zheng_page, zheng_size } = zheng_parse_paging(zheng_req.query, 8);
    const zheng_category_id = zheng_to_positive_int(zheng_req.query.categoryId, 0);
    const zheng_kw = (zheng_req.query.kw || '').trim();
    const { total, list } = await zheng_tea_model.zheng_get_tea_page({
      zheng_page,
      zheng_size,
      zheng_category_id,
      zheng_kw
    });
    zheng_res.json({
      code: 0,
      msg: '获取茶品列表成功',
      data: {
        page: zheng_page,
        size: zheng_size,
        total,
        totalPages: Math.ceil(total / zheng_size) || 0,
        list
      }
    });
  } catch (zheng_err) {
    console.error('[茶品列表] 查询失败：', zheng_err.message);
    zheng_res.json({ code: 1, msg: '获取茶品列表失败，请稍后重试', data: null });
  }
}

// GET /api/tea/detail?id=
async function zheng_get_tea_detail(zheng_req, zheng_res) {
  try {
    const zheng_id = zheng_to_positive_int(zheng_req.query.id, 0);
    if (!zheng_id) {
      return zheng_res.json({ code: 1, msg: '请提供合法的茶品 ID', data: null });
    }
    const zheng_detail = await zheng_tea_model.zheng_get_tea_detail(zheng_id);
    if (!zheng_detail) {
      return zheng_res.json({ code: 1, msg: '茶品不存在或已下架', data: null });
    }
    zheng_res.json({ code: 0, msg: '获取茶品详情成功', data: zheng_detail });
  } catch (zheng_err) {
    console.error('[茶品详情] 查询失败：', zheng_err.message);
    zheng_res.json({ code: 1, msg: '获取茶品详情失败，请稍后重试', data: null });
  }
}

// GET /api/tea/search?kw=
async function zheng_search_teas(zheng_req, zheng_res) {
  try {
    const zheng_kw = (zheng_req.query.kw || '').trim();
    if (!zheng_kw) {
      return zheng_res.json({ code: 1, msg: '请输入搜索关键词', data: null });
    }
    const zheng_list = await zheng_tea_model.zheng_search_tea(zheng_kw, 20);
    zheng_res.json({ code: 0, msg: '搜索完成', data: { kw: zheng_kw, total: zheng_list.length, list: zheng_list } });
  } catch (zheng_err) {
    console.error('[茶品搜索] 查询失败：', zheng_err.message);
    zheng_res.json({ code: 1, msg: '搜索失败，请稍后重试', data: null });
  }
}

// 二进制标签集合的余弦相似度
function zheng_cosine_similarity(zheng_tags_a, zheng_tags_b) {
  if (!zheng_tags_a.length || !zheng_tags_b.length) return 0;
  const zheng_set_b = new Set(zheng_tags_b);
  let zheng_dot = 0;
  zheng_tags_a.forEach((zheng_tag) => {
    if (zheng_set_b.has(zheng_tag)) zheng_dot += 1;
  });
  return zheng_dot / (Math.sqrt(zheng_tags_a.length) * Math.sqrt(zheng_tags_b.length));
}

// 30 天内线性衰减的时效性得分
function zheng_freshness_score(zheng_publish_time) {
  const zheng_days = (Date.now() - new Date(zheng_publish_time).getTime()) / 86400000;
  if (zheng_days <= 0) return 1;
  if (zheng_days >= 30) return 0;
  return 1 - zheng_days / 30;
}

// GET /api/tea/recommend?tags=a,b&excludeId=&limit=6
async function zheng_recommend_teas(zheng_req, zheng_res) {
  try {
    const zheng_raw_tags = Array.isArray(zheng_req.query.tags)
      ? zheng_req.query.tags.join(',')
      : String(zheng_req.query.tags || '');
    const zheng_tags = zheng_raw_tags
      .split(',')
      .map((zheng_tag) => zheng_tag.trim())
      .filter(Boolean);
    const zheng_exclude_id = zheng_to_positive_int(zheng_req.query.excludeId, 0);
    const zheng_limit = Math.min(zheng_to_positive_int(zheng_req.query.limit, 6), 20);

    const zheng_candidates = await zheng_tea_model.zheng_get_recommend_candidates(zheng_exclude_id);
    const zheng_scored = zheng_candidates.map((zheng_tea) => {
      const zheng_shared = zheng_tea.tags.filter((zheng_tag) => zheng_tags.includes(zheng_tag));
      const zheng_similarity = zheng_cosine_similarity(zheng_tags, zheng_tea.tags);
      const zheng_freshness = zheng_freshness_score(zheng_tea.publishTime);
      const zheng_score = zheng_similarity * 0.85 + zheng_freshness * 0.15;
      return {
        id: zheng_tea.id,
        title: zheng_tea.title,
        summary: zheng_tea.summary,
        cover: zheng_tea.cover,
        tags: zheng_tea.tags,
        reason: zheng_shared.length
          ? `因为你关注了：${zheng_shared.slice(0, 2).join('、')}`
          : `为你精选的${zheng_tea.categoryName}茶品`,
        score: Number(zheng_score.toFixed(3))
      };
    });

    zheng_scored.sort((zheng_a, zheng_b) => zheng_b.score - zheng_a.score);
    zheng_res.json({
      code: 0,
      msg: '获取推荐茶品成功',
      data: { tags: zheng_tags, list: zheng_scored.slice(0, zheng_limit) }
    });
  } catch (zheng_err) {
    console.error('[茶品推荐] 计算失败：', zheng_err.message);
    zheng_res.json({ code: 1, msg: '获取推荐茶品失败，请稍后重试', data: null });
  }
}

// GET /api/admin/tea/list
async function zheng_admin_list_teas(zheng_req, zheng_res) {
  try {
    const { zheng_page, zheng_size } = zheng_parse_paging(zheng_req.query, 10);
    const zheng_kw = (zheng_req.query.kw || '').trim();
    const { total, list } = await zheng_tea_model.zheng_admin_get_tea_page({ zheng_page, zheng_size, zheng_kw });
    zheng_res.json({
      code: 0,
      msg: '获取茶品列表成功',
      data: {
        page: zheng_page,
        size: zheng_size,
        total,
        totalPages: Math.ceil(total / zheng_size) || 0,
        list
      }
    });
  } catch (zheng_err) {
    console.error('[后台茶品列表] 查询失败：', zheng_err.message);
    zheng_res.json({ code: 1, msg: '获取茶品列表失败，请稍后重试', data: null });
  }
}

// 校验茶品表单基础字段，返回错误提示或 null
function zheng_validate_tea(zheng_data) {
  if (zheng_is_blank(zheng_data.zheng_title)) return '请填写茶品名称';
  if (String(zheng_data.zheng_title).trim().length > 120) return '茶品名称不能超过 120 个字符';
  if (!zheng_data.zheng_category_id) return '请选择所属分类';
  if (!zheng_data.zheng_category_exist) return '所属分类不存在，请重新选择';
  if (String(zheng_data.zheng_summary || '').length > 500) return '茶品简介不能超过 500 个字符';
  if (String(zheng_data.zheng_tags || '').length > 200) return '标签总长度不能超过 200 个字符';
  return null;
}

// 组装入库字段
function zheng_build_tea_data(zheng_body) {
  return {
    zheng_category_id: zheng_to_positive_int(zheng_body.categoryId, 0),
    zheng_title: String(zheng_body.title || '').trim(),
    zheng_subtitle: String(zheng_body.subtitle || '').trim(),
    zheng_summary: String(zheng_body.summary || '').trim(),
    zheng_content: String(zheng_body.content || '').trim(),
    zheng_tags: zheng_normalize_tags(zheng_body.tags),
    zheng_cover: String(zheng_body.cover || '').trim(),
    zheng_views: Math.max(Number.parseInt(zheng_body.views, 10) || 0, 0),
    zheng_publish_time: zheng_body.publishTime
  };
}

// POST /api/admin/tea
async function zheng_admin_create_tea(zheng_req, zheng_res) {
  try {
    const zheng_data = zheng_build_tea_data(zheng_req.body || {});
    zheng_data.zheng_category_exist = zheng_data.zheng_category_id
      ? await zheng_category_model.zheng_get_category_by_id(zheng_data.zheng_category_id)
      : null;
    const zheng_error = zheng_validate_tea(zheng_data);
    if (zheng_error) {
      return zheng_res.json({ code: 1, msg: zheng_error, data: null });
    }
    const zheng_id = await zheng_tea_model.zheng_create_tea(zheng_data);
    zheng_res.json({ code: 0, msg: '新增茶品成功', data: { id: zheng_id } });
  } catch (zheng_err) {
    console.error('[后台茶品新增] 失败：', zheng_err.message);
    zheng_res.json({ code: 1, msg: '新增茶品失败，请稍后重试', data: null });
  }
}

// PUT /api/admin/tea/:id
async function zheng_admin_update_tea(zheng_req, zheng_res) {
  try {
    const zheng_id = zheng_to_positive_int(zheng_req.params.id, 0);
    if (!zheng_id) {
      return zheng_res.json({ code: 1, msg: '茶品 ID 不合法', data: null });
    }
    const zheng_exist = await zheng_tea_model.zheng_get_tea_detail(zheng_id);
    if (!zheng_exist) {
      return zheng_res.json({ code: 1, msg: '茶品不存在', data: null });
    }
    const zheng_body = zheng_req.body || {};
    const zheng_merged = zheng_build_tea_data({
      categoryId: zheng_body.categoryId !== undefined ? zheng_body.categoryId : zheng_exist.categoryId,
      title: zheng_body.title !== undefined ? zheng_body.title : zheng_exist.title,
      subtitle: zheng_body.subtitle !== undefined ? zheng_body.subtitle : zheng_exist.subtitle,
      summary: zheng_body.summary !== undefined ? zheng_body.summary : zheng_exist.summary,
      content: zheng_body.content !== undefined ? zheng_body.content : zheng_exist.content,
      tags: zheng_body.tags !== undefined ? zheng_body.tags : zheng_exist.tags,
      cover: zheng_body.cover !== undefined ? zheng_body.cover : zheng_exist.cover,
      views: zheng_body.views !== undefined ? zheng_body.views : zheng_exist.views,
      publishTime: zheng_body.publishTime !== undefined ? zheng_body.publishTime : zheng_exist.publishTime
    });
    zheng_merged.zheng_category_exist = await zheng_category_model.zheng_get_category_by_id(zheng_merged.zheng_category_id);
    const zheng_error = zheng_validate_tea(zheng_merged);
    if (zheng_error) {
      return zheng_res.json({ code: 1, msg: zheng_error, data: null });
    }
    const zheng_affected = await zheng_tea_model.zheng_update_tea(zheng_id, zheng_merged);
    zheng_res.json({
      code: 0,
      msg: zheng_affected ? '修改茶品成功' : '茶品内容未发生变化',
      data: { id: zheng_id }
    });
  } catch (zheng_err) {
    console.error('[后台茶品修改] 失败：', zheng_err.message);
    zheng_res.json({ code: 1, msg: '修改茶品失败，请稍后重试', data: null });
  }
}

// DELETE /api/admin/tea/:id
async function zheng_admin_delete_tea(zheng_req, zheng_res) {
  try {
    const zheng_id = zheng_to_positive_int(zheng_req.params.id, 0);
    if (!zheng_id) {
      return zheng_res.json({ code: 1, msg: '茶品 ID 不合法', data: null });
    }
    const zheng_exist = await zheng_tea_model.zheng_get_tea_detail(zheng_id);
    if (!zheng_exist) {
      return zheng_res.json({ code: 1, msg: '茶品不存在或已被删除', data: null });
    }
    const zheng_affected = await zheng_tea_model.zheng_delete_tea(zheng_id);
    zheng_res.json({
      code: 0,
      msg: zheng_affected ? '删除茶品成功' : '茶品不存在或已被删除',
      data: { id: zheng_id }
    });
  } catch (zheng_err) {
    console.error('[后台茶品删除] 失败：', zheng_err.message);
    zheng_res.json({ code: 1, msg: '删除茶品失败，请稍后重试', data: null });
  }
}

module.exports = {
  zheng_list_teas,
  zheng_get_tea_detail,
  zheng_search_teas,
  zheng_recommend_teas,
  zheng_admin_list_teas,
  zheng_admin_create_tea,
  zheng_admin_update_tea,
  zheng_admin_delete_tea
};

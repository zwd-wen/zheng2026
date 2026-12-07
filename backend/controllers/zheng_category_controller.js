/**
 * 姓名：郑雯迪 | 学号：24001010525 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 文件说明：茶分类控制器，含前台分类列表与后台分类增删改查。
 */
const zheng_category_model = require('../models/zheng_category_model');
const { zheng_parse_paging, zheng_is_blank, zheng_to_positive_int } = require('../utils/zheng_common');

// GET /api/category/list
async function zheng_list_categories(zheng_req, zheng_res) {
  try {
    const zheng_list = await zheng_category_model.zheng_get_category_list();
    zheng_res.json({ code: 0, msg: '获取分类列表成功', data: { list: zheng_list } });
  } catch (zheng_err) {
    console.error('[分类列表] 查询失败：', zheng_err.message);
    zheng_res.json({ code: 1, msg: '获取分类列表失败，请稍后重试', data: null });
  }
}

// GET /api/admin/category/list
async function zheng_admin_list_categories(zheng_req, zheng_res) {
  try {
    const { zheng_page, zheng_size } = zheng_parse_paging(zheng_req.query, 10);
    const zheng_kw = (zheng_req.query.kw || '').trim();
    const { total, list } = await zheng_category_model.zheng_admin_get_category_page({
      zheng_page,
      zheng_size,
      zheng_kw
    });
    zheng_res.json({
      code: 0,
      msg: '获取分类列表成功',
      data: {
        page: zheng_page,
        size: zheng_size,
        total,
        totalPages: Math.ceil(total / zheng_size) || 0,
        list
      }
    });
  } catch (zheng_err) {
    console.error('[后台分类列表] 查询失败：', zheng_err.message);
    zheng_res.json({ code: 1, msg: '获取分类列表失败，请稍后重试', data: null });
  }
}

// 校验分类表单，返回错误提示或 null
function zheng_validate_category(zheng_body) {
  if (zheng_is_blank(zheng_body.name)) return '请填写分类名称';
  if (zheng_is_blank(zheng_body.slug)) return '请填写分类标识（slug）';
  if (String(zheng_body.name).trim().length > 30) return '分类名称不能超过 30 个字符';
  if (String(zheng_body.slug).trim().length > 50) return '分类标识不能超过 50 个字符';
  return null;
}

// POST /api/admin/category
async function zheng_admin_create_category(zheng_req, zheng_res) {
  try {
    const zheng_body = zheng_req.body || {};
    const zheng_error = zheng_validate_category(zheng_body);
    if (zheng_error) {
      return zheng_res.json({ code: 1, msg: zheng_error, data: null });
    }
    const zheng_id = await zheng_category_model.zheng_create_category({
      zheng_name: String(zheng_body.name).trim(),
      zheng_slug: String(zheng_body.slug).trim(),
      zheng_intro: String(zheng_body.intro || '').trim(),
      zheng_cover: String(zheng_body.cover || '').trim(),
      zheng_sort: zheng_to_positive_int(zheng_body.sort, 0)
    });
    zheng_res.json({ code: 0, msg: '新增分类成功', data: { id: zheng_id } });
  } catch (zheng_err) {
    console.error('[后台分类新增] 失败：', zheng_err.message);
    const zheng_dup = zheng_err.code === 'ER_DUP_ENTRY';
    zheng_res.json({ code: 1, msg: zheng_dup ? '分类标识已存在，请更换' : '新增分类失败，请稍后重试', data: null });
  }
}

// PUT /api/admin/category/:id
async function zheng_admin_update_category(zheng_req, zheng_res) {
  try {
    const zheng_id = zheng_to_positive_int(zheng_req.params.id, 0);
    if (!zheng_id) {
      return zheng_res.json({ code: 1, msg: '分类 ID 不合法', data: null });
    }
    const zheng_exist = await zheng_category_model.zheng_get_category_by_id(zheng_id);
    if (!zheng_exist) {
      return zheng_res.json({ code: 1, msg: '分类不存在', data: null });
    }
    const zheng_body = zheng_req.body || {};
    const zheng_merged = {
      name: zheng_body.name !== undefined ? zheng_body.name : zheng_exist.name,
      slug: zheng_body.slug !== undefined ? zheng_body.slug : zheng_exist.slug
    };
    const zheng_error = zheng_validate_category(zheng_merged);
    if (zheng_error) {
      return zheng_res.json({ code: 1, msg: zheng_error, data: null });
    }
    const zheng_affected = await zheng_category_model.zheng_update_category(zheng_id, {
      zheng_name: String(zheng_merged.name).trim(),
      zheng_slug: String(zheng_merged.slug).trim(),
      zheng_intro: String(zheng_body.intro !== undefined ? zheng_body.intro : zheng_exist.intro).trim(),
      zheng_cover: String(zheng_body.cover !== undefined ? zheng_body.cover : zheng_exist.cover).trim(),
      zheng_sort: zheng_body.sort !== undefined ? zheng_to_positive_int(zheng_body.sort, 0) : zheng_exist.sort
    });
    zheng_res.json({
      code: 0,
      msg: zheng_affected ? '修改分类成功' : '分类内容未发生变化',
      data: { id: zheng_id }
    });
  } catch (zheng_err) {
    console.error('[后台分类修改] 失败：', zheng_err.message);
    const zheng_dup = zheng_err.code === 'ER_DUP_ENTRY';
    zheng_res.json({ code: 1, msg: zheng_dup ? '分类标识已存在，请更换' : '修改分类失败，请稍后重试', data: null });
  }
}

// DELETE /api/admin/category/:id
async function zheng_admin_delete_category(zheng_req, zheng_res) {
  try {
    const zheng_id = zheng_to_positive_int(zheng_req.params.id, 0);
    if (!zheng_id) {
      return zheng_res.json({ code: 1, msg: '分类 ID 不合法', data: null });
    }
    const zheng_exist = await zheng_category_model.zheng_get_category_by_id(zheng_id);
    if (!zheng_exist) {
      return zheng_res.json({ code: 1, msg: '分类不存在或已被删除', data: null });
    }
    const zheng_affected = await zheng_category_model.zheng_delete_category(zheng_id);
    zheng_res.json({
      code: 0,
      msg: zheng_affected ? '删除分类成功，该分类下的茶品已一并移除' : '分类不存在或已被删除',
      data: { id: zheng_id }
    });
  } catch (zheng_err) {
    console.error('[后台分类删除] 失败：', zheng_err.message);
    zheng_res.json({ code: 1, msg: '删除分类失败，请稍后重试', data: null });
  }
}

module.exports = {
  zheng_list_categories,
  zheng_admin_list_categories,
  zheng_admin_create_category,
  zheng_admin_update_category,
  zheng_admin_delete_category
};

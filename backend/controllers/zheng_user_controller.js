/**
 * 姓名：郑雯迪 | 学号：24001010525 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 文件说明：用户控制器，含注册、登录、个人资料与后台用户增删改查。
 */
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const zheng_user_model = require('../models/zheng_user_model');
const { zheng_parse_paging, zheng_is_blank, zheng_to_positive_int } = require('../utils/zheng_common');

const ZHENG_EMAIL_REG = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// 校验注册/新增用户的公共字段
function zheng_validate_user_form({ zheng_username, zheng_email, zheng_password, zheng_need_password }) {
  if (zheng_is_blank(zheng_username)) return '请填写用户名';
  if (String(zheng_username).trim().length > 50) return '用户名不能超过 50 个字符';
  if (zheng_is_blank(zheng_email)) return '请填写邮箱';
  if (!ZHENG_EMAIL_REG.test(String(zheng_email).trim())) return '邮箱格式不正确';
  if (String(zheng_email).trim().length > 100) return '邮箱不能超过 100 个字符';
  if (zheng_need_password || zheng_password) {
    if (zheng_is_blank(zheng_password)) return '请填写密码';
    if (String(zheng_password).length < 6) return '密码长度不能少于 6 位';
    if (String(zheng_password).length > 50) return '密码长度不能超过 50 位';
  }
  return null;
}

function zheng_sign_token(zheng_user) {
  return jwt.sign(
    { id: zheng_user.id, username: zheng_user.username, role: zheng_user.role },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );
}

// POST /api/user/register
async function zheng_register(zheng_req, zheng_res) {
  try {
    const zheng_body = zheng_req.body || {};
    const zheng_error = zheng_validate_user_form({
      zheng_username: zheng_body.username,
      zheng_email: zheng_body.email,
      zheng_password: zheng_body.password,
      zheng_need_password: true
    });
    if (zheng_error) {
      return zheng_res.json({ code: 1, msg: zheng_error, data: null });
    }

    const zheng_username = String(zheng_body.username).trim();
    const zheng_email = String(zheng_body.email).trim();
    if (await zheng_user_model.zheng_find_user_by_username(zheng_username)) {
      return zheng_res.json({ code: 1, msg: '用户名已被注册，请更换', data: null });
    }
    if (await zheng_user_model.zheng_find_user_by_email(zheng_email)) {
      return zheng_res.json({ code: 1, msg: '邮箱已被注册，请更换', data: null });
    }

    const zheng_hash = bcrypt.hashSync(String(zheng_body.password), 10);
    const zheng_id = await zheng_user_model.zheng_create_user({
      zheng_username,
      zheng_email,
      zheng_password: zheng_hash,
      zheng_role: 'user'
    });
    const zheng_user = await zheng_user_model.zheng_find_user_by_id(zheng_id);
    zheng_res.json({ code: 0, msg: '注册成功，请登录', data: { user: zheng_user } });
  } catch (zheng_err) {
    console.error('[用户注册] 失败：', zheng_err.message);
    zheng_res.json({ code: 1, msg: '注册失败，请稍后重试', data: null });
  }
}

// POST /api/user/login
async function zheng_login(zheng_req, zheng_res) {
  try {
    const zheng_body = zheng_req.body || {};
    if (zheng_is_blank(zheng_body.username) || zheng_is_blank(zheng_body.password)) {
      return zheng_res.json({ code: 1, msg: '请填写用户名和密码', data: null });
    }
    if (!process.env.JWT_SECRET) {
      return zheng_res.json({ code: 1, msg: '服务端未配置 JWT_SECRET，暂时无法登录', data: null });
    }

    const zheng_user = await zheng_user_model.zheng_find_user_by_username(String(zheng_body.username).trim());
    if (!zheng_user || !bcrypt.compareSync(String(zheng_body.password), zheng_user.password)) {
      return zheng_res.json({ code: 1, msg: '用户名或密码错误', data: null });
    }

    const zheng_token = zheng_sign_token(zheng_user);
    zheng_res.json({
      code: 0,
      msg: '登录成功',
      data: {
        token: zheng_token,
        user: {
          id: zheng_user.id,
          username: zheng_user.username,
          email: zheng_user.email,
          role: zheng_user.role
        }
      }
    });
  } catch (zheng_err) {
    console.error('[用户登录] 失败：', zheng_err.message);
    zheng_res.json({ code: 1, msg: '登录失败，请稍后重试', data: null });
  }
}

// GET /api/user/profile
async function zheng_get_profile(zheng_req, zheng_res) {
  try {
    const zheng_user = await zheng_user_model.zheng_find_user_by_id(zheng_req.zheng_user.id);
    if (!zheng_user) {
      return zheng_res.status(401).json({ code: 401, msg: '用户不存在，请重新登录', data: null });
    }
    zheng_res.json({ code: 0, msg: '获取个人资料成功', data: { user: zheng_user } });
  } catch (zheng_err) {
    console.error('[个人资料] 查询失败：', zheng_err.message);
    zheng_res.json({ code: 1, msg: '获取个人资料失败，请稍后重试', data: null });
  }
}

// GET /api/admin/user/list
async function zheng_admin_list_users(zheng_req, zheng_res) {
  try {
    const { zheng_page, zheng_size } = zheng_parse_paging(zheng_req.query, 10);
    const zheng_kw = (zheng_req.query.kw || '').trim();
    const { total, list } = await zheng_user_model.zheng_admin_get_user_page({ zheng_page, zheng_size, zheng_kw });
    zheng_res.json({
      code: 0,
      msg: '获取用户列表成功',
      data: {
        page: zheng_page,
        size: zheng_size,
        total,
        totalPages: Math.ceil(total / zheng_size) || 0,
        list
      }
    });
  } catch (zheng_err) {
    console.error('[后台用户列表] 查询失败：', zheng_err.message);
    zheng_res.json({ code: 1, msg: '获取用户列表失败，请稍后重试', data: null });
  }
}

// POST /api/admin/user
async function zheng_admin_create_user(zheng_req, zheng_res) {
  try {
    const zheng_body = zheng_req.body || {};
    const zheng_error = zheng_validate_user_form({
      zheng_username: zheng_body.username,
      zheng_email: zheng_body.email,
      zheng_password: zheng_body.password,
      zheng_need_password: true
    });
    if (zheng_error) {
      return zheng_res.json({ code: 1, msg: zheng_error, data: null });
    }
    const zheng_role = zheng_body.role === 'admin' ? 'admin' : 'user';
    const zheng_username = String(zheng_body.username).trim();
    const zheng_email = String(zheng_body.email).trim();
    if (await zheng_user_model.zheng_find_user_by_username(zheng_username)) {
      return zheng_res.json({ code: 1, msg: '用户名已存在，请更换', data: null });
    }
    if (await zheng_user_model.zheng_find_user_by_email(zheng_email)) {
      return zheng_res.json({ code: 1, msg: '邮箱已存在，请更换', data: null });
    }
    const zheng_id = await zheng_user_model.zheng_create_user({
      zheng_username,
      zheng_email,
      zheng_password: bcrypt.hashSync(String(zheng_body.password), 10),
      zheng_role
    });
    zheng_res.json({ code: 0, msg: '新增用户成功', data: { id: zheng_id } });
  } catch (zheng_err) {
    console.error('[后台用户新增] 失败：', zheng_err.message);
    zheng_res.json({ code: 1, msg: '新增用户失败，请稍后重试', data: null });
  }
}

// PUT /api/admin/user/:id
async function zheng_admin_update_user(zheng_req, zheng_res) {
  try {
    const zheng_id = zheng_to_positive_int(zheng_req.params.id, 0);
    if (!zheng_id) {
      return zheng_res.json({ code: 1, msg: '用户 ID 不合法', data: null });
    }
    const zheng_exist = await zheng_user_model.zheng_find_user_by_id(zheng_id);
    if (!zheng_exist) {
      return zheng_res.json({ code: 1, msg: '用户不存在', data: null });
    }

    const zheng_body = zheng_req.body || {};
    const zheng_username = String(zheng_body.username !== undefined ? zheng_body.username : zheng_exist.username).trim();
    const zheng_email = String(zheng_body.email !== undefined ? zheng_body.email : zheng_exist.email).trim();
    const zheng_error = zheng_validate_user_form({
      zheng_username,
      zheng_email,
      zheng_password: zheng_body.password,
      zheng_need_password: false
    });
    if (zheng_error) {
      return zheng_res.json({ code: 1, msg: zheng_error, data: null });
    }

    const zheng_same_name = await zheng_user_model.zheng_find_user_by_username(zheng_username);
    if (zheng_same_name && zheng_same_name.id !== zheng_id) {
      return zheng_res.json({ code: 1, msg: '用户名已被其他用户使用', data: null });
    }
    const zheng_same_email = await zheng_user_model.zheng_find_user_by_email(zheng_email);
    if (zheng_same_email && zheng_same_email.id !== zheng_id) {
      return zheng_res.json({ code: 1, msg: '邮箱已被其他用户使用', data: null });
    }

    const zheng_password = zheng_body.password
      ? bcrypt.hashSync(String(zheng_body.password), 10)
      : await zheng_user_model.zheng_get_user_password(zheng_id);
    const zheng_role = zheng_body.role !== undefined
      ? (zheng_body.role === 'admin' ? 'admin' : 'user')
      : zheng_exist.role;

    const zheng_affected = await zheng_user_model.zheng_update_user(zheng_id, {
      zheng_username,
      zheng_email,
      zheng_password,
      zheng_role
    });
    zheng_res.json({
      code: 0,
      msg: zheng_affected ? '修改用户成功' : '用户内容未发生变化',
      data: { id: zheng_id }
    });
  } catch (zheng_err) {
    console.error('[后台用户修改] 失败：', zheng_err.message);
    zheng_res.json({ code: 1, msg: '修改用户失败，请稍后重试', data: null });
  }
}

// DELETE /api/admin/user/:id
async function zheng_admin_delete_user(zheng_req, zheng_res) {
  try {
    const zheng_id = zheng_to_positive_int(zheng_req.params.id, 0);
    if (!zheng_id) {
      return zheng_res.json({ code: 1, msg: '用户 ID 不合法', data: null });
    }
    if (zheng_id === zheng_req.zheng_user.id) {
      return zheng_res.json({ code: 1, msg: '不能删除当前登录的账号', data: null });
    }
    const zheng_exist = await zheng_user_model.zheng_find_user_by_id(zheng_id);
    if (!zheng_exist) {
      return zheng_res.json({ code: 1, msg: '用户不存在或已被删除', data: null });
    }
    if (zheng_exist.role === 'admin') {
      return zheng_res.json({ code: 1, msg: '不能删除管理员账号', data: null });
    }
    const zheng_affected = await zheng_user_model.zheng_delete_user(zheng_id);
    zheng_res.json({
      code: 0,
      msg: zheng_affected ? '删除用户成功' : '用户不存在或已被删除',
      data: { id: zheng_id }
    });
  } catch (zheng_err) {
    console.error('[后台用户删除] 失败：', zheng_err.message);
    zheng_res.json({ code: 1, msg: '删除用户失败，请稍后重试', data: null });
  }
}

module.exports = {
  zheng_register,
  zheng_login,
  zheng_get_profile,
  zheng_admin_list_users,
  zheng_admin_create_user,
  zheng_admin_update_user,
  zheng_admin_delete_user
};

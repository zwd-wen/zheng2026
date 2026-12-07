/**
 * 姓名：郑雯迪 | 学号：24001010525 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 文件说明：JWT 鉴权中间件，requireAuth 校验登录状态，requireAdmin 在登录基础上校验管理员角色。
 */
const jwt = require('jsonwebtoken');

// 校验请求头中的 Bearer Token，解析成功后挂载到 req.zheng_user
function zheng_require_auth(zheng_req, zheng_res, zheng_next) {
  const zheng_header = zheng_req.headers.authorization || '';
  const zheng_matched = zheng_header.match(/^Bearer\s+(.+)$/i);
  if (!zheng_matched) {
    return zheng_res.status(401).json({ code: 401, msg: '未登录或登录已过期，请先登录', data: null });
  }
  try {
    const zheng_payload = jwt.verify(zheng_matched[1], process.env.JWT_SECRET);
    zheng_req.zheng_user = {
      id: zheng_payload.id,
      username: zheng_payload.username,
      role: zheng_payload.role
    };
    zheng_next();
  } catch (zheng_err) {
    return zheng_res.status(401).json({ code: 401, msg: '登录凭证无效或已过期，请重新登录', data: null });
  }
}

// 在登录校验之后追加管理员角色校验
function zheng_require_admin(zheng_req, zheng_res, zheng_next) {
  zheng_require_auth(zheng_req, zheng_res, () => {
    if (!zheng_req.zheng_user || zheng_req.zheng_user.role !== 'admin') {
      return zheng_res.status(403).json({ code: 403, msg: '无权限，仅管理员可执行该操作', data: null });
    }
    zheng_next();
  });
}

module.exports = {
  zheng_require_auth,
  zheng_require_admin
};

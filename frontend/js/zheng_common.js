/**
 * 姓名：郑雯迪 | 学号：24001010525 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 文件说明：PC 端公共脚本，提供登录态存取、统一接口请求、日期格式化与顶部导航初始化
 */
(function () {
  'use strict';

  var ZHENG_TOKEN_KEY = 'zheng_token';
  var ZHENG_USER_KEY = 'zheng_user';

  // 读取 token
  function zheng_get_token() {
    try {
      return localStorage.getItem(ZHENG_TOKEN_KEY) || '';
    } catch (zheng_err) {
      console.error('[茶韵] 读取登录凭证失败：', zheng_err);
      return '';
    }
  }

  // 写入 token 与用户信息
  function zheng_set_token(zheng_token, zheng_user) {
    try {
      if (zheng_token) {
        localStorage.setItem(ZHENG_TOKEN_KEY, zheng_token);
      }
      if (zheng_user) {
        localStorage.setItem(ZHENG_USER_KEY, JSON.stringify(zheng_user));
      }
    } catch (zheng_err) {
      console.error('[茶韵] 保存登录凭证失败：', zheng_err);
    }
  }

  // 读取用户信息
  function zheng_get_user() {
    try {
      var zheng_raw = localStorage.getItem(ZHENG_USER_KEY);
      return zheng_raw ? JSON.parse(zheng_raw) : null;
    } catch (zheng_err) {
      console.error('[茶韵] 解析用户信息失败：', zheng_err);
      return null;
    }
  }

  // 清除登录态
  function zheng_clear_token() {
    try {
      localStorage.removeItem(ZHENG_TOKEN_KEY);
      localStorage.removeItem(ZHENG_USER_KEY);
    } catch (zheng_err) {
      console.error('[茶韵] 清除登录态失败：', zheng_err);
    }
  }

  // 拼接 /api 前缀
  function zheng_build_api_url(zheng_path) {
    var zheng_value = String(zheng_path || '');
    if (/^https?:\/\//i.test(zheng_value) || zheng_value.indexOf('/api/') === 0 || zheng_value === '/api') {
      return zheng_value;
    }
    return '/api' + (zheng_value.charAt(0) === '/' ? zheng_value : '/' + zheng_value);
  }

  /**
   * 统一接口请求：自动带 token、JSON 请求体、控制台输出
   * HTTP 401 时清除登录态并抛出带 401 标识的错误
   */
  async function zheng_api(zheng_path, zheng_options) {
    var zheng_opt = zheng_options || {};
    var zheng_url = zheng_build_api_url(zheng_path);
    var zheng_headers = new Headers(zheng_opt.headers || {});
    var zheng_token = zheng_get_token();
    var zheng_body = zheng_opt.body;

    if (zheng_token && !zheng_headers.has('Authorization')) {
      zheng_headers.set('Authorization', 'Bearer ' + zheng_token);
    }
    if (zheng_body && typeof zheng_body === 'object' && !(zheng_body instanceof FormData) && !(zheng_body instanceof URLSearchParams)) {
      if (!zheng_headers.has('Content-Type')) {
        zheng_headers.set('Content-Type', 'application/json');
      }
      zheng_body = JSON.stringify(zheng_body);
    }

    var zheng_response;
    try {
      zheng_response = await fetch(zheng_url, {
        method: zheng_opt.method || 'GET',
        headers: zheng_headers,
        body: zheng_body,
        mode: zheng_opt.mode || 'cors',
        credentials: zheng_opt.credentials || 'same-origin'
      });
    } catch (zheng_err) {
      console.error('[茶韵] 接口请求失败：', zheng_url, zheng_err);
      throw zheng_err;
    }

    var zheng_text = await zheng_response.text();
    var zheng_data = null;
    if (zheng_text) {
      try {
        zheng_data = JSON.parse(zheng_text);
      } catch (zheng_parse_err) {
        zheng_data = { code: zheng_response.status, msg: '响应不是合法 JSON', data: zheng_text };
        console.error('[茶韵] 响应解析失败：', zheng_url, zheng_parse_err, zheng_text);
      }
    }

    if (zheng_response.status === 401) {
      zheng_clear_token();
      console.error('[茶韵] 登录态失效：', zheng_url, zheng_data);
      var zheng_auth_error = new Error((zheng_data && zheng_data.msg) || '未登录或登录已过期，请先登录');
      zheng_auth_error.status = 401;
      zheng_auth_error.code = 401;
      throw zheng_auth_error;
    }

    if (!zheng_response.ok) {
      console.error('[茶韵] 接口异常：', zheng_url, zheng_response.status, zheng_data);
    } else {
      console.log('[茶韵] 接口返回：', zheng_url, zheng_data);
    }

    return zheng_data;
  }

  // 在 zheng_api 基础上校验业务 code
  async function zheng_request(zheng_path, zheng_options) {
    var zheng_data = await zheng_api(zheng_path, zheng_options);
    if (!zheng_data || zheng_data.code !== 0) {
      var zheng_msg = (zheng_data && zheng_data.msg) || '请求失败，请稍后重试';
      console.error('[茶韵] 业务处理失败：', zheng_path, zheng_msg, zheng_data);
      throw new Error(zheng_msg);
    }
    return zheng_data;
  }

  // 日期格式化：默认 YYYY-MM-DD，第二个参数为 true 时附带时:分
  function zheng_format_date(zheng_value, zheng_with_time) {
    if (zheng_value === null || zheng_value === undefined || zheng_value === '') {
      return '';
    }
    var zheng_date = zheng_value instanceof Date
      ? zheng_value
      : new Date(String(zheng_value).replace(/-/g, '/'));
    if (isNaN(zheng_date.getTime())) {
      return String(zheng_value).slice(0, 10);
    }
    var zheng_pad = function (zheng_num) {
      return String(zheng_num).padStart(2, '0');
    };
    var zheng_result = zheng_date.getFullYear() + '-' +
      zheng_pad(zheng_date.getMonth() + 1) + '-' +
      zheng_pad(zheng_date.getDate());
    if (zheng_with_time) {
      zheng_result += ' ' + zheng_pad(zheng_date.getHours()) + ':' + zheng_pad(zheng_date.getMinutes());
    }
    return zheng_result;
  }

  // 顶部导航：高亮当前页、刷新登录状态
  function zheng_init_topbar() {
    var zheng_path = window.location.pathname || '';
    var zheng_file = zheng_path.split('/').pop() || 'index.html';
    var zheng_key = zheng_file.replace(/\.html?$/i, '');
    if (zheng_key === 'detail') {
      zheng_key = 'list';
    }

    var zheng_links = document.querySelectorAll('[data-nav]');
    Array.prototype.forEach.call(zheng_links, function (zheng_link) {
      if (zheng_link.getAttribute('data-nav') === zheng_key) {
        zheng_link.classList.add('is-active');
        zheng_link.setAttribute('aria-current', 'page');
      }
    });

    var zheng_user_el = document.getElementById('zheng_nav_user');
    if (!zheng_user_el) {
      return;
    }
    var zheng_token = zheng_get_token();
    var zheng_user = zheng_get_user();
    if (zheng_token && zheng_user && zheng_user.username) {
      zheng_user_el.textContent = zheng_user.username;
      zheng_user_el.href = 'profile.html';
      zheng_user_el.title = '进入个人中心';
      zheng_user_el.classList.add('is-logged');
    } else {
      zheng_user_el.textContent = '未登录';
      zheng_user_el.href = 'login.html';
      zheng_user_el.title = '前往登录';
      zheng_user_el.classList.remove('is-logged');
    }
  }

  // 暴露到全局，便于各页面直接调用
  window.zheng_get_token = zheng_get_token;
  window.zheng_set_token = zheng_set_token;
  window.zheng_get_user = zheng_get_user;
  window.zheng_clear_token = zheng_clear_token;
  window.zheng_api = zheng_api;
  window.zheng_request = zheng_request;
  window.zheng_format_date = zheng_format_date;
  window.zheng_init_topbar = zheng_init_topbar;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', zheng_init_topbar);
  } else {
    zheng_init_topbar();
  }
})();

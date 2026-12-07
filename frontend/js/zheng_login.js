/**
 * 姓名：郑雯迪 | 学号：24001010525 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 文件说明：登录页脚本，前端校验用户名与密码，调用 /api/user/login，按角色跳转并输出接口数据
 */
(function () {
  'use strict';

  var ZHENG_USERNAME_REG = /^[A-Za-z0-9_\u4e00-\u9fa5.-]{3,20}$/;
  var ZHENG_REDIRECT_REG = /^[A-Za-z0-9_-]+\.html(\?[A-Za-z0-9_=&%.-]*)?$/;

  var zheng_form = document.getElementById('zheng_login_form');
  var zheng_username_input = document.getElementById('zheng_login_username');
  var zheng_password_input = document.getElementById('zheng_login_password');
  var zheng_username_err = document.getElementById('zheng_login_username_err');
  var zheng_password_err = document.getElementById('zheng_login_password_err');
  var zheng_alert = document.getElementById('zheng_login_alert');
  var zheng_submit = document.getElementById('zheng_login_submit');
  var zheng_notice = document.getElementById('zheng_login_notice');

  if (!zheng_form) return;

  // 读取地址栏中的回跳地址，仅允许站内 HTML 页面
  function zheng_get_redirect() {
    var zheng_match = window.location.search.match(/[?&]redirect=([^&]*)/);
    if (!zheng_match) return '';
    var zheng_value = '';
    try {
      zheng_value = decodeURIComponent(zheng_match[1]);
    } catch (zheng_err) {
      console.error('[茶韵] 回跳地址解析失败：', zheng_err);
      return '';
    }
    if (ZHENG_REDIRECT_REG.test(zheng_value)) {
      return zheng_value;
    }
    console.warn('[茶韵] 忽略非法的回跳地址：', zheng_value);
    return '';
  }

  // 显示字段错误
  function zheng_set_field_error(zheng_input, zheng_tip, zheng_message) {
    zheng_tip.textContent = zheng_message || '';
    if (zheng_message) {
      zheng_input.classList.add('is-invalid');
      zheng_input.setAttribute('aria-invalid', 'true');
    } else {
      zheng_input.classList.remove('is-invalid');
      zheng_input.removeAttribute('aria-invalid');
    }
  }

  // 显示表单级提示
  function zheng_show_alert(zheng_message, zheng_is_ok) {
    if (!zheng_alert) return;
    zheng_alert.textContent = zheng_message || '';
    zheng_alert.classList.toggle('zheng_auth_alert--ok', !!zheng_is_ok);
    zheng_alert.hidden = !zheng_message;
  }

  // 按钮 loading 态
  function zheng_set_loading(zheng_loading) {
    if (!zheng_submit) return;
    zheng_submit.disabled = zheng_loading;
    zheng_submit.textContent = zheng_loading ? '登录中…' : '登录';
  }

  function zheng_validate_username() {
    var zheng_value = zheng_username_input.value.trim();
    if (!zheng_value) {
      zheng_set_field_error(zheng_username_input, zheng_username_err, '请输入用户名');
      return false;
    }
    if (!ZHENG_USERNAME_REG.test(zheng_value)) {
      zheng_set_field_error(zheng_username_input, zheng_username_err, '用户名需为 3-20 位中文、字母、数字、_ . - 组成');
      return false;
    }
    zheng_set_field_error(zheng_username_input, zheng_username_err, '');
    return true;
  }

  function zheng_validate_password() {
    var zheng_value = zheng_password_input.value;
    if (!zheng_value) {
      zheng_set_field_error(zheng_password_input, zheng_password_err, '请输入密码');
      return false;
    }
    if (zheng_value.length < 6) {
      zheng_set_field_error(zheng_password_input, zheng_password_err, '密码长度不能少于 6 位');
      return false;
    }
    zheng_set_field_error(zheng_password_input, zheng_password_err, '');
    return true;
  }

  // 未登录时给出提示，已登录时展示快捷入口
  function zheng_render_notice() {
    var zheng_token = window.zheng_get_token();
    var zheng_user = window.zheng_get_user();

    if (!zheng_token || !zheng_user || !zheng_user.username) {
      var zheng_redirect = zheng_get_redirect();
      if (zheng_redirect && zheng_notice) {
        zheng_notice.textContent = '你访问的页面需要登录，请先登录后再继续。';
        zheng_notice.hidden = false;
      }
      return;
    }
    if (!zheng_notice) return;

    zheng_notice.textContent = '';
    var zheng_role = zheng_user.role === 'admin' ? '管理员' : '普通用户';
    zheng_notice.appendChild(document.createTextNode('当前已登录：' + zheng_user.username + '（' + zheng_role + '）'));
    var zheng_redirect = zheng_get_redirect();
    var zheng_link = document.createElement('a');
    zheng_link.textContent = zheng_redirect
      ? '继续访问'
      : (zheng_user.role === 'admin' ? '进入后台管理' : '进入个人中心');
    zheng_link.href = zheng_redirect || (zheng_user.role === 'admin' ? 'admin/index.html' : 'profile.html');
    zheng_notice.appendChild(zheng_link);
    zheng_notice.hidden = false;
  }

  async function zheng_submit_login(zheng_event) {
    zheng_event.preventDefault();
    zheng_show_alert('', false);

    var zheng_name_ok = zheng_validate_username();
    var zheng_password_ok = zheng_validate_password();
    if (!zheng_name_ok || !zheng_password_ok) {
      zheng_show_alert('请先修正表单中标记的问题', false);
      return;
    }

    var zheng_payload = {
      username: zheng_username_input.value.trim(),
      password: zheng_password_input.value
    };

    zheng_set_loading(true);
    try {
      var zheng_res = await window.zheng_request('/user/login', {
        method: 'POST',
        body: zheng_payload
      });
      console.log('[茶韵] 登录接口返回数据：', zheng_res);

      var zheng_data = zheng_res.data || {};
      var zheng_token = zheng_data.token;
      var zheng_user = zheng_data.user;
      if (!zheng_token || !zheng_user) {
        throw new Error('登录返回数据不完整，请稍后重试');
      }

      window.zheng_set_token(zheng_token, zheng_user);
      window.zheng_init_topbar();

      var zheng_role = zheng_user.role === 'admin' ? '管理员' : '普通用户';
      zheng_show_alert('登录成功，欢迎回来，' + zheng_user.username + '（' + zheng_role + '）。', true);

      var zheng_target = zheng_get_redirect() || (zheng_user.role === 'admin' ? 'admin/index.html' : 'index.html');
      console.log('[茶韵] 登录成功，准备跳转：', zheng_target, '用户信息：', zheng_user);
      setTimeout(function () {
        window.location.href = zheng_target;
      }, 600);
    } catch (zheng_err) {
      console.error('[茶韵] 登录失败：', zheng_err);
      zheng_show_alert(zheng_err.message || '登录失败，请确认后端服务已启动', false);
      zheng_set_loading(false);
      zheng_password_input.focus();
      zheng_password_input.select();
    }
  }

  zheng_username_input.addEventListener('input', function () {
    zheng_set_field_error(zheng_username_input, zheng_username_err, '');
    zheng_show_alert('', false);
  });

  zheng_password_input.addEventListener('input', function () {
    zheng_set_field_error(zheng_password_input, zheng_password_err, '');
    zheng_show_alert('', false);
  });

  zheng_form.addEventListener('submit', zheng_submit_login);

  zheng_render_notice();
  console.log('[茶韵] 登录页初始化完成，回跳地址：', zheng_get_redirect() || '（默认）');
})();

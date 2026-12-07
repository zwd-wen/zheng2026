/**
 * 姓名：郑雯迪 | 学号：24001010525 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 文件说明：注册页脚本，校验用户名 / 邮箱 / 密码 / 确认密码，调用 /api/user/register 并在成功后跳转登录页
 */
(function () {
  'use strict';

  var ZHENG_USERNAME_REG = /^[A-Za-z0-9_\u4e00-\u9fa5.-]{3,20}$/;
  var ZHENG_EMAIL_REG = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  var zheng_form = document.getElementById('zheng_register_form');
  var zheng_username_input = document.getElementById('zheng_register_username');
  var zheng_email_input = document.getElementById('zheng_register_email');
  var zheng_password_input = document.getElementById('zheng_register_password');
  var zheng_confirm_input = document.getElementById('zheng_register_confirm');
  var zheng_username_err = document.getElementById('zheng_register_username_err');
  var zheng_email_err = document.getElementById('zheng_register_email_err');
  var zheng_password_err = document.getElementById('zheng_register_password_err');
  var zheng_confirm_err = document.getElementById('zheng_register_confirm_err');
  var zheng_alert = document.getElementById('zheng_register_alert');
  var zheng_submit = document.getElementById('zheng_register_submit');

  if (!zheng_form) return;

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

  function zheng_show_alert(zheng_message, zheng_is_ok) {
    if (!zheng_alert) return;
    zheng_alert.textContent = zheng_message || '';
    zheng_alert.classList.toggle('zheng_auth_alert--ok', !!zheng_is_ok);
    zheng_alert.hidden = !zheng_message;
  }

  function zheng_set_loading(zheng_loading) {
    if (!zheng_submit) return;
    zheng_submit.disabled = zheng_loading;
    zheng_submit.textContent = zheng_loading ? '注册中…' : '注册';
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

  function zheng_validate_email() {
    var zheng_value = zheng_email_input.value.trim();
    if (!zheng_value) {
      zheng_set_field_error(zheng_email_input, zheng_email_err, '请输入邮箱');
      return false;
    }
    if (!ZHENG_EMAIL_REG.test(zheng_value)) {
      zheng_set_field_error(zheng_email_input, zheng_email_err, '邮箱格式不正确，例如 tea@example.com');
      return false;
    }
    zheng_set_field_error(zheng_email_input, zheng_email_err, '');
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

  function zheng_validate_confirm() {
    var zheng_value = zheng_confirm_input.value;
    if (!zheng_value) {
      zheng_set_field_error(zheng_confirm_input, zheng_confirm_err, '请再次输入密码');
      return false;
    }
    if (zheng_value !== zheng_password_input.value) {
      zheng_set_field_error(zheng_confirm_input, zheng_confirm_err, '两次输入的密码不一致');
      return false;
    }
    zheng_set_field_error(zheng_confirm_input, zheng_confirm_err, '');
    return true;
  }

  async function zheng_submit_register(zheng_event) {
    zheng_event.preventDefault();
    zheng_show_alert('', false);

    var zheng_name_ok = zheng_validate_username();
    var zheng_email_ok = zheng_validate_email();
    var zheng_password_ok = zheng_validate_password();
    var zheng_confirm_ok = zheng_validate_confirm();
    if (!zheng_name_ok || !zheng_email_ok || !zheng_password_ok || !zheng_confirm_ok) {
      zheng_show_alert('请先修正表单中标记的问题', false);
      return;
    }

    var zheng_payload = {
      username: zheng_username_input.value.trim(),
      email: zheng_email_input.value.trim(),
      password: zheng_password_input.value
    };

    zheng_set_loading(true);
    try {
      var zheng_res = await window.zheng_request('/user/register', {
        method: 'POST',
        body: zheng_payload
      });
      console.log('[茶韵] 注册接口返回数据：', zheng_res);

      var zheng_user = (zheng_res.data && zheng_res.data.user) || zheng_res.data || {};
      var zheng_name = zheng_user.username || zheng_payload.username;
      zheng_show_alert('注册成功：' + zheng_name + '，2 秒后自动前往登录页…', true);
      zheng_form.querySelectorAll('input, button').forEach(function (zheng_el) {
        zheng_el.disabled = true;
      });
      setTimeout(function () {
        window.location.href = 'login.html';
      }, 2000);
    } catch (zheng_err) {
      console.error('[茶韵] 注册失败：', zheng_err);
      zheng_show_alert(zheng_err.message || '注册失败，请确认后端服务已启动', false);
      zheng_set_loading(false);
    }
  }

  zheng_username_input.addEventListener('input', function () {
    zheng_set_field_error(zheng_username_input, zheng_username_err, '');
    zheng_show_alert('', false);
  });

  zheng_email_input.addEventListener('input', function () {
    zheng_set_field_error(zheng_email_input, zheng_email_err, '');
    zheng_show_alert('', false);
  });

  zheng_password_input.addEventListener('input', function () {
    zheng_set_field_error(zheng_password_input, zheng_password_err, '');
    if (zheng_confirm_input.value) {
      zheng_validate_confirm();
    }
    zheng_show_alert('', false);
  });

  zheng_confirm_input.addEventListener('input', function () {
    zheng_set_field_error(zheng_confirm_input, zheng_confirm_err, '');
    zheng_show_alert('', false);
  });

  zheng_form.addEventListener('submit', zheng_submit_register);

  console.log('[茶韵] 注册页初始化完成');
})();

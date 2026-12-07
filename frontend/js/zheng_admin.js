/**
 * 姓名：郑雯迪 | 学号：24001010525 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 文件说明：后台公共脚本，提供登录态存取、带 Token 的接口请求、管理员鉴权守卫、菜单高亮、
 *          轻提示、确认框、通用表单弹窗、分页渲染与搜索防抖
 */
(function () {
  'use strict';

  var ZHENG_TOKEN_KEY = 'zheng_token';
  var ZHENG_USER_KEY = 'zheng_user';
  var ZHENG_FLASH_KEY = 'zheng_admin_flash';
  var zheng_is_redirecting = false;

  /* ---------------- 登录态存取 ---------------- */
  function zheng_admin_get_token() {
    try {
      return localStorage.getItem(ZHENG_TOKEN_KEY) || '';
    } catch (zheng_err) {
      console.error('[后台] 读取登录凭证失败：', zheng_err);
      return '';
    }
  }

  function zheng_admin_get_user() {
    try {
      var zheng_raw = localStorage.getItem(ZHENG_USER_KEY);
      return zheng_raw ? JSON.parse(zheng_raw) : null;
    } catch (zheng_err) {
      console.error('[后台] 解析用户信息失败：', zheng_err);
      return null;
    }
  }

  function zheng_admin_save_login(zheng_token, zheng_user) {
    try {
      if (zheng_token) {
        localStorage.setItem(ZHENG_TOKEN_KEY, zheng_token);
      }
      if (zheng_user) {
        localStorage.setItem(ZHENG_USER_KEY, JSON.stringify(zheng_user));
      }
    } catch (zheng_err) {
      console.error('[后台] 保存登录态失败：', zheng_err);
    }
  }

  function zheng_admin_clear_login() {
    try {
      localStorage.removeItem(ZHENG_TOKEN_KEY);
      localStorage.removeItem(ZHENG_USER_KEY);
    } catch (zheng_err) {
      console.error('[后台] 清除登录态失败：', zheng_err);
    }
  }

  // 携带一次性提示跳转登录页
  function zheng_admin_go_login(zheng_message) {
    if (zheng_is_redirecting) {
      return;
    }
    zheng_is_redirecting = true;
    if (zheng_message) {
      try {
        sessionStorage.setItem(ZHENG_FLASH_KEY, zheng_message);
      } catch (zheng_err) {
        console.error('[后台] 写入提示信息失败：', zheng_err);
      }
    }
    window.location.replace('login.html');
  }

  // 读取并清除登录页的一次性提示
  function zheng_admin_consume_flash() {
    try {
      var zheng_message = sessionStorage.getItem(ZHENG_FLASH_KEY) || '';
      if (zheng_message) {
        sessionStorage.removeItem(ZHENG_FLASH_KEY);
      }
      return zheng_message;
    } catch (zheng_err) {
      console.error('[后台] 读取提示信息失败：', zheng_err);
      return '';
    }
  }

  // 鉴权守卫：未登录或非管理员一律回登录页
  function zheng_admin_guard() {
    var zheng_token = zheng_admin_get_token();
    var zheng_user = zheng_admin_get_user();
    if (!zheng_token || !zheng_user) {
      console.warn('[后台] 未检测到管理员登录态，跳转登录页');
      zheng_admin_clear_login();
      zheng_admin_go_login('请先使用管理员账号登录');
      return null;
    }
    if (zheng_user.role !== 'admin') {
      console.warn('[后台] 当前账号不是管理员：', zheng_user.username);
      zheng_admin_clear_login();
      zheng_admin_go_login('当前账号无管理员权限，请使用管理员账号登录');
      return null;
    }
    return zheng_user;
  }

  /* ---------------- 接口请求 ---------------- */
  function zheng_admin_build_url(zheng_path) {
    var zheng_value = String(zheng_path || '');
    if (/^https?:\/\//i.test(zheng_value) || zheng_value.indexOf('/api/') === 0) {
      return zheng_value;
    }
    return '/api' + (zheng_value.charAt(0) === '/' ? zheng_value : '/' + zheng_value);
  }

  /**
   * 统一后台请求：自动携带 Authorization，HTTP 401/403 清除登录态并跳登录页，
   * 业务 code 非 0 时抛出带 msg 的错误
   */
  async function zheng_admin_request(zheng_path, zheng_options) {
    var zheng_opt = zheng_options || {};
    var zheng_url = zheng_admin_build_url(zheng_path);
    var zheng_headers = new Headers(zheng_opt.headers || {});
    var zheng_token = zheng_admin_get_token();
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
        mode: 'cors',
        credentials: 'same-origin'
      });
    } catch (zheng_err) {
      console.error('[后台] 接口请求失败：', zheng_url, zheng_err);
      throw new Error('无法连接服务器，请确认后端已启动（端口 525）');
    }

    var zheng_text = await zheng_response.text();
    var zheng_data = null;
    if (zheng_text) {
      try {
        zheng_data = JSON.parse(zheng_text);
      } catch (zheng_parse_err) {
        zheng_data = { code: -1, msg: '响应不是合法 JSON', data: zheng_text };
        console.error('[后台] 响应解析失败：', zheng_url, zheng_parse_err, zheng_text);
      }
    }

    if (zheng_response.status === 401 || zheng_response.status === 403) {
      console.error('[后台] 鉴权失败：', zheng_url, zheng_response.status, zheng_data);
      zheng_admin_clear_login();
      zheng_admin_go_login(
        zheng_response.status === 403
          ? '当前账号无管理员权限，请重新登录'
          : '登录已失效，请重新登录'
      );
      var zheng_auth_error = new Error((zheng_data && zheng_data.msg) || '登录已失效，请重新登录');
      zheng_auth_error.status = zheng_response.status;
      throw zheng_auth_error;
    }

    if (!zheng_response.ok) {
      console.error('[后台] 接口异常：', zheng_url, zheng_response.status, zheng_data);
      throw new Error((zheng_data && zheng_data.msg) || '服务器响应异常（' + zheng_response.status + '）');
    }

    console.log('[后台] 接口返回：', zheng_url, zheng_data);

    if (!zheng_data || zheng_data.code !== 0) {
      var zheng_msg = (zheng_data && zheng_data.msg) || '请求失败，请稍后重试';
      console.error('[后台] 业务处理失败：', zheng_url, zheng_msg, zheng_data);
      var zheng_biz_error = new Error(zheng_msg);
      zheng_biz_error.code = zheng_data ? zheng_data.code : -1;
      throw zheng_biz_error;
    }

    return zheng_data;
  }

  /* ---------------- 通用工具 ---------------- */
  function zheng_admin_escape(zheng_value) {
    return String(zheng_value === null || zheng_value === undefined ? '' : zheng_value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function zheng_admin_pad(zheng_num) {
    return String(zheng_num).padStart(2, '0');
  }

  // 日期格式化：默认 YYYY-MM-DD，第二个参数为 true 时附带时:分
  function zheng_admin_format_datetime(zheng_value, zheng_with_time) {
    if (zheng_value === null || zheng_value === undefined || zheng_value === '') {
      return '—';
    }
    var zheng_date = zheng_value instanceof Date ? zheng_value : new Date(zheng_value);
    if (isNaN(zheng_date.getTime())) {
      var zheng_fallback = String(zheng_value).replace('T', ' ');
      return zheng_with_time ? zheng_fallback.slice(0, 16) : zheng_fallback.slice(0, 10);
    }
    var zheng_result = zheng_date.getFullYear() + '-' +
      zheng_admin_pad(zheng_date.getMonth() + 1) + '-' +
      zheng_admin_pad(zheng_date.getDate());
    if (zheng_with_time) {
      zheng_result += ' ' + zheng_admin_pad(zheng_date.getHours()) + ':' + zheng_admin_pad(zheng_date.getMinutes());
    }
    return zheng_result;
  }

  // 转为 datetime-local 输入框需要的 YYYY-MM-DDTHH:mm
  function zheng_admin_to_datetime_local(zheng_value) {
    if (!zheng_value) {
      return '';
    }
    var zheng_date = zheng_value instanceof Date ? zheng_value : new Date(zheng_value);
    if (isNaN(zheng_date.getTime())) {
      return String(zheng_value).replace(' ', 'T').slice(0, 16);
    }
    return zheng_date.getFullYear() + '-' +
      zheng_admin_pad(zheng_date.getMonth() + 1) + '-' +
      zheng_admin_pad(zheng_date.getDate()) + 'T' +
      zheng_admin_pad(zheng_date.getHours()) + ':' +
      zheng_admin_pad(zheng_date.getMinutes());
  }

  // 封面地址：站内绝对路径保持原样，相对路径按 admin 目录补 ../
  function zheng_admin_cover_url(zheng_value) {
    var zheng_path = String(zheng_value || '').trim();
    if (!zheng_path) {
      return '';
    }
    if (/^(https?:)?\/\//i.test(zheng_path) || zheng_path.charAt(0) === '/') {
      return zheng_path;
    }
    return '../' + zheng_path.replace(/^\.\//, '');
  }

  function zheng_admin_debounce(zheng_fn, zheng_wait) {
    var zheng_timer = null;
    var zheng_delay = zheng_wait || 400;
    return function () {
      var zheng_args = arguments;
      var zheng_context = this;
      if (zheng_timer) {
        clearTimeout(zheng_timer);
      }
      zheng_timer = setTimeout(function () {
        zheng_fn.apply(zheng_context, zheng_args);
      }, zheng_delay);
    };
  }

  /* ---------------- 轻提示 ---------------- */
  function zheng_admin_toast(zheng_message, zheng_type) {
    var zheng_stack = document.getElementById('zheng_toast_stack');
    if (!zheng_stack) {
      zheng_stack = document.createElement('div');
      zheng_stack.id = 'zheng_toast_stack';
      zheng_stack.className = 'zheng_toast_stack';
      document.body.appendChild(zheng_stack);
    }
    while (zheng_stack.children.length >= 4) {
      zheng_stack.removeChild(zheng_stack.firstChild);
    }
    var zheng_item = document.createElement('div');
    zheng_item.className = 'zheng_toast' + (zheng_type === 'error' ? ' zheng_toast--error' : zheng_type === 'info' ? ' zheng_toast--info' : '');
    var zheng_dot = document.createElement('span');
    zheng_dot.className = 'zheng_toast_dot';
    var zheng_text = document.createElement('span');
    zheng_text.className = 'zheng_toast_text';
    zheng_text.textContent = zheng_message;
    zheng_item.appendChild(zheng_dot);
    zheng_item.appendChild(zheng_text);
    zheng_stack.appendChild(zheng_item);
    setTimeout(function () {
      zheng_item.classList.add('is-leaving');
      setTimeout(function () {
        if (zheng_item.parentNode) {
          zheng_item.parentNode.removeChild(zheng_item);
        }
      }, 260);
    }, 3000);
  }

  /* ---------------- 确认框 ---------------- */
  function zheng_admin_confirm(zheng_options) {
    var zheng_opt = zheng_options || {};
    return new Promise(function (zheng_resolve) {
      var zheng_mask = document.createElement('div');
      zheng_mask.className = 'zheng_admin_mask';
      var zheng_card = document.createElement('div');
      zheng_card.className = 'zheng_confirm';
      zheng_card.setAttribute('role', 'alertdialog');
      zheng_card.setAttribute('aria-modal', 'true');

      var zheng_title = document.createElement('h3');
      zheng_title.className = 'zheng_confirm_title';
      zheng_title.textContent = zheng_opt.title || '操作确认';
      var zheng_text = document.createElement('p');
      zheng_text.className = 'zheng_confirm_text';
      zheng_text.textContent = zheng_opt.message || '确定执行该操作吗？';

      var zheng_actions = document.createElement('div');
      zheng_actions.className = 'zheng_confirm_actions';
      var zheng_cancel = document.createElement('button');
      zheng_cancel.type = 'button';
      zheng_cancel.className = 'zheng_admin_btn zheng_admin_btn--ghost';
      zheng_cancel.textContent = '取消';
      var zheng_ok = document.createElement('button');
      zheng_ok.type = 'button';
      zheng_ok.className = 'zheng_admin_btn' + (zheng_opt.danger ? ' zheng_admin_btn--danger' : '');
      zheng_ok.textContent = zheng_opt.confirmText || '确定';
      zheng_actions.appendChild(zheng_cancel);
      zheng_actions.appendChild(zheng_ok);

      zheng_card.appendChild(zheng_title);
      zheng_card.appendChild(zheng_text);
      zheng_card.appendChild(zheng_actions);
      zheng_mask.appendChild(zheng_card);
      document.body.appendChild(zheng_mask);
      document.body.classList.add('zheng_admin_modal_open');

      function zheng_close(zheng_result) {
        if (zheng_mask.parentNode) {
          zheng_mask.parentNode.removeChild(zheng_mask);
        }
        document.removeEventListener('keydown', zheng_on_keydown);
        if (!document.querySelector('.zheng_admin_mask')) {
          document.body.classList.remove('zheng_admin_modal_open');
        }
        zheng_resolve(zheng_result);
      }

      function zheng_on_keydown(zheng_event) {
        if (zheng_event.key === 'Escape') {
          zheng_close(false);
        }
      }

      zheng_cancel.addEventListener('click', function () {
        zheng_close(false);
      });
      zheng_ok.addEventListener('click', function () {
        zheng_close(true);
      });
      zheng_mask.addEventListener('click', function (zheng_event) {
        if (zheng_event.target === zheng_mask) {
          zheng_close(false);
        }
      });
      document.addEventListener('keydown', zheng_on_keydown);
      zheng_ok.focus();
    });
  }

  /* ---------------- 表单弹窗 ---------------- */
  /**
   * 通用表单弹窗
   * options: { title, fields, values, submitText, onSubmit }
   * field: { name, label, type, required, placeholder, options, rows, maxlength, hint, min, step, full }
   */
  function zheng_admin_form_modal(zheng_options) {
    var zheng_opt = zheng_options || {};
    var zheng_fields = zheng_opt.fields || [];
    var zheng_values = zheng_opt.values || {};

    var zheng_mask = document.createElement('div');
    zheng_mask.className = 'zheng_admin_mask';
    var zheng_card = document.createElement('div');
    zheng_card.className = 'zheng_admin_modal';
    zheng_card.setAttribute('role', 'dialog');
    zheng_card.setAttribute('aria-modal', 'true');

    var zheng_head = document.createElement('div');
    zheng_head.className = 'zheng_admin_modal_head';
    var zheng_title = document.createElement('h3');
    zheng_title.className = 'zheng_admin_modal_title';
    zheng_title.textContent = zheng_opt.title || '表单';
    var zheng_close_btn = document.createElement('button');
    zheng_close_btn.type = 'button';
    zheng_close_btn.className = 'zheng_admin_modal_close';
    zheng_close_btn.setAttribute('aria-label', '关闭');
    zheng_close_btn.textContent = '×';
    zheng_head.appendChild(zheng_title);
    zheng_head.appendChild(zheng_close_btn);

    var zheng_form = document.createElement('form');
    zheng_form.className = 'zheng_admin_form';
    zheng_form.noValidate = true;
    var zheng_body = document.createElement('div');
    zheng_body.className = 'zheng_admin_modal_body';
    var zheng_grid = document.createElement('div');
    zheng_grid.className = 'zheng_admin_form_grid';

    zheng_fields.forEach(function (zheng_field) {
      var zheng_row = document.createElement('div');
      zheng_row.className = 'zheng_admin_field' +
        (zheng_field.full || zheng_field.type === 'textarea' ? ' zheng_admin_field--full' : '');

      var zheng_label = document.createElement('label');
      zheng_label.className = 'zheng_admin_label';
      zheng_label.setAttribute('for', 'zheng_field_' + zheng_field.name);
      zheng_label.textContent = zheng_field.label || zheng_field.name;
      if (zheng_field.required) {
        var zheng_star = document.createElement('span');
        zheng_star.className = 'zheng_admin_required';
        zheng_star.textContent = '*';
        zheng_label.appendChild(zheng_star);
      }

      var zheng_control;
      if (zheng_field.type === 'select') {
        zheng_control = document.createElement('select');
        zheng_control.className = 'zheng_admin_input';
        var zheng_placeholder = document.createElement('option');
        zheng_placeholder.value = '';
        zheng_placeholder.textContent = zheng_field.placeholder || '请选择';
        zheng_control.appendChild(zheng_placeholder);
        (zheng_field.options || []).forEach(function (zheng_option) {
          var zheng_option_el = document.createElement('option');
          zheng_option_el.value = String(zheng_option.value);
          zheng_option_el.textContent = zheng_option.label;
          zheng_control.appendChild(zheng_option_el);
        });
      } else if (zheng_field.type === 'textarea') {
        zheng_control = document.createElement('textarea');
        zheng_control.className = 'zheng_admin_input';
        zheng_control.rows = zheng_field.rows || 4;
      } else {
        zheng_control = document.createElement('input');
        zheng_control.className = 'zheng_admin_input';
        zheng_control.type = zheng_field.type || 'text';
        if (zheng_field.min !== undefined) {
          zheng_control.min = zheng_field.min;
        }
        if (zheng_field.step !== undefined) {
          zheng_control.step = zheng_field.step;
        }
      }

      zheng_control.id = 'zheng_field_' + zheng_field.name;
      zheng_control.name = zheng_field.name;
      if (zheng_field.placeholder && zheng_field.type !== 'select') {
        zheng_control.placeholder = zheng_field.placeholder;
      }
      if (zheng_field.maxlength) {
        zheng_control.maxLength = zheng_field.maxlength;
      }
      if (zheng_values[zheng_field.name] !== undefined && zheng_values[zheng_field.name] !== null) {
        zheng_control.value = String(zheng_values[zheng_field.name]);
      }

      var zheng_field_error = document.createElement('span');
      zheng_field_error.className = 'zheng_admin_field_error';
      zheng_field_error.hidden = true;

      zheng_row.appendChild(zheng_label);
      zheng_row.appendChild(zheng_control);
      if (zheng_field.hint) {
        var zheng_hint = document.createElement('span');
        zheng_hint.className = 'zheng_admin_hint';
        zheng_hint.textContent = zheng_field.hint;
        zheng_row.appendChild(zheng_hint);
      }
      zheng_row.appendChild(zheng_field_error);
      zheng_grid.appendChild(zheng_row);

      zheng_control.addEventListener('input', function () {
        zheng_control.classList.remove('is-invalid');
        zheng_field_error.hidden = true;
      });
      zheng_control.addEventListener('change', function () {
        zheng_control.classList.remove('is-invalid');
        zheng_field_error.hidden = true;
      });
    });

    var zheng_error_box = document.createElement('p');
    zheng_error_box.className = 'zheng_admin_form_error zheng_admin_field--full';
    zheng_error_box.hidden = true;
    zheng_grid.appendChild(zheng_error_box);
    zheng_body.appendChild(zheng_grid);

    var zheng_foot = document.createElement('div');
    zheng_foot.className = 'zheng_admin_modal_foot';
    var zheng_cancel_btn = document.createElement('button');
    zheng_cancel_btn.type = 'button';
    zheng_cancel_btn.className = 'zheng_admin_btn zheng_admin_btn--ghost';
    zheng_cancel_btn.textContent = '取消';
    var zheng_submit_btn = document.createElement('button');
    zheng_submit_btn.type = 'submit';
    zheng_submit_btn.className = 'zheng_admin_btn zheng_admin_btn--primary';
    zheng_submit_btn.textContent = zheng_opt.submitText || '保存';
    zheng_foot.appendChild(zheng_cancel_btn);
    zheng_foot.appendChild(zheng_submit_btn);

    zheng_form.appendChild(zheng_body);
    zheng_form.appendChild(zheng_foot);
    zheng_card.appendChild(zheng_head);
    zheng_card.appendChild(zheng_form);
    zheng_mask.appendChild(zheng_card);
    document.body.appendChild(zheng_mask);
    document.body.classList.add('zheng_admin_modal_open');

    function zheng_close() {
      if (zheng_mask.parentNode) {
        zheng_mask.parentNode.removeChild(zheng_mask);
      }
      document.removeEventListener('keydown', zheng_on_keydown);
      if (!document.querySelector('.zheng_admin_mask')) {
        document.body.classList.remove('zheng_admin_modal_open');
      }
    }

    function zheng_on_keydown(zheng_event) {
      if (zheng_event.key === 'Escape') {
        zheng_close();
      }
    }

    zheng_close_btn.addEventListener('click', zheng_close);
    zheng_cancel_btn.addEventListener('click', zheng_close);
    zheng_mask.addEventListener('click', function (zheng_event) {
      if (zheng_event.target === zheng_mask) {
        zheng_close();
      }
    });
    document.addEventListener('keydown', zheng_on_keydown);

    zheng_form.addEventListener('submit', async function (zheng_event) {
      zheng_event.preventDefault();
      zheng_error_box.hidden = true;
      zheng_error_box.textContent = '';

      var zheng_data = {};
      var zheng_first_invalid = null;

      zheng_fields.forEach(function (zheng_field) {
        var zheng_control = zheng_form.querySelector('#zheng_field_' + zheng_field.name);
        var zheng_row = zheng_control.parentNode;
        var zheng_field_error = zheng_row.querySelector('.zheng_admin_field_error');
        var zheng_value = zheng_control.value;
        zheng_control.classList.remove('is-invalid');
        if (zheng_field_error) {
          zheng_field_error.hidden = true;
          zheng_field_error.textContent = '';
        }
        var zheng_trimmed = typeof zheng_value === 'string' ? zheng_value.trim() : zheng_value;

        var zheng_message = '';
        if (zheng_field.required && !zheng_trimmed) {
          zheng_message = '请填写' + (zheng_field.label || zheng_field.name);
        } else if (zheng_trimmed && zheng_field.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(zheng_trimmed)) {
          zheng_message = '邮箱格式不正确';
        } else if (zheng_trimmed && zheng_field.type === 'number' && isNaN(Number(zheng_trimmed))) {
          zheng_message = '请填写合法数字';
        }

        if (zheng_message) {
          zheng_control.classList.add('is-invalid');
          if (zheng_field_error) {
            zheng_field_error.textContent = zheng_message;
            zheng_field_error.hidden = false;
          }
          if (!zheng_first_invalid) {
            zheng_first_invalid = zheng_control;
          }
        }
        zheng_data[zheng_field.name] = zheng_trimmed;
      });

      if (zheng_first_invalid) {
        zheng_first_invalid.focus();
        return;
      }

      var zheng_old_text = zheng_submit_btn.textContent;
      zheng_submit_btn.disabled = true;
      zheng_submit_btn.textContent = '提交中…';
      try {
        await zheng_opt.onSubmit(zheng_data);
        zheng_close();
      } catch (zheng_err) {
        console.error('[后台] 表单提交失败：', zheng_err);
        zheng_error_box.textContent = (zheng_err && zheng_err.message) || '提交失败，请稍后重试';
        zheng_error_box.hidden = false;
      } finally {
        zheng_submit_btn.disabled = false;
        zheng_submit_btn.textContent = zheng_old_text;
      }
    });

    var zheng_first_control = zheng_form.querySelector('.zheng_admin_input');
    if (zheng_first_control) {
      zheng_first_control.focus();
    }
  }

  /* ---------------- 分页 ---------------- */
  function zheng_admin_page_window(zheng_page, zheng_total_pages) {
    if (zheng_total_pages <= 7) {
      var zheng_all = [];
      for (var zheng_i = 1; zheng_i <= zheng_total_pages; zheng_i += 1) {
        zheng_all.push(zheng_i);
      }
      return zheng_all;
    }
    var zheng_pages = [1];
    var zheng_start = Math.max(2, zheng_page - 2);
    var zheng_end = Math.min(zheng_total_pages - 1, zheng_page + 2);
    if (zheng_start > 2) {
      zheng_pages.push('...');
    }
    for (var zheng_j = zheng_start; zheng_j <= zheng_end; zheng_j += 1) {
      zheng_pages.push(zheng_j);
    }
    if (zheng_end < zheng_total_pages - 1) {
      zheng_pages.push('...');
    }
    zheng_pages.push(zheng_total_pages);
    return zheng_pages;
  }

  function zheng_admin_render_pager(zheng_container, zheng_options) {
    if (!zheng_container) {
      return;
    }
    var zheng_opt = zheng_options || {};
    var zheng_page = Math.max(Number(zheng_opt.page) || 1, 1);
    var zheng_total_pages = Math.max(Number(zheng_opt.totalPages) || 0, 0);
    var zheng_total = Number(zheng_opt.total) || 0;
    zheng_container.innerHTML = '';

    var zheng_info = document.createElement('span');
    zheng_info.className = 'zheng_pager_info';
    zheng_info.textContent = zheng_total_pages > 0
      ? '共 ' + zheng_total + ' 条 · 第 ' + zheng_page + ' / ' + zheng_total_pages + ' 页'
      : '共 ' + zheng_total + ' 条';

    var zheng_nav = document.createElement('div');
    zheng_nav.className = 'zheng_pager_nav';

    function zheng_add_button(zheng_text, zheng_target, zheng_disabled, zheng_active) {
      var zheng_button = document.createElement('button');
      zheng_button.type = 'button';
      zheng_button.className = 'zheng_pager_btn' + (zheng_active ? ' is-active' : '');
      zheng_button.textContent = zheng_text;
      zheng_button.disabled = !!zheng_disabled || !!zheng_active;
      if (!zheng_button.disabled && typeof zheng_opt.onChange === 'function') {
        zheng_button.addEventListener('click', function () {
          zheng_opt.onChange(zheng_target);
        });
      }
      zheng_nav.appendChild(zheng_button);
    }

    zheng_add_button('上一页', zheng_page - 1, zheng_page <= 1, false);
    var zheng_display_total = zheng_total_pages > 0 ? zheng_total_pages : 1;
    zheng_admin_page_window(zheng_page, zheng_display_total).forEach(function (zheng_item) {
      if (zheng_item === '...') {
        var zheng_ellipsis = document.createElement('span');
        zheng_ellipsis.className = 'zheng_pager_ellipsis';
        zheng_ellipsis.textContent = '…';
        zheng_nav.appendChild(zheng_ellipsis);
      } else {
        zheng_add_button(String(zheng_item), zheng_item, false, zheng_item === zheng_page);
      }
    });
    zheng_add_button('下一页', zheng_page + 1, zheng_page >= zheng_display_total, false);

    zheng_container.appendChild(zheng_info);
    zheng_container.appendChild(zheng_nav);
  }

  /* ---------------- 布局初始化 ---------------- */
  function zheng_admin_init_shell() {
    var zheng_file = (window.location.pathname || '').split('/').pop() || 'index.html';
    var zheng_key = zheng_file.replace(/\.html?$/i, '') || 'index';

    Array.prototype.forEach.call(document.querySelectorAll('[data-zheng-menu]'), function (zheng_link) {
      if (zheng_link.getAttribute('data-zheng-menu') === zheng_key) {
        zheng_link.classList.add('is-active');
        zheng_link.setAttribute('aria-current', 'page');
      }
    });

    var zheng_user = zheng_admin_get_user();
    if (zheng_user && zheng_user.username) {
      var zheng_name = document.getElementById('zheng_admin_name');
      if (zheng_name) {
        zheng_name.textContent = zheng_user.username;
      }
      var zheng_avatar = document.getElementById('zheng_admin_avatar');
      if (zheng_avatar) {
        zheng_avatar.textContent = String(zheng_user.username).charAt(0).toUpperCase();
      }
      console.log('[后台] 当前管理员：', zheng_user.username);
    }

    var zheng_logout = document.getElementById('zheng_admin_logout');
    if (zheng_logout) {
      zheng_logout.addEventListener('click', async function () {
        var zheng_confirmed = await zheng_admin_confirm({
          title: '退出登录',
          message: '确定退出后台管理吗？退出后需要重新登录。',
          confirmText: '退出登录'
        });
        if (!zheng_confirmed) {
          return;
        }
        zheng_admin_clear_login();
        zheng_admin_toast('已退出登录', 'info');
        setTimeout(function () {
          window.location.replace('login.html');
        }, 260);
      });
    }
  }

  document.addEventListener('DOMContentLoaded', zheng_admin_init_shell);

  // 暴露到全局，页面脚本直接调用
  window.zheng_admin_get_token = zheng_admin_get_token;
  window.zheng_admin_get_user = zheng_admin_get_user;
  window.zheng_admin_save_login = zheng_admin_save_login;
  window.zheng_admin_clear_login = zheng_admin_clear_login;
  window.zheng_admin_guard = zheng_admin_guard;
  window.zheng_admin_go_login = zheng_admin_go_login;
  window.zheng_admin_consume_flash = zheng_admin_consume_flash;
  window.zheng_admin_request = zheng_admin_request;
  window.zheng_admin_escape = zheng_admin_escape;
  window.zheng_admin_format_datetime = zheng_admin_format_datetime;
  window.zheng_admin_to_datetime_local = zheng_admin_to_datetime_local;
  window.zheng_admin_cover_url = zheng_admin_cover_url;
  window.zheng_admin_debounce = zheng_admin_debounce;
  window.zheng_admin_toast = zheng_admin_toast;
  window.zheng_admin_confirm = zheng_admin_confirm;
  window.zheng_admin_form_modal = zheng_admin_form_modal;
  window.zheng_admin_render_pager = zheng_admin_render_pager;
})();

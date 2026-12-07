/**
 * 姓名：郑雯迪 | 学号：24001010525 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 文件说明：数据库连接页脚本，提交账号密码到 /api/database/connect 并渲染结果
 */
(function () {
  const zheng_form = document.getElementById('zheng_db_form');
  if (!zheng_form) return;

  const zheng_user_input = document.getElementById('zheng_db_user');
  const zheng_password_input = document.getElementById('zheng_db_password');
  const zheng_submit_button = document.getElementById('zheng_db_submit');
  const zheng_result_box = document.getElementById('zheng_db_result');

  function zheng_show_result(zheng_type, zheng_title, zheng_message) {
    zheng_result_box.className = 'zheng_result zheng_result--show zheng_result--' + zheng_type;
    zheng_result_box.textContent = '';

    const zheng_title_el = document.createElement('strong');
    zheng_title_el.textContent = zheng_title;

    const zheng_message_el = document.createElement('span');
    zheng_message_el.textContent = zheng_message;

    zheng_result_box.appendChild(zheng_title_el);
    zheng_result_box.appendChild(zheng_message_el);
  }

  function zheng_append_detail(zheng_label, zheng_value) {
    let zheng_list = zheng_result_box.querySelector('.zheng_result_list');
    if (!zheng_list) {
      zheng_list = document.createElement('ul');
      zheng_list.className = 'zheng_result_list';
      zheng_result_box.appendChild(zheng_list);
    }

    const zheng_item = document.createElement('li');
    const zheng_key = document.createElement('span');
    const zheng_val = document.createElement('b');
    zheng_key.textContent = zheng_label;
    zheng_val.textContent = zheng_value;
    zheng_item.appendChild(zheng_key);
    zheng_item.appendChild(zheng_val);
    zheng_list.appendChild(zheng_item);
  }

  function zheng_set_loading(zheng_loading) {
    zheng_submit_button.disabled = zheng_loading;
    zheng_submit_button.textContent = zheng_loading ? '连接中...' : '连接数据库';
  }

  zheng_form.addEventListener('submit', async function (zheng_event) {
    zheng_event.preventDefault();

    const zheng_payload = {
      user: zheng_user_input.value.trim(),
      password: zheng_password_input.value
    };

    console.log('[茶韵] 发送到后端的数据库账号：', zheng_payload.user);
    zheng_set_loading(true);

    try {
      const zheng_response = await fetch('/api/database/connect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(zheng_payload)
      });
      const zheng_data = await zheng_response.json();
      console.log('[茶韵] 数据库连接接口返回：', zheng_data);

      if (zheng_data.code === 0) {
        const zheng_info = zheng_data.data;
        zheng_show_result('success', '连接成功', zheng_data.msg);
        zheng_append_detail('用户名', zheng_info.user);
        zheng_append_detail('主机地址', zheng_info.host);
        zheng_append_detail('MySQL 版本', zheng_info.version);
        zheng_append_detail('目标数据库', zheng_info.database + (zheng_info.database_exists ? '（已存在）' : '（不存在）'));
        zheng_append_detail('数据表数量', zheng_info.table_count + ' 张');
      } else {
        zheng_show_result('error', '连接失败', zheng_data.msg);
      }
    } catch (zheng_error) {
      console.error('[茶韵] 数据库连接请求失败：', zheng_error);
      zheng_show_result('error', '连接失败', '网络请求异常：' + zheng_error.message);
    } finally {
      zheng_set_loading(false);
    }
  });
})();

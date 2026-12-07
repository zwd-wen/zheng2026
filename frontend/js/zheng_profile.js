/**
 * 姓名：郑雯迪 | 学号：24001010525 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 文件说明：个人中心脚本，展示账号信息、收藏列表与本地浏览足迹，支持取消收藏、后台入口与退出登录
 */
(function () {
  'use strict';

  // 未登录直接前往登录页，登录成功后回到个人中心
  if (!window.zheng_get_token()) {
    console.warn('[茶韵] 未检测到登录凭证，跳转登录页');
    window.location.replace('login.html?redirect=profile.html');
    return;
  }

  var ZHENG_HISTORY_KEY = 'zheng_history';

  var zheng_avatar_el = document.getElementById('zheng_profile_avatar');
  var zheng_name_el = document.getElementById('zheng_profile_name');
  var zheng_email_el = document.getElementById('zheng_profile_email');
  var zheng_role_el = document.getElementById('zheng_profile_role');
  var zheng_since_el = document.getElementById('zheng_profile_since');
  var zheng_status_el = document.getElementById('zheng_profile_status');
  var zheng_admin_link = document.getElementById('zheng_profile_admin');
  var zheng_admin_tip = document.getElementById('zheng_profile_admin_tip');
  var zheng_logout_btn = document.getElementById('zheng_profile_logout');

  var zheng_fav_grid = document.getElementById('zheng_fav_grid');
  var zheng_fav_status = document.getElementById('zheng_fav_status');
  var zheng_fav_tip = document.getElementById('zheng_fav_tip');
  var zheng_fav_count = document.getElementById('zheng_fav_count');
  var zheng_stat_fav = document.getElementById('zheng_profile_stat_fav');

  var zheng_history_grid = document.getElementById('zheng_history_grid');
  var zheng_history_status = document.getElementById('zheng_history_status');
  var zheng_history_tip = document.getElementById('zheng_history_tip');
  var zheng_history_count = document.getElementById('zheng_history_count');
  var zheng_stat_history = document.getElementById('zheng_profile_stat_history');

  var zheng_tab_buttons = document.querySelectorAll('[data-tab]');
  var zheng_panels = {
    favorite: document.getElementById('zheng_panel_favorite'),
    history: document.getElementById('zheng_panel_history')
  };

  var zheng_state = {
    user: null,
    favorites: [],
    history: [],
    active_tab: 'favorite'
  };

  // 登录态失效时回到登录页
  function zheng_redirect_login() {
    console.warn('[茶韵] 登录态失效，返回登录页');
    window.location.replace('login.html?redirect=profile.html');
  }

  function zheng_role_label(zheng_role) {
    return zheng_role === 'admin' ? '管理员' : '普通用户';
  }

  // ---------------- 账号信息 ----------------
  function zheng_render_user(zheng_user) {
    if (!zheng_user) return;
    zheng_state.user = zheng_user;

    var zheng_name = String(zheng_user.username || '').trim();
    var zheng_avatar_text = zheng_name ? zheng_name.charAt(0).toUpperCase() : '茶';
    zheng_avatar_el.textContent = zheng_avatar_text;
    zheng_name_el.textContent = zheng_name || '茶友';
    zheng_email_el.textContent = zheng_user.email || '未填写邮箱';
    zheng_role_el.textContent = zheng_role_label(zheng_user.role);
    zheng_since_el.textContent = zheng_user.createdTime
      ? '加入时间 ' + window.zheng_format_date(zheng_user.createdTime)
      : '加入时间 未知';

    if (zheng_user.role === 'admin') {
      zheng_admin_link.title = '进入后台管理';
    } else {
      zheng_admin_link.title = '后台管理需要管理员账号';
    }
  }

  async function zheng_load_profile() {
    var zheng_local_user = window.zheng_get_user();
    if (zheng_local_user) {
      zheng_render_user(zheng_local_user);
    }
    try {
      var zheng_res = await window.zheng_request('/user/profile');
      var zheng_user = zheng_res.data && zheng_res.data.user;
      console.log('[茶韵] 个人资料接口返回数据：', zheng_res);
      if (zheng_user) {
        zheng_render_user(zheng_user);
      }
    } catch (zheng_err) {
      console.error('[茶韵] 个人资料加载失败：', zheng_err);
      if (zheng_err.status === 401) {
        zheng_redirect_login();
        return;
      }
      if (zheng_status_el) {
        zheng_status_el.hidden = false;
        zheng_status_el.textContent = '资料同步失败：' + (zheng_err.message || '请确认后端服务已启动');
      }
    }
  }

  // ---------------- 收藏 ----------------
  function zheng_show_fav_tip(zheng_message) {
    if (!zheng_fav_tip) return;
    zheng_fav_tip.textContent = zheng_message || '';
    zheng_fav_tip.hidden = !zheng_message;
  }

  function zheng_make_empty(zheng_title, zheng_desc, zheng_link_text, zheng_link_href) {
    var zheng_empty = document.createElement('div');
    zheng_empty.className = 'zheng_empty';
    var zheng_strong = document.createElement('strong');
    zheng_strong.textContent = zheng_title;
    var zheng_span = document.createElement('span');
    zheng_span.textContent = zheng_desc;
    zheng_empty.appendChild(zheng_strong);
    zheng_empty.appendChild(zheng_span);
    if (zheng_link_text && zheng_link_href) {
      var zheng_link = document.createElement('a');
      zheng_link.className = 'zheng_btn zheng_btn--ghost zheng_btn--sm';
      zheng_link.href = zheng_link_href;
      zheng_link.textContent = zheng_link_text;
      zheng_empty.appendChild(zheng_link);
    }
    return zheng_empty;
  }

  function zheng_update_fav_count() {
    var zheng_total = zheng_state.favorites.length;
    if (zheng_fav_count) zheng_fav_count.textContent = String(zheng_total);
    if (zheng_stat_fav) zheng_stat_fav.textContent = String(zheng_total);
    if (zheng_fav_status) zheng_fav_status.textContent = '共 ' + zheng_total + ' 款';
  }

  function zheng_cover_url(zheng_cover) {
    return zheng_cover || '/images/tea_garden_morning.jpg';
  }

  // 兼容 ISO 字符串、时间戳与 Date，统一交给公共方法格式化
  function zheng_parse_datetime(zheng_value) {
    if (zheng_value === null || zheng_value === undefined || zheng_value === '') return null;
    if (zheng_value instanceof Date) return zheng_value;
    if (typeof zheng_value === 'number') return new Date(zheng_value);
    var zheng_date = new Date(String(zheng_value));
    if (Number.isNaN(zheng_date.getTime())) {
      zheng_date = new Date(String(zheng_value).replace(/-/g, '/'));
    }
    return Number.isNaN(zheng_date.getTime()) ? null : zheng_date;
  }

  function zheng_format_datetime(zheng_value) {
    var zheng_date = zheng_parse_datetime(zheng_value);
    if (!zheng_date) {
      return zheng_value === null || zheng_value === undefined ? '' : String(zheng_value).slice(0, 16);
    }
    return window.zheng_format_date(zheng_date, true);
  }

  function zheng_make_cover(zheng_item) {
    var zheng_cover = document.createElement('div');
    zheng_cover.className = 'zheng_tea_cover';

    var zheng_img = document.createElement('img');
    zheng_img.src = zheng_cover_url(zheng_item.cover);
    zheng_img.alt = zheng_item.title || '茶品封面';
    zheng_img.loading = 'lazy';
    zheng_img.addEventListener('error', function () {
      console.error('[茶韵] 封面加载失败：', zheng_item.cover);
      if (zheng_img.getAttribute('data-fallback') === '1') return;
      zheng_img.setAttribute('data-fallback', '1');
      zheng_img.src = '/images/tea_garden_morning.jpg';
    });
    zheng_cover.appendChild(zheng_img);

    if (zheng_item.categoryName) {
      var zheng_cat = document.createElement('span');
      zheng_cat.className = 'zheng_tea_cat';
      zheng_cat.textContent = zheng_item.categoryName;
      zheng_cover.appendChild(zheng_cat);
    }
    return zheng_cover;
  }

  function zheng_remove_favorite(zheng_item, zheng_card, zheng_button) {
    var zheng_tea_id = zheng_item.id;

    zheng_card.classList.add('is-removing');
    if (zheng_button) {
      zheng_button.disabled = true;
      zheng_button.textContent = '处理中…';
    }

    window.zheng_request('/favorite/toggle', {
      method: 'POST',
      body: { teaId: zheng_tea_id }
    }).then(function (zheng_res) {
      console.log('[茶韵] 取消收藏返回数据：', zheng_res);
      var zheng_favorited = zheng_res.data ? zheng_res.data.favorited : null;
      if (zheng_favorited === true) {
        throw new Error('取消失败，请稍后重试');
      }
      window.setTimeout(function () {
        zheng_state.favorites = zheng_state.favorites.filter(function (zheng_fav) {
          return zheng_fav.id !== zheng_tea_id;
        });
        zheng_show_fav_tip('已取消收藏《' + (zheng_item.title || '该茶品') + '》');
        zheng_render_favorites();
      }, 260);
    }).catch(function (zheng_err) {
      console.error('[茶韵] 取消收藏失败：', zheng_err);
      zheng_card.classList.remove('is-removing');
      if (zheng_button) {
        zheng_button.disabled = false;
        zheng_button.textContent = '取消收藏';
      }
      if (zheng_err.status === 401) {
        zheng_redirect_login();
        return;
      }
      zheng_show_fav_tip('取消收藏失败：' + (zheng_err.message || '请稍后重试'));
    });
  }

  function zheng_make_favorite_card(zheng_item) {
    var zheng_card = document.createElement('article');
    zheng_card.className = 'zheng_tea_card';
    zheng_card.setAttribute('data-id', String(zheng_item.id));

    var zheng_link = document.createElement('a');
    zheng_link.className = 'zheng_tea_link';
    zheng_link.href = 'detail.html?id=' + encodeURIComponent(zheng_item.id);
    zheng_link.appendChild(zheng_make_cover(zheng_item));

    var zheng_body = document.createElement('div');
    zheng_body.className = 'zheng_tea_body';

    var zheng_title = document.createElement('h3');
    zheng_title.className = 'zheng_tea_title';
    zheng_title.textContent = zheng_item.title || '未命名茶品';

    var zheng_desc = document.createElement('p');
    zheng_desc.className = 'zheng_tea_desc';
    zheng_desc.textContent = zheng_item.summary || zheng_item.subtitle || '暂无简介';

    var zheng_meta = document.createElement('div');
    zheng_meta.className = 'zheng_tea_meta';
    var zheng_time = document.createElement('span');
    zheng_time.textContent = '收藏于 ' + (zheng_format_datetime(zheng_item.favoriteTime) || '—');
    zheng_meta.appendChild(zheng_time);
    if (zheng_item.views !== undefined && zheng_item.views !== null) {
      var zheng_views = document.createElement('span');
      zheng_views.textContent = '浏览 ' + zheng_item.views;
      zheng_meta.appendChild(zheng_views);
    }

    zheng_body.appendChild(zheng_title);
    zheng_body.appendChild(zheng_desc);
    zheng_body.appendChild(zheng_meta);
    zheng_link.appendChild(zheng_body);

    var zheng_actions = document.createElement('div');
    zheng_actions.className = 'zheng_tea_actions';
    var zheng_button = document.createElement('button');
    zheng_button.type = 'button';
    zheng_button.className = 'zheng_btn zheng_btn--ghost zheng_btn--sm';
    zheng_button.textContent = '取消收藏';
    zheng_button.addEventListener('click', function (zheng_event) {
      zheng_event.preventDefault();
      zheng_event.stopPropagation();
      zheng_remove_favorite(zheng_item, zheng_card, zheng_button);
    });
    zheng_actions.appendChild(zheng_button);

    zheng_card.appendChild(zheng_link);
    zheng_card.appendChild(zheng_actions);
    return zheng_card;
  }

  function zheng_render_favorites() {
    if (!zheng_fav_grid) return;
    zheng_fav_grid.textContent = '';
    zheng_update_fav_count();

    if (!zheng_state.favorites.length) {
      zheng_fav_grid.appendChild(zheng_make_empty(
        '还没有收藏茶品',
        '在茶品列表或详情页点击收藏，心仪的茶就会出现在这里',
        '去逛逛茶品',
        'list.html'
      ));
      return;
    }

    zheng_state.favorites.forEach(function (zheng_item) {
      zheng_fav_grid.appendChild(zheng_make_favorite_card(zheng_item));
    });
  }

  async function zheng_load_favorites() {
    if (!zheng_fav_grid) return;
    try {
      var zheng_res = await window.zheng_request('/favorite/list');
      console.log('[茶韵] 收藏列表接口返回数据：', zheng_res);
      zheng_state.favorites = (zheng_res.data && zheng_res.data.list) || [];
      zheng_render_favorites();
    } catch (zheng_err) {
      console.error('[茶韵] 收藏列表加载失败：', zheng_err);
      if (zheng_err.status === 401) {
        zheng_redirect_login();
        return;
      }
      zheng_fav_grid.textContent = '';
      zheng_fav_status.textContent = '加载失败';
      zheng_show_fav_tip('收藏加载失败：' + (zheng_err.message || '请确认后端服务已启动'));
      zheng_fav_grid.appendChild(zheng_make_empty(
        '收藏加载失败',
        zheng_err.message || '请稍后刷新页面重试',
        '返回首页',
        'index.html'
      ));
    }
  }

  // ---------------- 浏览历史 ----------------
  function zheng_history_time_raw(zheng_item) {
    return zheng_item.time || zheng_item.visitedAt || zheng_item.viewTime ||
      zheng_item.createdTime || zheng_item.publishTime || '';
  }

  function zheng_history_time_value(zheng_item) {
    var zheng_date = zheng_parse_datetime(zheng_history_time_raw(zheng_item));
    return zheng_date ? zheng_date.getTime() : 0;
  }

  function zheng_history_time_text(zheng_item) {
    var zheng_raw = zheng_history_time_raw(zheng_item);
    return zheng_format_datetime(zheng_raw) || '时间未知';
  }

  function zheng_read_history() {
    var zheng_raw = '';
    try {
      zheng_raw = window.localStorage.getItem(ZHENG_HISTORY_KEY) || '';
    } catch (zheng_err) {
      console.error('[茶韵] 读取浏览历史失败：', zheng_err);
      return [];
    }
    if (!zheng_raw) return [];

    var zheng_parsed = null;
    try {
      zheng_parsed = JSON.parse(zheng_raw);
    } catch (zheng_err) {
      console.error('[茶韵] 浏览历史不是合法 JSON：', zheng_err, zheng_raw);
      return [];
    }

    var zheng_list = [];
    if (Array.isArray(zheng_parsed)) {
      zheng_list = zheng_parsed;
    } else if (zheng_parsed && Array.isArray(zheng_parsed.list)) {
      zheng_list = zheng_parsed.list;
    }

    return zheng_list
      .filter(function (zheng_item) {
        return zheng_item && (zheng_item.id || zheng_item.teaId);
      })
      .map(function (zheng_item) {
        return {
          id: zheng_item.id || zheng_item.teaId,
          title: zheng_item.title || zheng_item.name || '未命名茶品',
          cover: zheng_item.cover || zheng_item.imageUrl || '',
          categoryName: zheng_item.categoryName || zheng_item.category || '',
          time: zheng_history_time_raw(zheng_item)
        };
      })
      .sort(function (zheng_a, zheng_b) {
        return zheng_history_time_value(zheng_b) - zheng_history_time_value(zheng_a);
      });
  }

  function zheng_make_history_card(zheng_item) {
    var zheng_card = document.createElement('article');
    zheng_card.className = 'zheng_tea_card';

    var zheng_link = document.createElement('a');
    zheng_link.className = 'zheng_tea_link';
    zheng_link.href = 'detail.html?id=' + encodeURIComponent(zheng_item.id);
    zheng_link.appendChild(zheng_make_cover(zheng_item));

    var zheng_body = document.createElement('div');
    zheng_body.className = 'zheng_tea_body';

    var zheng_title = document.createElement('h3');
    zheng_title.className = 'zheng_tea_title';
    zheng_title.textContent = zheng_item.title;

    var zheng_meta = document.createElement('div');
    zheng_meta.className = 'zheng_tea_meta';
    var zheng_time = document.createElement('span');
    zheng_time.textContent = '浏览于 ' + zheng_history_time_text(zheng_item);
    zheng_meta.appendChild(zheng_time);

    zheng_body.appendChild(zheng_title);
    zheng_body.appendChild(zheng_meta);
    zheng_link.appendChild(zheng_body);
    zheng_card.appendChild(zheng_link);
    return zheng_card;
  }

  function zheng_render_history() {
    if (!zheng_history_grid) return;
    zheng_history_grid.textContent = '';
    zheng_state.history = zheng_read_history();

    if (zheng_history_count) zheng_history_count.textContent = String(zheng_state.history.length);
    if (zheng_stat_history) zheng_stat_history.textContent = String(zheng_state.history.length);
    if (zheng_history_status) zheng_history_status.textContent = '共 ' + zheng_state.history.length + ' 条本机记录';

    if (!zheng_state.history.length) {
      zheng_history_grid.appendChild(zheng_make_empty(
        '还没有浏览记录',
        '浏览茶品详情后，足迹会自动记录在本机浏览器中',
        '去茶品列表',
        'list.html'
      ));
      return;
    }

    zheng_state.history.forEach(function (zheng_item) {
      zheng_history_grid.appendChild(zheng_make_history_card(zheng_item));
    });
    console.log('[茶韵] 本地浏览历史：', zheng_state.history);
  }

  // ---------------- Tab 切换 ----------------
  function zheng_switch_tab(zheng_tab) {
    if (!zheng_panels.favorite || !zheng_panels.history) return;
    zheng_state.active_tab = zheng_tab;

    Array.prototype.forEach.call(zheng_tab_buttons, function (zheng_button) {
      var zheng_is_active = zheng_button.getAttribute('data-tab') === zheng_tab;
      zheng_button.classList.toggle('is-active', zheng_is_active);
      zheng_button.setAttribute('aria-selected', zheng_is_active ? 'true' : 'false');
    });
    zheng_panels.favorite.hidden = zheng_tab !== 'favorite';
    zheng_panels.history.hidden = zheng_tab !== 'history';
    if (zheng_tab === 'history') {
      zheng_render_history();
    }
  }

  // ---------------- 事件绑定 ----------------
  function zheng_bind_events() {
    Array.prototype.forEach.call(zheng_tab_buttons, function (zheng_button) {
      zheng_button.addEventListener('click', function () {
        zheng_switch_tab(zheng_button.getAttribute('data-tab') || 'favorite');
      });
    });

    if (zheng_admin_link) {
      zheng_admin_link.addEventListener('click', function (zheng_event) {
        var zheng_role = zheng_state.user ? zheng_state.user.role : '';
        if (zheng_role !== 'admin') {
          zheng_event.preventDefault();
          if (zheng_admin_tip) {
            zheng_admin_tip.textContent = '后台管理仅管理员可进入，请使用管理员账号登录后再访问。';
            zheng_admin_tip.hidden = false;
          }
          console.warn('[茶韵] 当前账号不是管理员，已阻止进入后台管理');
          return;
        }
        if (zheng_admin_tip) zheng_admin_tip.hidden = true;
        console.log('[茶韵] 管理员进入后台管理：admin/index.html');
      });
    }

    if (zheng_logout_btn) {
      zheng_logout_btn.addEventListener('click', function () {
        console.log('[茶韵] 退出登录，清除本地凭证');
        window.zheng_clear_token();
        window.location.href = 'index.html';
      });
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    console.log('[茶韵] 个人中心初始化：', window.zheng_get_user());
    zheng_bind_events();
    zheng_render_history();
    zheng_load_profile();
    zheng_load_favorites();
    zheng_switch_tab('favorite');
  });
})();

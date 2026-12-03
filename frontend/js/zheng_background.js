/**
 * 姓名：郑雯迪 | 学号：24001010525 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 文件说明：首页 canvas 背景动画（茶叶飘落 + 茶汤气泡），原生 JavaScript 实现
 */
(function () {
  const zheng_canvas = document.getElementById('zheng_canvas');
  if (!zheng_canvas) return;

  const zheng_ctx = zheng_canvas.getContext('2d');
  const zheng_reduce_motion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const zheng_leaf_palette = ['106,140,110', '140,107,63', '84,116,92'];

  let zheng_width = 0;
  let zheng_height = 0;
  let zheng_dpr = 1;
  let zheng_leaves = [];
  let zheng_bubbles = [];
  let zheng_pointer_x = 0;
  let zheng_pointer_y = 0;
  let zheng_tick = 0;

  function zheng_random(zheng_min, zheng_max) {
    return zheng_min + Math.random() * (zheng_max - zheng_min);
  }

  function zheng_make_leaf(zheng_initial) {
    return {
      x: zheng_random(0, zheng_width),
      y: zheng_initial ? zheng_random(0, zheng_height) : zheng_random(-160, -30),
      size: zheng_random(10, 24),
      rot: zheng_random(0, Math.PI * 2),
      rot_speed: zheng_random(-0.012, 0.012),
      vy: zheng_random(0.22, 0.7),
      sway: zheng_random(0.4, 1.4),
      phase: zheng_random(0, Math.PI * 2),
      alpha: zheng_random(0.18, 0.42),
      color: zheng_leaf_palette[Math.floor(Math.random() * zheng_leaf_palette.length)]
    };
  }

  function zheng_make_bubble(zheng_initial) {
    return {
      x: zheng_random(0, zheng_width),
      y: zheng_initial ? zheng_random(0, zheng_height) : zheng_height + zheng_random(0, 120),
      r: zheng_random(1.5, 4.5),
      vy: zheng_random(0.15, 0.5),
      phase: zheng_random(0, Math.PI * 2),
      alpha: zheng_random(0.12, 0.3)
    };
  }

  function zheng_resize() {
    zheng_dpr = Math.min(window.devicePixelRatio || 1, 2);
    zheng_width = window.innerWidth;
    zheng_height = window.innerHeight;
    zheng_canvas.width = zheng_width * zheng_dpr;
    zheng_canvas.height = zheng_height * zheng_dpr;
    zheng_canvas.style.width = zheng_width + 'px';
    zheng_canvas.style.height = zheng_height + 'px';
    zheng_ctx.setTransform(zheng_dpr, 0, 0, zheng_dpr, 0, 0);

    const zheng_leaf_total = Math.round(Math.min(26, Math.max(12, zheng_width / 70)));
    const zheng_bubble_total = Math.round(Math.min(30, Math.max(12, zheng_width / 64)));
    zheng_leaves = Array.from({ length: zheng_leaf_total }, () => zheng_make_leaf(true));
    zheng_bubbles = Array.from({ length: zheng_bubble_total }, () => zheng_make_bubble(true));
  }

  function zheng_draw_leaf(zheng_leaf, zheng_dx, zheng_dy) {
    const zheng_size = zheng_leaf.size;

    zheng_ctx.save();
    zheng_ctx.translate(zheng_leaf.x + zheng_dx, zheng_leaf.y + zheng_dy);
    zheng_ctx.rotate(zheng_leaf.rot);
    zheng_ctx.globalAlpha = zheng_leaf.alpha;

    zheng_ctx.beginPath();
    zheng_ctx.moveTo(0, -zheng_size);
    zheng_ctx.bezierCurveTo(zheng_size * 0.72, -zheng_size * 0.62, zheng_size * 0.62, zheng_size * 0.66, 0, zheng_size);
    zheng_ctx.bezierCurveTo(-zheng_size * 0.62, zheng_size * 0.66, -zheng_size * 0.72, -zheng_size * 0.62, 0, -zheng_size);
    zheng_ctx.fillStyle = 'rgba(' + zheng_leaf.color + ',0.55)';
    zheng_ctx.fill();

    zheng_ctx.beginPath();
    zheng_ctx.moveTo(0, -zheng_size * 0.85);
    zheng_ctx.lineTo(0, zheng_size * 0.85);
    zheng_ctx.strokeStyle = 'rgba(255,255,255,0.55)';
    zheng_ctx.lineWidth = 0.8;
    zheng_ctx.stroke();

    zheng_ctx.restore();
  }

  function zheng_frame() {
    zheng_tick += 1;
    zheng_ctx.clearRect(0, 0, zheng_width, zheng_height);

    const zheng_dx = zheng_pointer_x * 16;
    const zheng_dy = zheng_pointer_y * 12;

    zheng_bubbles.forEach(function (zheng_bubble) {
      if (!zheng_reduce_motion) {
        zheng_bubble.y -= zheng_bubble.vy;
        zheng_bubble.x += Math.sin(zheng_tick * 0.012 + zheng_bubble.phase) * 0.25;
        if (zheng_bubble.y < -20) {
          zheng_bubble.y = zheng_height + 20;
          zheng_bubble.x = zheng_random(0, zheng_width);
        }
      }

      zheng_ctx.beginPath();
      zheng_ctx.arc(
        zheng_bubble.x + zheng_dx * 0.4,
        zheng_bubble.y + zheng_dy * 0.4,
        zheng_bubble.r,
        0,
        Math.PI * 2
      );
      zheng_ctx.fillStyle = 'rgba(194,164,109,' + zheng_bubble.alpha + ')';
      zheng_ctx.fill();
    });

    zheng_leaves.forEach(function (zheng_leaf) {
      if (!zheng_reduce_motion) {
        zheng_leaf.y += zheng_leaf.vy;
        zheng_leaf.x += Math.sin(zheng_tick * 0.01 + zheng_leaf.phase) * zheng_leaf.sway * 0.35;
        zheng_leaf.rot += zheng_leaf.rot_speed;

        if (zheng_leaf.y > zheng_height + 40) {
          zheng_leaf.y = zheng_random(-140, -40);
          zheng_leaf.x = zheng_random(0, zheng_width);
        }
      }

      zheng_draw_leaf(zheng_leaf, zheng_dx, zheng_dy);
    });

    if (!zheng_reduce_motion) {
      requestAnimationFrame(zheng_frame);
    }
  }

  window.addEventListener('resize', zheng_resize);
  window.addEventListener('pointermove', function (zheng_event) {
    zheng_pointer_x = zheng_event.clientX / zheng_width - 0.5;
    zheng_pointer_y = zheng_event.clientY / zheng_height - 0.5;
  });

  zheng_resize();
  zheng_frame();
})();

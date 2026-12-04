/* Stardew Valley Visual Helpers, Asset Registry & FX */
(function () {
  'use strict';

  var IMG = 'public/stardew/';

  var CAT_ICONS = {
    /* 12 Expense Categories */
    '餐饮': { src: IMG + 'items/cat-food.png',      name: '南瓜',     fb: '🎃' },
    '交通': { src: IMG + 'items/cat-transport.png', name: '太空之靴', fb: '🥾' },
    '购物': { src: IMG + 'items/cat-shopping.png',  name: '种子袋',   fb: '🛍' },
    '居住': { src: IMG + 'items/cat-housing.png',   name: '农舍',     fb: '🏠' },
    '娱乐': { src: IMG + 'items/cat-fun.png',       name: '星之果实', fb: '⭐' },
    '医疗': { src: IMG + 'items/cat-medical.png',   name: '生命药水', fb: '🧪' },
    '教育': { src: IMG + 'items/cat-education.png', name: '遗失之书', fb: '📘' },
    '通讯': { src: IMG + 'items/cat-telecom.png',   name: '传送图腾', fb: '🗿' },
    '人情': { src: IMG + 'items/cat-social.png',    name: '花束',     fb: '💐' },
    '金融': { src: IMG + 'items/cat-finance.png',   name: '金条',     fb: '🪙' },
    '旅行': { src: IMG + 'items/cat-travel.png',    name: '旅行货车', fb: '🚌' },
    '其他': { src: IMG + 'items/cat-other.png',     name: '祝尼魔',   fb: '🍏' },
    /* 6 Income Categories */
    '工资':     { src: IMG + 'items/cat-salary.png',   name: '宝箱',       fb: '💰' },
    '奖金':     { src: IMG + 'items/cat-bonus.png',    name: '杨桃',       fb: '🌟' },
    '副业':     { src: IMG + 'items/cat-sidejob.png',  name: '防风草',     fb: '🥕' },
    '投资收益': { src: IMG + 'items/cat-invest.png',   name: '钻石',       fb: '💎' },
    '人情收入': { src: IMG + 'items/cat-gift-in.png',  name: '美人鱼吊坠', fb: '🐚' },
    '其他收入': { src: IMG + 'items/cat-other-in.png', name: '五彩碎片',   fb: '🌈' }
  };

  var DEFAULT_ICON = { src: IMG + 'items/cat-other.png', name: '祝尼魔', fb: '🍏' };

  function getCat(cat) {
    return CAT_ICONS[cat] || DEFAULT_ICON;
  }

  function fallbackImg(el, text) {
    if (!el || el.dataset.fbDone) return;
    el.dataset.fbDone = '1';
    var span = document.createElement('span');
    span.className = 'sv-img-fb ' + (el.dataset.fbClass || '');
    span.textContent = text || el.dataset.fb || '★';
    if (el.parentNode) el.parentNode.replaceChild(span, el);
  }

  function catImgHtml(cat, cls) {
    var info = getCat(cat);
    var c = 'px-icon ' + (cls || 'sv-cat-img');
    return '<img class="' + c + '" src="' + info.src + '" alt="' + info.name + '" data-fb="' + info.fb + '" onerror="window.StardewUI.fallback(this)">';
  }

  function uiImgHtml(file, cls, alt, fb) {
    var c = 'px-icon ' + (cls || '');
    return '<img class="' + c + '" src="' + IMG + 'ui/' + file + '" alt="' + (alt || '') + '" data-fb="' + (fb || '★') + '" onerror="window.StardewUI.fallback(this)">';
  }

  function goldGHtml(cls) {
    return '<img class="px-icon sv-g-icon ' + (cls || '') + '" src="' + IMG + 'ui/gold-g.png" alt="G" data-fb="G" data-fb-class="sv-g-fb" onerror="window.StardewUI.fallback(this)">';
  }

  function qualityStarHtml(count) {
    var isIridium = count >= 4;
    var file = isIridium ? 'iridium-star.png' : 'gold-star.png';
    var fb = isIridium ? '✦' : '★';
    return '<img class="px-icon sv-star-icon" src="' + IMG + 'ui/' + file + '" alt="" data-fb="' + fb + '" onerror="window.StardewUI.fallback(this)">';
  }

  /* Purely visual ghost fly-out clone so state transitions stay synchronous & bug-free */
  function flyOutCard(cardEl, mode) {
    if (!cardEl) return;
    try {
      var rect = cardEl.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      var ghost = cardEl.cloneNode(true);
      ghost.removeAttribute('id');
      ghost.querySelectorAll('[id]').forEach(function (n) { n.removeAttribute('id'); });
      ghost.className = cardEl.className + ' sv-ghost-card sv-fly-' + (mode || 'confirm');
      ghost.style.position = 'fixed';
      ghost.style.left = rect.left + 'px';
      ghost.style.top = rect.top + 'px';
      ghost.style.width = rect.width + 'px';
      ghost.style.height = rect.height + 'px';
      ghost.style.margin = '0';
      ghost.style.zIndex = '80';
      ghost.style.pointerEvents = 'none';
      document.body.appendChild(ghost);
      setTimeout(function () { if (ghost.parentNode) ghost.parentNode.removeChild(ghost); }, 420);
    } catch (e) {}
  }

  /* Floating pixel -XX G / +XX G popup */
  function spawnGoldFloat(anchorEl, sign, amountStr, isIncome) {
    try {
      var x = window.innerWidth / 2;
      var y = window.innerHeight * 0.44;
      if (anchorEl) {
        var r = anchorEl.getBoundingClientRect();
        if (r.width) {
          x = r.left + r.width / 2;
          y = r.top + Math.min(r.height * 0.35, 90);
        }
      }
      var el = document.createElement('div');
      el.className = 'sv-float-gold ' + (isIncome ? 'inc' : 'exp');
      el.style.left = x + 'px';
      el.style.top = y + 'px';
      el.innerHTML =
        '<img class="px-icon sv-float-coin" src="' + IMG + 'ui/gold-coin.png" alt="" data-fb="●" onerror="window.StardewUI.fallback(this)">' +
        '<span>' + (sign || '') + amountStr + ' G</span>';
      document.body.appendChild(el);
      setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 950);
    } catch (e) {}
  }

  /* Update all mute button icons in the page */
  function syncMuteBtn() {
    var muted = window.StardewSFX && window.StardewSFX.isMuted();
    document.querySelectorAll('.sv-mute-btn').forEach(function (btn) {
      btn.setAttribute('aria-pressed', muted ? 'true' : 'false');
      btn.title = muted ? '开启星露谷音效' : '静音';
      btn.classList.toggle('is-muted', !!muted);
      btn.innerHTML = uiImgHtml(muted ? 'music-off.png' : 'music-on.png', 'sv-mute-icon', muted ? '已静音' : '音效开', muted ? '🔇' : '♪');
    });
  }

  /* Wire up global mute button and Junimo Easter Egg */
  function initChrome() {
    syncMuteBtn();
    document.querySelectorAll('.sv-mute-btn').forEach(function (btn) {
      btn.onclick = function (e) {
        e.stopPropagation();
        if (window.StardewSFX) window.StardewSFX.toggleMute();
        syncMuteBtn();
      };
    });
    document.querySelectorAll('.sv-junimo-mascot').forEach(function (j) {
      j.onclick = function () {
        if (window.StardewSFX) window.StardewSFX.play('junimo', 0.55);
        j.classList.remove('is-jumping');
        void j.offsetWidth;
        j.classList.add('is-jumping');
      };
    });
    if (window.StardewSFX) window.StardewSFX.preload();
  }

  window.StardewUI = {
    CAT_ICONS: CAT_ICONS,
    getCat: getCat,
    fallback: fallbackImg,
    catImgHtml: catImgHtml,
    uiImgHtml: uiImgHtml,
    goldGHtml: goldGHtml,
    qualityStarHtml: qualityStarHtml,
    flyOutCard: flyOutCard,
    spawnGoldFloat: spawnGoldFloat,
    syncMuteBtn: syncMuteBtn,
    initChrome: initChrome
  };
})();

(function(){
  /* 与 App 壳通信（网页版没有这个对象，自动跳过） */
  window.__appPost = function(name, val){
    try {
      var h = window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers[name];
      if (h) h.postMessage(val == null ? '1' : String(val));
    } catch(e){}
  };
  window.__appReady = function(){
    if (window.__appReadySent) return;
    window.__appReadySent = true;
    var reveal = function(){
      try { document.documentElement.classList.remove('booting'); } catch(e){}
    };
    if (window.requestAnimationFrame) requestAnimationFrame(reveal); else setTimeout(reveal, 16);
    window.__appPost('ready', '1');
  };

  /* 主题：始终跟随系统；手动切换只在本次会话内有效，重开就回到跟随系统 */
  var THEME_KEY = 'appindex.theme';
  (function themeInit(){
    var sysDark = function(){ try { return !!(window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches); } catch(e){ return false; } };
    var saved = null;
    try { saved = sessionStorage.getItem(THEME_KEY); } catch(e){}
    var apply = function(){
      var dark = (saved === 'dark') || (saved !== 'light' && sysDark());
      document.documentElement.dataset.theme = dark ? 'dark' : '';
      try{
        var m = document.querySelector('meta[name="theme-color"]');
        if(m) m.setAttribute('content', dark ? '#000000' : '#ffffff');
      }catch(e){}
      window.__appPost('theme', dark ? 'dark' : 'light');
    };
    apply();
    try {
      var mq = window.matchMedia('(prefers-color-scheme: dark)');
      var onChange = function(){ if(saved !== 'dark' && saved !== 'light') apply(); };
      if(mq.addEventListener) mq.addEventListener('change', onChange);
      else if(mq.addListener) mq.addListener(onChange);
    } catch(e){}
  })();
  var LOGO = 'data:image/png;base64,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';
  var DATA = window.APP_DATA || { apps: [] };
  var BUILD_ID = '20261124-1335';
  try{ if(DATA.site && DATA.site.title) document.title = DATA.site.title; }catch(e){}
  function isLive(a){
    if(!a) return false;
    if(a.offline) return false;
    if(a.expireAt){
      var end = new Date(String(a.expireAt) + 'T23:59:59');
      if(!isNaN(end.getTime()) && Date.now() > end.getTime()) return false;
    }
    return true;
  }
  var ALL = (DATA.apps || []).filter(function(a){ return a && a.name && isLive(a); });
  var COLOR = { '游戏':'#2b6e37', '应用':'#2f5fbf', '软件':'#15489c', '插件':'#5b3aa8', '其他':'#3a3a3c', '影视':'#7c2a38', '未分类':'#3a3a3c' };
  var state = { tab:'today', screen:'home', listTitle:'', detail:null, q:'', sort:'default', homeScroll:0, genre:'' };

  /* 回到列表时把滚动位置还回去（iOS 里 pop 回上一页必须停在原位，不能回顶） */
  function restoreScroll(y){
    y = y || 0;
    var cur = window.pageYOffset || document.documentElement.scrollTop || 0;
    // 已经停在这个位置就不要再调 scrollTo：iOS 会被这次“原地滚动”唤醒，
    // 右侧弹出一条竖向滚动指示器，右滑取消回弹时特别明显。
    if(y === 0 && cur <= 0) return;
    if(Math.abs(cur - y) < 1) return;
    window.scrollTo(0, y);
    requestAnimationFrame(function(){
      var now = window.pageYOffset || document.documentElement.scrollTop || 0;
      if(Math.abs(now - y) >= 1) window.scrollTo(0, y);
    });
  }

  /* 进详情/切页回到顶部时，已经在顶部就别再调 scrollTo，避免 iOS 闪出右侧滚动条 */
  function jumpTop(){
    var cur = window.pageYOffset || document.documentElement.scrollTop || 0;
    if(cur > 0) window.scrollTo(0, 0);
  }

  function catOf(a){ return a.category || '未分类'; }

  /* 从图标提取主色，作为卡片底色（失败则回退分类色） */
  var ICON_BG = {}, ICON_BUSY = {};
  function colorFromIcon(a){
    if(!a || !a.icon) return null;
    if(ICON_BG[a.id]) return ICON_BG[a.id];
    if(ICON_BUSY[a.id]) return null;
    ICON_BUSY[a.id] = true;

    function paint(src, isRetry){
      var img = new Image();
      img.onload = function(){
        try{
          var cv = document.createElement('canvas');
          cv.width = 24; cv.height = 24;
          var x = cv.getContext('2d');
          x.drawImage(img, 0, 0, 24, 24);
          var d = x.getImageData(0, 0, 24, 24).data;

          // 统计所有不透明像素的颜色桶，取「出现次数最多」的那个
          var bucket = {}, list = [];
          for(var i = 0; i < d.length; i += 4){
            if(d[i + 3] < 140) continue;
            var r = d[i], g = d[i + 1], b = d[i + 2];
            var key = (r >> 4) + ',' + (g >> 4) + ',' + (b >> 4);
            if(!bucket[key]) bucket[key] = { n: 0, r: 0, g: 0, b: 0 };
            bucket[key].n++; bucket[key].r += r; bucket[key].g += g; bucket[key].b += b;
          }
          for(var k in bucket){
            var o = bucket[k];
            var R = o.r / o.n, G = o.g / o.n, B = o.b / o.n;
            // 亮度：0 黑 → 1 白
            var lum = (0.299 * R + 0.587 * G + 0.114 * B) / 255;
            var mx = Math.max(R, G, B), mn = Math.min(R, G, B);
            var sat = mx === 0 ? 0 : (mx - mn) / mx;
            list.push({ n: o.n, r: R, g: G, b: B, lum: lum, sat: sat });
          }
          list.sort(function(p1, p2){ return p2.n - p1.n; });

          ICON_BUSY[a.id] = false;
          if(!list.length) return;

          // 从最多的开始找：太黑/太白/太灰的都跳过，取第一个能用的
          var pick = null;
          for(var j = 0; j < list.length; j++){
            var c = list[j];
            if(c.lum < 0.12 || c.lum > 0.9) continue;   // 太黑 / 太白
            if(c.sat < 0.12) continue;                  // 太灰
            pick = c; break;
          }
          if(!pick){
            // 整张图都是黑白灰 → 用最深/最浅之外的那个最多次要色
            for(var m = 0; m < list.length; m++){
              if(list[m].lum >= 0.12 && list[m].lum <= 0.9){ pick = list[m]; break; }
            }
          }
          if(!pick) pick = list[0];

          // 稍微压暗一点，保证白字可读
          var f = 0.84;
          ICON_BG[a.id] = 'rgb(' + Math.round(pick.r * f) + ',' + Math.round(pick.g * f) + ',' + Math.round(pick.b * f) + ')';

          if(!colorFromIcon._t){
            colorFromIcon._t = setTimeout(function(){ colorFromIcon._t = null; try{ render(); }catch(e){} }, 60);
          }
        }catch(e){
          if(isRetry){ ICON_BUSY[a.id] = false; return; }
          fetch(src).then(function(r){ return r.blob(); }).then(function(bl){
            paint(URL.createObjectURL(bl), true);
          }).catch(function(){ ICON_BUSY[a.id] = false; });
        }
      };
      img.onerror = function(){ ICON_BUSY[a.id] = false; };
      img.src = src;
    }

    paint(fixPath(a.icon), false);
    return null;
  }

  /* 从详情大图取主色（有就用它，最贴合内容） */
  var SHOT_BG = {}, SHOT_BUSY = {};
  function colorFromShot(a){
    if(!a || !a.shots || !a.shots.length) return null;
    if(SHOT_BG[a.id]) return SHOT_BG[a.id];
    if(SHOT_BUSY[a.id]) return null;
    SHOT_BUSY[a.id] = true;

    function paint(src, isRetry){
      var img = new Image();
      img.onload = function(){
        try{
          var cv = document.createElement('canvas');
          cv.width = 32; cv.height = 32;
          var x = cv.getContext('2d');
          x.drawImage(img, 0, 0, 32, 32);
          var d = x.getImageData(0, 0, 32, 32).data;

          var bucket = {}, list = [];
          for(var i = 0; i < d.length; i += 4){
            if(d[i + 3] < 140) continue;
            var r = d[i], g = d[i + 1], b = d[i + 2];
            var key = (r >> 4) + ',' + (g >> 4) + ',' + (b >> 4);
            if(!bucket[key]) bucket[key] = { n: 0, r: 0, g: 0, b: 0 };
            bucket[key].n++; bucket[key].r += r; bucket[key].g += g; bucket[key].b += b;
          }
          for(var k in bucket){
            var o = bucket[k];
            var R = o.r / o.n, G = o.g / o.n, B = o.b / o.n;
            var lum = (0.299 * R + 0.587 * G + 0.114 * B) / 255;
            var mx = Math.max(R, G, B), mn = Math.min(R, G, B);
            var sat = mx === 0 ? 0 : (mx - mn) / mx;
            list.push({ n: o.n, r: R, g: G, b: B, lum: lum, sat: sat });
          }
          list.sort(function(p1, p2){ return p2.n - p1.n; });

          SHOT_BUSY[a.id] = false;
          if(!list.length) return;

          var pick = null;
          for(var j = 0; j < list.length; j++){
            var c = list[j];
            if(c.lum < 0.10 || c.lum > 0.88) continue;
            if(c.sat < 0.10) continue;
            pick = c; break;
          }
          if(!pick){
            for(var m = 0; m < list.length; m++){
              if(list[m].lum >= 0.10 && list[m].lum <= 0.88){ pick = list[m]; break; }
            }
          }
          if(!pick) pick = list[0];

          var f = 0.80;
          SHOT_BG[a.id] = 'rgb(' + Math.round(pick.r * f) + ',' + Math.round(pick.g * f) + ',' + Math.round(pick.b * f) + ')';

          if(!colorFromShot._t){
            colorFromShot._t = setTimeout(function(){ colorFromShot._t = null; try{ render(); }catch(e){} }, 60);
          }
        }catch(e){
          if(isRetry){ SHOT_BUSY[a.id] = false; return; }
          fetch(src).then(function(r){ return r.blob(); }).then(function(bl){
            paint(URL.createObjectURL(bl), true);
          }).catch(function(){ SHOT_BUSY[a.id] = false; });
        }
      };
      img.onerror = function(){ SHOT_BUSY[a.id] = false; };
      img.src = src;
    }

    paint(fixPath(a.shots[0]), false);
    return null;
  }

  function color(a){
    if(a.color) return a.color;            // ⓪ 后台算好的固定色（两端完全一致）
    var sh = colorFromShot(a);            // ① 详情大图主色（最贴合内容）
    if(sh) return sh;
    var ic = colorFromIcon(a);            // ② 图标主色
    if(ic) return ic;
    var c = COLOR[catOf(a)];              // ③ 分类固定色
    if(c) return c;
    // ④ 名称哈希 → 16 色调色板（稳定、不随机）
    var PAL = [
      '#2f5fbf', '#5b3aa8', '#2b6e37', '#b0462f',
      '#1f7a8c', '#7a4b1f', '#8c2f6b', '#3d6b1f',
      '#2f4b8c', '#6b2f8c', '#8c5a2f', '#1f5f6b',
      '#8c2f3d', '#4b2f6b', '#2f8c5a', '#6b5a2f'
    ];
    var h = 0, nm = String(a.name || '');
    for(var i = 0; i < nm.length; i++) h = (h * 31 + nm.charCodeAt(i)) % 9979;
    return PAL[h % PAL.length];
  }
  function sub(a){
    var t = (a.description || '').replace(/\s+/g,' ').trim();
    return t ? t.slice(0, 48) : ((a.platform || '') + (a.size ? ' · ' + a.size : ''));
  }
  function fixPath(u){ if(!u) return ''; if(/^https?:|^data:/.test(u)) return u; return u.replace(/^\/+/, ''); }
  window.fp = fixPath;
  window.__RENDER = function(){ try{ render(); }catch(e){} };
  function iconHTML(a){
    if(a.icon) return '<img src="' + fixPath(a.icon) + '" alt="">';
    return '<span>' + (a.iconText || a.name || '?').slice(0,2) + '</span>';
  }
  function bgLayer(a){
    var shot = (a.shots && a.shots.length) ? a.shots[0] : null;
    if(shot){
      var u = fixPath(shot);
      return '<div class="bg" style="background-image:url(\'' + u + '\')"></div>' +
             '<img class="shotlb" src="' + u + '" alt="" draggable="false">' +
             '<div class="veil soft"></div>';
    }
    if(!a.icon) return '<div class="veil"></div>';
    return '<div class="bg" style="background-image:url(\'' + fixPath(a.icon) + '\')"></div><div class="veil"></div>';
  }

  function color(a){
    var ic = colorFromIcon(a);
    if(ic) return ic;
    var c = COLOR[catOf(a)];
    if(c) return c;
    var PAL = ['#2f5fbf', '#5b3aa8', '#2b6e37', '#b0462f', '#1f7a8c', '#7a4b1f'];
    var h = 0, nm = String(a.name || '');
    for(var i = 0; i < nm.length; i++) h = (h * 31 + nm.charCodeAt(i)) % 997;
    return PAL[h % PAL.length];
  }
  function sub(a){
    var t = (a.description || '').replace(/\s+/g,' ').trim();
    return t ? t.slice(0, 48) : ((a.platform || '') + (a.size ? ' · ' + a.size : ''));
  }
  function fixPath(u){ if(!u) return ''; if(/^https?:|^data:/.test(u)) return u; return u.replace(/^\/+/, ''); }
  window.fp = fixPath;
  function iconHTML(a){
    if(a.icon) return '<img src="' + fixPath(a.icon) + '" alt="">';
    return '<span>' + (a.iconText || a.name || '?').slice(0,2) + '</span>';
  }
  
  function sizeNum(s){ var m = String(s||'').match(/[\d.]+/); return m ? m[0] : '—'; }
  function sizeUnit(s){ var m = String(s||'').match(/[a-zA-Z]+/); return m ? m[0].toUpperCase() : ''; }
  function ago(v){
    var t = Date.parse(String(v || '').replace(' ', 'T'));
    if(!t) return '';
    var d = Date.now() - t;
    if(d < 0) d = 0;
    var m = Math.floor(d / 60000), hh = Math.floor(m / 60), dd = Math.floor(hh / 24), ww = Math.floor(dd / 7);
    if(m < 1) return '刚刚';
    if(m < 60) return m + ' 分钟前';
    if(hh < 24) return hh + ' 小时前';
    if(dd < 7) return dd + ' 天前';
    if(ww < 5) return ww + ' 周前';
    return fmtDay(v).slice(0, 10);
  }
  function fmtDay(v){
    var s = String(v || '').trim();
    if(!s) return '—';
    return s.replace('T',' ').slice(0,16);
  }
  function latest(a){ return String(a.updatedAt || a.addedAt || a.date || ''); }
  function todayKey(){
    var d = new Date(), p = function(n){ return ('0'+n).slice(-2); };
    return d.getFullYear() + '-' + p(d.getMonth()+1) + '-' + p(d.getDate());
  }
  function listFor(tab){
    if(tab === 'games') return ALL.filter(function(a){ return catOf(a) === '游戏'; });
    if(tab === 'movies') return ALL.filter(function(a){ return catOf(a) === '影视'; });
    if(tab === 'apps')  return ALL.filter(function(a){ var c = catOf(a); return c !== '游戏' && c !== '影视'; });
    if(tab === 'today'){
      var t = todayKey();
      return ALL.filter(function(a){ return latest(a).slice(0,10) === t; })
        .sort(function(x, y){ return String(latest(y)).localeCompare(String(latest(x))); });
    }
    return ALL;
  }
  var TABL = { today:'Today', games:'游戏', apps:'App', movies:'影视', search:'搜索' };
  function tabLabel(t){ return TABL[t || ''] || 'App'; }

  /* ---------- 头部 ---------- */
  function renderHead(){
    var box = document.getElementById('head');
    if(state.screen === 'home'){
      var t = tabLabel(state.tab);
      box.innerHTML =
        '<h1>' + t + '</h1>' +
        '<div class="avatar" id="avabtn" role="button" aria-label="设置"><img src="' + LOGO + '" alt=""></div>' +
        '<div class="menu" id="menu">' +
          '<button class="mi" data-act="theme">' +
            '<svg class="ic" viewBox="0 0 24 24"><path d="M20.5 14.3A8.6 8.6 0 0 1 9.7 3.5a8.6 8.6 0 1 0 10.8 10.8Z"/></svg>' +
            '<span>暗黑模式</span><span class="sw' + (document.documentElement.dataset.theme === 'dark' ? ' on' : '') + '"></span>' +
          '</button>' +
          '<button class="mi" data-act="share">' +
            '<svg class="ic" viewBox="0 0 24 24"><path d="M12 3.5v10"/><path d="m8.5 7 3.5-3.5L15.5 7"/><path d="M6 11.5V19a1.5 1.5 0 0 0 1.5 1.5h9A1.5 1.5 0 0 0 18 19v-7.5"/></svg>' +
            '<span>分享给朋友</span></button>' +
          '<button class="mi" data-act="help">' +
            '<svg class="ic" viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/><path d="M9.6 9.4a2.5 2.5 0 1 1 3.4 2.3c-.6.3-1 .9-1 1.6v.4"/></svg>' +
            '<span>使用说明</span></button>' +
        '</div>';
      return;
    }
    var label = state.screen === 'help' ? '使用说明' : tabLabel(state.tab);
    box.innerHTML = '<button class="back" data-act="back">' +
      '<svg viewBox="0 0 24 24"><path d="m14.5 6-6 6 6 6"/></svg>' + label + '</button>' +
      '<div class="avatar" id="avabtn2" role="button" aria-label="设置"><img src="' + LOGO + '" alt=""></div>' +
      '<div class="menu" id="menu">' +
          '<button class="mi" data-act="theme"><svg class="ic" viewBox="0 0 24 24"><path d="M20.5 14.3A8.6 8.6 0 0 1 9.7 3.5a8.6 8.6 0 1 0 10.8 10.8Z"/></svg>' +
            '<span>暗黑模式</span><span class="sw' + (document.documentElement.dataset.theme === 'dark' ? ' on' : '') + '"></span></button>' +
          '<button class="mi" data-act="share"><svg class="ic" viewBox="0 0 24 24"><path d="M12 3.5v10"/><path d="m8.5 7 3.5-3.5L15.5 7"/><path d="M6 11.5V19a1.5 1.5 0 0 0 1.5 1.5h9A1.5 1.5 0 0 0 18 19v-7.5"/></svg><span>分享给朋友</span></button>' +
          '<button class="mi" data-act="help"><svg class="ic" viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/><path d="M9.6 9.4a2.5 2.5 0 1 1 3.4 2.3c-.6.3-1 .9-1 1.6v.4"/></svg><span>使用说明</span></button>' +
        '</div>';
  }

  /* ---------- 卡片 ---------- */
  // Today 大卡第二行：只显示 平台 · 版本 · 大小，不显示简介
  function meta(a){
    var bits = [];
    if(a.platform) bits.push(a.platform);
    if(a.version) bits.push('v' + a.version);
    if(a.size) bits.push(a.size);
    return bits.length ? bits.join(' · ') : '—';
  }
  function promoEsc(s){
    return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){
      return { '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c];
    });
  }
  function promoIcon(a){
    if(a.icon) return '<img src="' + fixPath(a.icon) + '" alt="">';
    if(a.shots && a.shots.length) return '<img src="' + fixPath(a.shots[0]) + '" alt="">';
    return '<span>' + promoEsc(a.iconText || a.name || '?').slice(0, 2) + '</span>';
  }
  function promoEyebrow(a){
    var cat = catOf(a);
    if(cat === '影视') return '口碑回归 · ' + (a.genre || a.note || '影视');
    if(cat === '游戏') return '本周热玩 · 游戏';
    if(cat === '插件') return '实用工具 · 插件';
    return '今日精选 · App';
  }
  function promoMeta(a){
    var cat = catOf(a), bits = [];
    if(cat === '影视'){
      if(a.genre || a.note) bits.push(a.genre || a.note);
    } else {
      if(a.platform) bits.push(a.platform);
      if(a.version) bits.push('v' + a.version);
    }
    if(a.size) bits.push(a.size);
    return bits.length ? bits.join(' · ') : '—';
  }
  function todayCard(a){
    var cat = catOf(a);
    var art = a.backdrop || '';
    var shot = (a.shots && a.shots.length) ? a.shots[0] : '';
    var pos = '30% center';
    if(!art && shot){ art = shot; pos = 'center top'; }
    var badge = String(a.badge || '').trim();
    var genre = a.genre || a.note || catOf(a);
    var sub = String(a.note || '').trim();
    if(sub === String(genre)) sub = '';
    return '<div class="promo" data-open="' + a.id + '">' +
      (art
        ? '<div class="pbg" style="background-image:url(\'' + fixPath(art) + '\');background-position:' + pos + '"></div>'
        : '<div class="pfallback" style="background:linear-gradient(160deg,' + color(a) + ' 0%,#04101f 72%)">' + promoIcon(a) + '</div>') +
      '<div class="pveil"></div>' +
      (badge ? '<div class="pbadge"><i></i>' + promoEsc(badge) + '</div>' : '') +
      '<div class="pcontent">' +
        '<div class="peyebrow">' + promoEsc(promoEyebrow(a)) + '</div>' +
        '<div class="ptitle">' + promoEsc(a.name) + '</div>' +
        (sub ? '<div class="psub">' + promoEsc(sub) + '</div>' : '') +
        '<div class="pdivider"></div>' +
        '<div class="prow">' +
          '<div class="picon">' + promoIcon(a) + '</div>' +
          '<div class="pinfo"><div class="pname">' + promoEsc(a.name) + '</div>' +
            '<div class="pmeta">' + promoEsc(promoMeta(a)) + '</div></div>' +
          '<button class="get pget" data-dl="' + dlState(a) + '">' + dlLabel(a) + '</button>' +
        '</div>' +
      '</div></div>';
  }
  function featBlock(a){
    return '<div class="feat" data-open="' + a.id + '">' +
      '<div class="kick">' + (state.tab === 'games' ? '本周热玩' : (state.tab === 'movies' ? '热门影视' : '现已推出')) + '</div>' +
      '<h2>' + a.name + '</h2><p class="sub1">' + (a.note || '') + '</p>' +
      '<div class="visual" style="background:' + color(a) + '">' + bgLayer(a) +
        iconHTML(a).replace('<img ', '<img class="big" ').replace('<span>', '<span class="big">') +
        '<div class="overlay"><div class="ic">' + iconHTML(a) + '</div>' +
          '<div class="m"><b>' + a.name + '</b><span>' + (a.note || '') + '</span></div>' +
          '<button class="get" data-dl="' + dlState(a) + '">' + dlLabel(a) + '</button></div>' +
      '</div></div>';
  }
  var QKEY = 'appindex.qlog';
  function qLog(){
    try{ return JSON.parse(localStorage.getItem(QKEY) || '{}'); }catch(e){ return {}; }
  }
  function qAdd(w){
    w = String(w || '').trim();
    if(w.length < 1) return;
    var o = qLog();
    o[w] = (o[w] || 0) + 1;
    try{ localStorage.setItem(QKEY, JSON.stringify(o)); }catch(e){}
  }
  function qTop(n){
    var o = qLog();
    var arr = Object.keys(o).sort(function(x, y){ return o[y] - o[x]; });
    return arr.slice(0, n);
  }
  function exploreWords(n){
    var t = qTop(n);
    if(t.length >= n) return t.slice(0, n);
    // 不够就用分类名 + 应用名补
    var cats = {};
    ALL.forEach(function(a){ cats[catOf(a)] = (cats[catOf(a)] || 0) + 1; });
    var rest = Object.keys(cats).sort(function(x, y){ return cats[y] - cats[x]; });
    t.forEach(function(w){ rest = rest.filter(function(r){ return r !== w; }); });
    var out = t.concat(rest).slice(0, n);
    if(out.length < n){
      ALL.slice().sort(function(x, y){ return String(latest(y)).localeCompare(String(latest(x))); })
        .forEach(function(a){
          if(out.length < n && out.indexOf(a.name) === -1) out.push(a.name);
        });
    }
    return out;
  }

  var DLKEY = 'appindex.dl';
  function dlAll(){
    try{ return JSON.parse(localStorage.getItem(DLKEY) || '{}'); }catch(e){ return {}; }
  }
  function dlGet(id){ return dlAll()[id] || null; }
  function dlSet(id, ver){
    var o = dlAll(); o[id] = String(ver || '');
    try{ localStorage.setItem(DLKEY, JSON.stringify(o)); }catch(e){}
  }
  function dlState(a){
    var rec = dlGet(a.id);
    if(rec === null) return 'get';
    return String(rec) === String(a.version || '') ? 'got' : 'update';
  }
  function dlLabel(a){
    var st = dlState(a);
    return st === 'got' ? '已获取' : (st === 'update' ? '更新' : '获取');
  }
  function dlUpdates(){
    var o = dlAll(), out = [];
    ALL.forEach(function(a){
      var rec = o[a.id];
      if(rec === undefined) return;
      if(String(rec) !== String(a.version || '')) out.push({ app: a, from: rec });
    });
    return out;
  }
  function dlCount(){ try { return dlUpdates().length; } catch(e){ return 0; } }
  window.__BUILD = BUILD_ID;
  var NICKKEY = 'appindex.nick';
  function getNick(){ try{ return localStorage.getItem(NICKKEY) || ''; }catch(e){ return ''; } }
  function setNick(v){ try{ localStorage.setItem(NICKKEY, String(v || '').slice(0, 16)); }catch(e){} }
  function makeCode(){
    var items = {};
    var all = dlAll();
    Object.keys(all).forEach(function(id){
      var r = all[id];
      items[id] = (typeof r === 'string') ? { v: r } : { v: r.v, at: r.at || null };
    });
    var payload = { n: getNick(), t: Date.now(), items: items };
    var b64 = btoa(unescape(encodeURIComponent(JSON.stringify(payload))));
    return b64.replace(/=+$/, '');
  }
  function readCode(code){
    var clean = String(code || '').replace(/\s+/g, '');
    var pad = clean.length % 4 ? '='.repeat(4 - clean.length % 4) : '';
    var json = decodeURIComponent(escape(atob(clean + pad)));
    var obj = JSON.parse(json);
    if(!obj || typeof obj !== 'object' || !obj.items) throw new Error('码无效');
    return obj;
  }
  function applyCode(code){
    var obj = readCode(code);
    var all = dlAll();
    Object.keys(obj.items).forEach(function(id){
      var it = obj.items[id] || {};
      all[id] = { v: String(it.v || ''), at: it.at || new Date().toISOString() };
    });
    try{ localStorage.setItem(DLKEY, JSON.stringify(all)); }catch(e){}
    if(obj.n) setNick(obj.n);
    return Object.keys(obj.items).length;
  }
  window.__ME = { nick: getNick, setNick: setNick, makeCode: makeCode, applyCode: applyCode };

    window.__shotFail = function(img){
    var item = img.closest('.shotitem');
    if(item){ var bg = item.querySelector('.shotbg'); if(bg) bg.style.backgroundImage = 'none'; item.classList.add('shotdead'); }
    var wrap = img.closest('.shots');
    if(!wrap) return;
    setTimeout(function(){
      if(wrap.querySelector('.shotitem:not(.shotdead)')) return;
      var a = state.detail; if(!a) return;
      var holder = document.createElement('div');
      holder.className = 'dshot';
      holder.innerHTML = bgLayer(a) + (a.icon ? '<img src="' + fixPath(a.icon) + '" alt="">' : '<span class="tile">' + (a.iconText || a.name || '?').slice(0,2) + '</span>');
      if(wrap.parentNode) wrap.parentNode.replaceChild(holder, wrap);
    }, 80);
  };

window.__DL = { updates: dlUpdates, set: dlSet, get: dlGet, state: dlState, label: dlLabel, all: dlAll };
  window.gotoHelp = function(){
    state.screen = 'help'; state.listTitle = '使用说明';
    render(); window.scrollTo(0, 0);
  };
  window.APP_NAV = {
    help: function(){
      state.screen = 'help'; state.listTitle = '使用说明';
      render(); window.scrollTo(0, 0);
    },
    detail: function(a){
      if(!a) return;
      state.detail = a; state.screen = 'detail'; state.listTitle = '账户';
      render(); jumpTop();
    }
  };

  function clearLockIfIdle(){
    var g = document.getElementById('gate2');
    var p = document.querySelector('.spnl');
    var openPanel = p && p.classList.contains('on');
    if(!g && !openPanel) document.documentElement.classList.remove('locked');
  }
  window.clearLockIfIdle = clearLockIfIdle;

  function paintBadge(){
    var n = 0;
    try { n = (window.__DL ? window.__DL.updates().length : 0); } catch(e){ n = 0; }
    document.querySelectorAll('.avatar').forEach(function(av){
      var b = av.querySelector('.badge');
      if(!n){ if(b) b.remove(); return; }
      if(!b){
        b = document.createElement('span');
        b.className = 'badge';
        av.appendChild(b);
      }
      b.textContent = n > 99 ? '99+' : n;
    });
  }
  window.paintBadge = paintBadge;

  function row(a){
    return '<div class="row" data-open="' + a.id + '"><div class="ic">' + iconHTML(a) + '</div>' +
      '<div class="tx' + (a.note ? ' has-note' : '') + '">' +
        '<div class="l1">' + a.name + '</div>' +
        (a.note ? '<div class="l2">' + a.note + '</div>' : '') +
      '</div>' +
      '<button class="btn" data-dl="' + dlState(a) + '">' + dlLabel(a) + '</button></div>';
  }

  /* ---------- 影视页（Apple TV 风：满幅剧照 + 超大剧名） ---------- */
  function mvTitleCls(name){
    var n = 0, s = String(name || '');
    for(var i = 0; i < s.length; i++) n += (/[\x00-\xff]/.test(s.charAt(i)) ? 1 : 2);
    if(n <= 9) return 's1';
    if(n <= 16) return 's2';
    return 's3';
  }
  function mvMeta(a){
    var bits = [];
    if(a.note) bits.push(a.note);
    if(a.version) bits.push('v' + a.version);
    var sz = a.size ? '<em class="mvsz">' + a.size + '</em>' : '';
    if(!bits.length) return sz || catOf(a);
    return bits.join(' · ') + sz;
  }
  function mvHeroPic(a){
    var bd = a.backdrop || (a.shots && a.shots.length ? a.shots[0] : '');
    if(bd) return '<img class="mvpic" src="' + fixPath(bd) + '" alt="" draggable="false">';
    if(a.icon) return '<div class="mvbg" style="background-image:url(\'' + fixPath(a.icon) + '\')"></div><div class="mvblur"></div>';
    return '<div class="mvno" style="background:linear-gradient(155deg,' + color(a) + ' 0%,#131317 78%)"></div><div class="mvblur"></div>';
  }
  function mvSlide(a){
    var st = dlState(a);
    return '<div class="mvslide" data-open="' + a.id + '">' +
      mvHeroPic(a) +
      '<div class="mvveil"></div>' +
      '<div class="mvinfo">' +
        '<div class="mvttl ' + mvTitleCls(a.name) + '">' + a.name + '</div>' +
        '<div class="mvmeta">' + mvMeta(a) + '</div>' +
        (a.description ? '<div class="mvtag">' + String(a.description).replace(/\n/g, ' ') + '</div>' : '') +
        '<button class="mvplay' + (st === 'got' ? ' got' : '') + '" data-dl="' + st + '">' +
          '<svg viewBox="0 0 24 24"><path d="M8 5.2v13.6L19 12 8 5.2Z"/></svg>' + dlLabel(a) +
        '</button>' +
      '</div>' +
    '</div>';
  }
  var MV_GENRES = ['电影','电视剧','综艺'];
function mvGenre(a){
  if(a.genre) return a.genre;
  var n = (a.note || '').split(/[·\/|,，]/)[0].trim();
  if(MV_GENRES.indexOf(n) > -1) return n;
  if(!n) return '';
  if(n.indexOf('影') > -1) return '电影';
  if(n.indexOf('剧') > -1) return '电视剧';
  if(n.indexOf('综艺') > -1 || n.indexOf('秀') > -1) return '综艺';
  return '';
}
function mvChips(all){
  var set = [];
  all.forEach(function(a){
    var g = mvGenre(a);
    if(g && set.indexOf(g) < 0) set.push(g);
  });
  set.sort(function(x, y){
    var ix = MV_GENRES.indexOf(x), iy = MV_GENRES.indexOf(y);
    return (ix < 0 ? 99 : ix) - (iy < 0 ? 99 : iy);
  });
  if(set.length < 2) return '';
  if(state.genre && set.indexOf(state.genre) < 0) state.genre = '';
  return '<div class="mvseg">' + ['全部'].concat(set).map(function(g){
    var v = (g === '全部') ? '' : g;
    return '<button data-genre="' + v + '"' + (state.genre === v ? ' class="on"' : '') + '>' + g + '</button>';
  }).join('') + '</div>';
}function mvPoster(a){
    var img = a.poster || (a.shots && a.shots.length ? a.shots[0] : '') || a.backdrop || a.icon;
    var g = mvGenre(a);
    return '<div class="mvcard" data-open="' + a.id + '"><div class="p">' +
      (img ? '<img src="' + fixPath(img) + '" alt="" draggable="false">'
           : '<div class="ph" style="background:' + color(a) + '">' + ((a.iconText || a.name || '?').slice(0, 2)) + '</div>') +
      '</div><b>' + a.name + '</b>' + (g ? '<span class="mvgl">' + g + '</span>' : '') + '</div>';
  }
  function renderMoviesHome(){
    var stage = document.getElementById('stage');
    var all = listFor('movies');
    var list = state.genre ? all.filter(function(a){ return mvGenre(a) === state.genre; }) : all;
    if(!all.length){
      stage.innerHTML =
        '<div class="empty mvempty">影视区还没上片</div>' +
        '<div class="empty mvempty sub">新片会在群里通知，先看游戏和 App 吧</div>';
      return;
    }
    if(!list.length){
      stage.innerHTML = '<div class="empty mvempty">这个分类还没片</div>';
      return;
    }
    var pinned = list.filter(function(a){ return a.pinned; });
    var hero = pinned.length ? pinned.slice(0, 8) : list.slice().sort(function(x, y){
      return String(latest(y)).localeCompare(String(latest(x)));
    }).slice(0, 1);

    stage.innerHTML =
      '<div class="mvhero"><div class="mvtrack" id="mvtrack">' + hero.map(mvSlide).join('') + '</div>' +
        (hero.length > 1 ? '<div class="mvdots" id="mvdots">' +
          hero.map(function(_, i){ return '<i' + (i ? '' : ' class="on"') + '></i>'; }).join('') + '</div>' : '') +
      '</div>' +
      '<div class="sect"><h3>影视库</h3>' +
        '<button class="more" data-act="all">查看全部</button></div>' +
      '<div class="mvgrid">' + list.map(mvPoster).join('') + '</div>';

    (function(){
      var tr = document.getElementById('mvtrack'), dt = document.getElementById('mvdots');
      if(!tr) return;
      var busy = false;
      tr.addEventListener('scroll', function(){
        if(busy || !dt) return; busy = true;
        requestAnimationFrame(function(){
          busy = false;
          var w = tr.clientWidth || 1;
          var idx = Math.round(tr.scrollLeft / w);
          for(var i = 0; i < dt.children.length; i++){
            dt.children[i].className = (i === idx ? 'on' : '');
          }
        });
      }, { passive: true });

    })();
  }

  /* ---------- 三个页面 ---------- */
  function renderHome(){
    if(state.tab === 'today' && !listFor('today').length){
      document.getElementById('stage').innerHTML =
        '<div class="empty today-empty">今日暂无更新</div>';
      var tbE = document.querySelector('.tabbar'); if(tbE) tbE.classList.add('ready');
      return;
    }
    if(state.tab === 'movies'){ renderMoviesHome(); return; }
    var stage = document.getElementById('stage');
    var list = listFor(state.tab);

    if(state.tab === 'today'){
      stage.innerHTML = list.length
        ? list.map(todayCard).join('')
        : '<div class="empty">今天还没有更新</div>';
      return;
    }
    if(state.tab === 'search'){
      if(!String(state.q || '').trim() && !state.catf){
        var words;
        try { words = exploreWords(6); } catch(e){ words = []; }
        if(!words || !words.length) words = ['游戏', 'App', '插件'];
        var rec = ALL.slice().sort(function(x, y){ return String(latest(y)).localeCompare(String(latest(x))); }).slice(0, 6);
        stage.innerHTML =
          '<div class="searchwrap"><div class="searchbar"><svg viewBox="0 0 24 24"><circle cx="10.8" cy="10.8" r="6.6"/><path d="m15.8 15.8 4.6 4.6"/></svg>' +
          '<input id="q" placeholder="游戏、App、关键词" value="">' +
          '<button class="sclear" type="button" data-clear hidden><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button>' +
          '</div><button class="scancel" type="button" data-cancel>取消</button></div>' +
          '<div class="sect"><h3>探索更多</h3></div>' +
          '<div class="explore">' + words.map(function(w, i){
            return '<button class="exrow' + (i % 2 ? ' r' : '') + '" data-word="' + w.replace(/"/g, '') + '">' +
              '<svg viewBox="0 0 24 24"><circle cx="10.8" cy="10.8" r="6.6"/><path d="m15.8 15.8 4.6 4.6"/></svg>' +
              '<span>' + w + '</span></button>';
          }).join('') + '</div>' +
          '<div class="sect"><h3>为你推荐</h3></div>' +
          '<div class="list">' + rec.map(row).join('') + '</div>';
        var inp0 = document.getElementById('q');
        (function(){
          var c0 = document.querySelector('.scancel');
          if(c0 && inp0){
            c0.onmousedown = function(ev){ ev.preventDefault(); };
            c0.onclick = function(ev){
              ev.preventDefault(); ev.stopPropagation();
              inp0.blur();
              state.q = '';
              render();
            };
          }
          var x0 = document.querySelector('.sclear');
          if(x0 && inp0){
            x0.onmousedown = function(ev){ ev.preventDefault(); };
            x0.onclick = function(ev){
              ev.preventDefault(); ev.stopPropagation();
              inp0.value = ''; state.q = ''; x0.hidden = true; inp0.focus();
            };
          }
        })();
        var wrap0 = inp0 ? inp0.closest('.searchwrap') : null;
        if(inp0){
          inp0.addEventListener('focus', function(){ if(wrap0) wrap0.classList.add('focus'); });
          inp0.addEventListener('blur', function(){ if(wrap0) wrap0.classList.remove('focus'); });
        }
        inp0.addEventListener('input', function(){
          state.q = this.value;
          var clr = document.querySelector('.sclear'); if(clr) clr.hidden = !this.value;
          if(this.value.trim()) qAdd(this.value.trim());
          render();
          var el = document.getElementById('q');
          if(el){ el.focus(); el.setSelectionRange(el.value.length, el.value.length); }
        });
        return;
      }
      if(state.catf){
        var cf = state.catf;
        var cl = ALL.filter(function(x){
          return cf === '应用' ? catOf(x) !== '游戏' : catOf(x) === cf;
        });
        stage.innerHTML =
          '<div class="searchwrap"><div class="searchbar"><svg viewBox="0 0 24 24"><circle cx="10.8" cy="10.8" r="6.6"/><path d="m15.8 15.8 4.6 4.6"/></svg>' +
            '<input id="q" placeholder="' + cf + '" value="">' +
          '</div></div>' +
          '<p class="sectsub">' + cl.length + ' 个' + cf + '</p>' +
          '<div class="list">' + cl.map(row).join('') + '</div>' +
          '<div class="sect"><button class="more" data-clearcat="1" style="color:var(--blue);background:none;border:0;font-size:15px">显示全部</button></div>';
        var qc = document.getElementById('q');
        if(qc) qc.addEventListener('input', function(){
          state.catf = ''; state.q = this.value; render();
        });
        return;
      }
      stage.innerHTML =
        '<div class="searchwrap"><div class="searchbar"><svg viewBox="0 0 24 24"><circle cx="10.8" cy="10.8" r="6.6"/><path d="m15.8 15.8 4.6 4.6"/></svg>' +
        '<input id="q" placeholder="游戏、App、关键词" value="' + state.q.replace(/"/g, '') + '">' +
        '<button class="sclear" type="button" data-clear><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button>' +
        '</div><button class="scancel" type="button" data-cancel>取消</button></div>' +
        '<p class="sectsub" id="srcount">' + (list.length ? list.length + ' 个应用' : '没有匹配的应用') + '</p>' +
        '<div class="list" id="srlist">' + list.map(row).join('') + '</div>' + (list.length ? '' : '<div class="empty" id="srempty">换个词试试</div>');
      var inp = document.getElementById('q');
      var wrap1 = inp ? inp.closest('.searchwrap') : null;
      var cancelBtn = document.querySelector('.scancel');
      if(cancelBtn && inp){
        var exitInput = function(ev){
          if(ev){ ev.stopPropagation(); }
          try{ inp.blur(); }catch(e){}
          state.q = ''; state.catf = '';      // 退出搜索
          render();                        // 回到探索页
          // iOS 有时会在重绘后再把焦点塞回输入框，这里多次兜底清除
          [0, 60, 160, 320].forEach(function(t){
            setTimeout(function(){
              var w = document.querySelector('.searchwrap'); if(w) w.classList.remove('focus');
              var q = document.getElementById('q');
              if(q && document.activeElement === q) q.blur();
            }, t);
          });
        };
        cancelBtn.addEventListener('pointerdown', exitInput, true);
        cancelBtn.addEventListener('click', exitInput, true);
      }
      var clrBtn = document.querySelector('.sclear');
      if(clrBtn && inp){
        clrBtn.onmousedown = function(ev){ ev.preventDefault(); };
        clrBtn.onclick = function(ev){
          ev.preventDefault(); ev.stopPropagation();
          inp.value = ''; state.q = '';
          var c2 = document.querySelector('.sclear'); if(c2) c2.hidden = true;
          render();
          var q9 = document.getElementById('q'); if(q9) q9.focus();
        };
      }
      if(inp){
        inp.addEventListener('focus', function(){ if(wrap1) wrap1.classList.add('focus'); });
        inp.addEventListener('blur', function(){ if(wrap1) wrap1.classList.remove('focus'); });
      }
      inp.addEventListener('input', function(){
        state.q = this.value;
        var v = this.value.trim().toLowerCase();
        var r = v ? ALL.filter(function(x){
          return (x.name + ' ' + (x.description || '') + ' ' + (x.version || '') + ' ' + catOf(x) + ' ' + (x.note || '')).toLowerCase().indexOf(v) > -1;
        }) : ALL;
        var box = document.getElementById('srlist');
        var cnt = document.getElementById('srcount');
        if(cnt) cnt.textContent = r.length ? r.length + ' 个应用' : '没有匹配的应用';
        if(box) box.innerHTML = r.map(row).join('');
      });
      return;
    }

    /* ---------- 游戏 / App 首页：顶部置顶精选 + 最近 10 款 ---------- */
    var pinned = list.filter(function(a){ return a.pinned; });
    var feats = pinned.length ? pinned : list.slice(0, 1);
    var rest = list.filter(function(a){ return feats.indexOf(a) === -1; }).slice(0, 10);
    var secTitle = state.tab === 'games' ? (list.length + ' 款近期佳作')
      : (state.tab === 'movies' ? (list.length + ' 部影视') : (list.length + ' 款大家都在用'));
    stage.innerHTML =
      '<div class="hscroll">' + feats.map(featBlock).join('') + '</div>' +
      '<div class="sect"><h3>' + secTitle + '</h3>' +
        '<button class="more" data-act="all">查看全部</button></div>' +
      '<p class="sectsub">向下滑动 查看更多</p>' +
      '<div class="list">' + rest.map(row).join('') + '</div>';
    setTimeout(function(){
      fitCards();
      // 直接绑定「查看全部」，不依赖事件委托
      var moreBtn = document.querySelector('.sect .more[data-act="all"]');
      if(moreBtn && !moreBtn._bound){
        moreBtn._bound = true;
        moreBtn.addEventListener('click', function(ev){
          ev.preventDefault(); ev.stopPropagation();
          state.screen = 'list';
          state.q = ''; state.catf = '';
          state.listTitle = tabLabel(state.tab);
          render(); window.scrollTo(0, 0);
        });
      }
    }, 0);
  }

  var PY_PAIRS = [['阿','A'],['八','B'],['擦','C'],['搭','D'],['蛾','E'],['发','F'],['噶','G'],['哈','H'],
    ['击','J'],['喀','K'],['拉','L'],['妈','M'],['拿','N'],['哦','O'],['啪','P'],['期','Q'],['然','R'],['撒','S'],
    ['塌','T'],['挖','W'],['昔','X'],['压','Y'],['匝','Z']];
  var PY_COL = null;
  try { PY_COL = new Intl.Collator('zh-Hans-CN', { sensitivity: 'base' }); } catch(e){}
  function nameMeta(str){
    var t = String(str || '').trim();
    var ch = t ? Array.from(t)[0] : '';
    var out = { letter: '#', ascii: false, rest: t.toLowerCase() };
    if(!ch) return out;
    if(/[0-9]/.test(ch)){ out.letter = '0'; out.ascii = true; return out; }
    if(/[a-zA-Z]/.test(ch)){ out.letter = ch.toUpperCase(); out.ascii = true; return out; }
    if(!PY_COL) return out;
    for(var i = 0; i < PY_PAIRS.length; i++){
      if(PY_COL.compare(ch, PY_PAIRS[i][0]) >= 0) out.letter = PY_PAIRS[i][1]; else break;
    }
    return out;
  }
  function byName(x, y){
    var a = nameMeta(x.name), b = nameMeta(y.name);
    if(a.letter !== b.letter) return a.letter < b.letter ? -1 : 1;
    if(a.ascii !== b.ascii) return a.ascii ? 1 : -1;
    return a.rest.localeCompare(b.rest, 'zh-Hans-CN', { numeric: true, sensitivity: 'base' });
  }
  function sortItems(items){
    var arr = items.slice();
    if(state.sort === 'name'){
      arr.sort(byName);
    } else if(state.sort === 'date'){
      arr.sort(function(a, b){
        return String(latest(b)).localeCompare(String(latest(a)));
      });
    } else {
      // 收录顺序：按收录时间（addedAt 优先，其次 date），新的在前
      arr.sort(function(a, b){
        var ka = String(a.addedAt || a.date || '');
        var kb = String(b.addedAt || b.date || '');
        return kb.localeCompare(ka);
      });
    }
    return arr;
  }

  function renderHelp(){
    var stage = document.getElementById('stage');
    stage.innerHTML =
      '<div class="helpwrap">' +
        '<div class="helpgroup">' +
          '<div class="helprow"><b>①</b><div>点应用卡片查看详情，点「获取」打开网盘链接。</div></div>' +
          '<div class="helprow"><b>②</b><div>「复制链接」或「复制+提取码」，到夸克 App 里打开即可转存。</div></div>' +
          '<div class="helprow"><b>③</b><div>转存后就能在自己的网盘里下载；链路有有效期，过期等群里补。</div></div>' +
        '</div>' +
        '<div class="helptag">已获取与更新</div>' +
        '<div class="helpgroup">' +
          '<div class="helprow"><b>·</b><div>点过「获取」的应用会记在本机，按钮变成「已获取」。</div></div>' +
          '<div class="helprow"><b>·</b><div>该应用发布新版本后，按钮显示「更新」，账户页也会列出可用更新。</div></div>' +
          '<div class="helprow"><b>·</b><div>记录只存在你自己的浏览器里，换设备或清缓存会清空。</div></div>' +
        '</div>' +
        '<div class="helptag">免责声明</div>' +
        '<div class="helpgroup">' +
          '<div class="helprow"><b>1</b><div>本站所有资源均收集于互联网，仅供学习和研究使用，版权归原作者或原公司所有。</div></div>' +
          '<div class="helprow"><b>2</b><div>用户下载后请于 24 小时内删除，如果觉得资源满意，请务必购买正版支持开发者。</div></div>' +
          '<div class="helprow"><b>3</b><div>本站不承担任何因使用本站资源而产生的法律责任。如有侵权，请联系管理员，我们将第一时间核实并删除。</div></div>' +
          '<div class="helprow"><b>4</b><div>访问本站即视为您同意并接受本免责声明的所有条款。</div></div>' +
        '</div>' +
      '</div>';
  }

  function renderListScreen(){
    var stage = document.getElementById('stage');
    var base = listFor(state.tab);
    var items = sortItems(state.tab === 'movies' && state.genre
      ? base.filter(function(a){ return mvGenre(a) === state.genre; })
      : base);
    stage.innerHTML =
      (state.tab === 'movies' ? mvChips(base) : '') +
      '<div class="segwrap"><div class="seg">' +
        [['default','收录顺序'],['name','名称 A–Z'],['date','最近更新']].map(function(o){
          return '<button class="segbtn' + (state.sort === o[0] ? ' on' : '') + '" data-sort="' + o[0] + '">' + o[1] + '</button>';
        }).join('') +
      '</div></div>' +
      (state.tab === 'movies'
        ? '<div class="mvgrid mvwall">' + items.map(mvPoster).join('') + '</div>'
        : '<div class="list">' + items.map(row).join('') + '</div>');
  }

  function renderDetail(){
    var stage = document.getElementById('stage');
    var a = state.detail;
    if(!a){ stage.innerHTML = ''; return; }
    var plat = a.platform || '—';
    var cat = catOf(a);
    stage.innerHTML =
      '<div class="dtop">' +
        '<div class="iconbox">' + (a.icon ? '<img src="' + fp(a.icon) + '" alt="">' : (a.iconText || a.name).slice(0,2)) + '</div>' +
        '<div style="flex:1;min-width:0">' +
          '<h2>' + a.name + '</h2>' +
          '<p class="dline">' + (a.note || '') + '</p>' +
          '<div class="drow"><button class="dbtn" data-dl="' + dlState(a) + '">' + dlLabel(a) + '</button>' +
            '<span class="dshare" data-act="copypwd"><svg viewBox="0 0 24 24"><path d="M12 3.5v10"/><path d="m8.5 7 3.5-3.5L15.5 7"/><path d="M6 11.5V19a1.5 1.5 0 0 0 1.5 1.5h9A1.5 1.5 0 0 0 18 19v-7.5"/></svg></span>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<div class="dstats">' +
        '<div><em>版本</em><b>' + (a.version ? 'v' + a.version : '—') + '</b><small>当前版本</small></div>' +
        '<div><em>平台</em><b>' + String(plat).split('/').map(function(x){return x.trim();}).join('<br>') + '</b><small>系统</small></div>' +
        '<div><em>分类</em><b>' + (mvGenre(a) || cat) + '</b><small>类别</small></div>' +
        '<div><em>大小</em><b>' + sizeNum(a.size) + '</b><small>' + sizeUnit(a.size) + '</small></div>' +
      '</div>' +
      (a.shots && a.shots.length
        ? '<div class="shots' + (a.shots.length === 1 ? ' single' : '') + '">' + a.shots.map(function(sh){
            return '<div class="shotitem">' +
              '<div class="shotbg" style="background-image:url(' + fixPath(sh) + ')"></div>' +
              '<img src="' + fixPath(sh) + '" alt="" draggable="false" onerror="window.__shotFail&&window.__shotFail(this)">' +
            '</div>';
          }).join('') + '</div>'
        : '<div class="dshot">' + bgLayer(a) +
        (a.icon
          ? '<img src="' + fixPath(a.icon) + '" alt="">'
          : '<span class="tile">' + (a.iconText || a.name || '?').slice(0,2) + '</span>') +
      '</div>') +
      (String(a.description || '').trim() ? '<div class="ddesc">' + a.description + '</div>' : '') +

      (a.whatsNew ? '<div class="dnew">' +
        '<div class="nt"><h3>新功能</h3></div>' +
        '<div class="ver"><span>版本 ' + (a.version || '—') + '</span>' +
        '<em>' + ago(a.updatedAt || a.addedAt || a.date) + '</em></div>' +
        '<p>' + String(a.whatsNew).replace(/\n/g, '<br>') + '</p></div>' : '') +
      '<div class="ddev">' +
        '<div class="v"><span class="blue">' + (a.updatedAt ? '更新时间' : '收录时间') + '</span>' +
        '<b>' + fmtDay(a.updatedAt || a.addedAt || a.date) + '</b></div>' +
      '</div>';;
  }

  // 让横滑卡片左右露出完全一致
  function fitCards(){
    return;   // 宽度改由 CSS 控制（桌面/手机各自的百分比），这里不再算像素

    /* eslint-disable */
    // 1) 详情页多图：左对齐 + 右侧露出 12px
    document.querySelectorAll('.shots').forEach(function(sh){
      var n = sh.children.length;
      if(!n) return;
      if(innerWidth >= 900){
        for(var w0 = 0; w0 < n; w0++) sh.children[w0].style.flex = '';
        sh.style.scrollSnapType = '';
        return;
      }
      // 与游戏页精选卡完全一致：左内边距 18、间距 6、右露 12
      // clientWidth 已含左右各 18 内边距 → 可见宽 = clientWidth - 36
      // 多张：可见宽 = 18(左) + W + 6(间距) + 12(右露) → W = clientWidth - 72
      var W2 = sh.clientWidth - 36;   // 左 18 + W + 6 + 右露 12 = clientWidth
      for(var q = 0; q < n; q++) sh.children[q].style.flex = '0 0 ' + W2 + 'px';
      sh.style.scrollSnapType = (n === 1) ? 'none' : '';
      if(!sh.dataset.init){ sh.dataset.init = '1'; sh.scrollLeft = 0; }
    });

    // 2) 首页精选卡
    var hs = document.querySelector('.hscroll');
    if(!hs) return;
    if(innerWidth >= 900){
      for(var k = 0; k < hs.children.length; k++) hs.children[k].style.flex = '';
      return;
    }
    var GAP = 6, PEEK = 12, SIDE = 36;
    var W = (hs.children.length === 1)
      ? hs.clientWidth - SIDE
      : hs.clientWidth - SIDE - GAP - PEEK;
    hs.style.scrollSnapType = (hs.children.length === 1) ? 'none' : '';
    for(var i = 0; i < hs.children.length; i++){
      hs.children[i].style.flex = '0 0 ' + W + 'px';
      hs.children[i].style.borderRadius = '20px';
    }
  }

  window.addEventListener('resize', function(){
    clearTimeout(fitCards._t);
    fitCards._t = setTimeout(fitCards, 120);
  });
  if(window.visualViewport){
    window.visualViewport.addEventListener('resize', function(){
      clearTimeout(fitCards._t);
      fitCards._t = setTimeout(fitCards, 120);
    });
  }

  function render(){
    document.documentElement.dataset.page = (state.tab === 'movies' && state.screen === 'home') ? 'movies' : '';
    renderHead();
    // 公告（noticeOnlyToday）只在 Today 展示
    var nb = document.getElementById('notice');
    if(nb){ nb.style.display = (state.tab === 'today' && state.screen === 'home') ? '' : 'none'; }
    if(state.screen === 'home') renderHome();
    else if(state.screen === 'list') renderListScreen();
    else if(state.screen === 'help'){
      renderHelp();
      if(!state._helpShown){
        state._helpShown = true;
        var stg = document.getElementById('stage');
        if(stg){ stg.classList.remove('page-in'); void stg.offsetWidth; stg.classList.add('page-in'); }
      }
    }
    else { renderDetail(); setTimeout(fitCards, 0); }
    document.getElementById('tabbar').style.display = (state.screen === 'help') ? 'none' : '';
    var tb = document.querySelector('.tabbar');
    if(tb) tb.classList.add('ready');
    var hd = document.querySelector('.headdiv');
    if(hd) hd.style.display = (state.screen === 'home') ? '' : 'none';
    if(state.screen === 'home' && (state.tab === 'games' || state.tab === 'apps' || state.tab === 'movies')) setTimeout(fitCards, 0);
    try{ if(window.paintBadge) window.paintBadge(); }catch(e){}
    try{ if(window.clearLockIfIdle) window.clearLockIfIdle(); }catch(e){}
  }

  /* ---------- 事件 ---------- */
  document.addEventListener('click', function(e){
    var t = e.target.closest('[data-tab]');
    if(t){
      state.tab = t.getAttribute('data-tab');
      state.screen = 'home'; state.q = '';
      document.querySelectorAll('.tab').forEach(function(x){ x.classList.remove('on'); });
      t.classList.add('on');
      render(); window.scrollTo(0,0); return;
    }
    if(e.target.id === 'sheet'){ e.target.classList.remove('open'); return; }

    var av = e.target.closest('#avabtn, #avabtn2');
    if(av){ var m = document.getElementById('menu'); if(m) m.classList.toggle('open'); e.stopPropagation(); return; }
    if(!e.target.closest('#menu')){ var mm = document.getElementById('menu'); if(mm) mm.classList.remove('open'); }

    var gb = e.target.closest('[data-genre]');
    if(gb){
      state.genre = gb.getAttribute('data-genre') || '';
      render(); return;
    }

    var act = e.target.closest('[data-act]');
    if(act){
      var a2 = act.getAttribute('data-act');
      if(a2 === 'theme'){
        var dark = document.documentElement.dataset.theme === 'dark';
        document.documentElement.dataset.theme = dark ? '' : 'dark';
        try{ sessionStorage.setItem('appindex.theme', dark ? 'light' : 'dark'); }catch(err){}
        window.__appPost && window.__appPost('theme', dark ? 'light' : 'dark');
        var sw = act.querySelector('.sw'); if(sw) sw.classList.toggle('on', !dark);
        return;
      }
      if(a2 === 'copypwd'){
        var cur2 = state.detail;
        if(!cur2){ toast('没有可复制的链接'); return; }
        copyText(fullLink(cur2) + (cur2.pwd ? ' 提取码 ' + cur2.pwd : ''), '链接和提取码已复制');
        return;
      }
      if(a2 === 'share'){ if(navigator.share){ navigator.share({ title: document.title, url: location.href }).catch(function(){}); } else { location.href = 'mailto:?body=' + encodeURIComponent(location.href); } return; }
      if(a2 === 'help'){ return; }
      if(a2 === 'closesheet'){ var sh2 = document.getElementById('sheet'); if(sh2) sh2.classList.remove('open'); return; }
      if(a2 === 'all'){
        state.screen = 'list';
        state.q = ''; state.catf = '';
        state.listTitle = tabLabel(state.tab);
        render(); window.scrollTo(0, 0);
        return;
      }
      if(a2 === 'back'){
        var wasHelp = state.screen === 'help';
        if(wasHelp){
          state._helpShown = false;
          var stg0 = document.getElementById('stage');
          // 复制当前页作为幽灵层，向右滑出
          if(stg0){
            var r0 = stg0.getBoundingClientRect();
            var ghost = stg0.cloneNode(true);
            ghost.className = 'stage-ghost page-out';
            ghost.style.left = r0.left + 'px';
            ghost.style.top = r0.top + 'px';
            ghost.style.width = r0.width + 'px';
            ghost.style.minHeight = r0.height + 'px';
            document.body.appendChild(ghost);
            setTimeout(function(){ ghost.remove(); }, 300);
          }
          // 底下立刻变成账户页
          state.screen = 'home';
          render(); window.scrollTo(0, 0);
          if(window.openAccountSheet) window.openAccountSheet();
          return;
        }
        state.screen = (state._prevScreen === 'list') ? 'list' : 'home';
        render(); window.scrollTo(0, 0);
        return;
        state.screen = 'home';
        render(); window.scrollTo(0, 0);
        return;
      }
    }

    if(e.target.closest('[data-clear]')){
      state.q = ''; render();
      var q1 = document.getElementById('q'); if(q1) q1.focus();
      return;
    }
    if(e.target.closest('[data-cancel]')){
      state.q = '';
      var wc = document.querySelector('.searchwrap'); if(wc) wc.classList.remove('focus');
      render();
      var q2 = document.getElementById('q'); if(q2) q2.blur();
      return;
    }

    if(e.target.closest('[data-clearcat]')){ state.catf = ''; render(); return; }

    var wd = e.target.closest('[data-word]');
    if(wd){
      var word = wd.getAttribute('data-word');
      qAdd(word);
      var CAT_WORDS = ['游戏', '应用', '插件', '其他'];
      if(CAT_WORDS.indexOf(word) > -1){
        state.catf = word; state.q = '';
        render(); window.scrollTo(0, 0);
        return;
      }
      var hit = ALL.filter(function(x){ return x.name === word; })[0];
      if(hit){
        state.detail = hit; state.screen = 'detail';
        state.listTitle = '搜索';
        render(); jumpTop();
        return;
      }
      state.q = word; render(); return;
    }

    var s = e.target.closest('[data-sort]');
    if(s){ state.sort = s.getAttribute('data-sort'); render(); return; }

    var b = e.target.closest('[data-act="back"]');
    if(b){
      state.screen = 'home'; state.detail = null;
      render(); restoreScroll(state.homeScroll); return;
    }

    var all = e.target.closest('[data-act="all"]');
    if(all){
      state.listTitle = state.tab === 'games' ? (listFor('games').length + ' 款近期佳作') : (state.tab === 'movies' ? (listFor('movies').length + ' 部影视') : (listFor(state.tab).length + ' 款大家都在用'));
      state.screen = 'list'; render(); window.scrollTo(0,0); return;
    }

    // 「获取 / 下载」按钮：直接打开网盘链接
    var gbtn = e.target.closest('.get,.btn,.dbtn,.mvplay');
    if(gbtn){
      e.stopPropagation();
      var host = gbtn.closest('[data-open]');
      var target = null;
      if(host){ target = ALL.filter(function(x){ return x.id === host.getAttribute('data-open'); })[0]; }
      if(!target && state.screen === 'detail') target = state.detail;
      if(target && target.url){
        window.open(fullLink(target), '_blank');
        dlSet(target.id, target.version);
        var lb = dlLabel(target);
        gbtn.textContent = lb;
        gbtn.setAttribute('data-dl', dlState(target)); gbtn.textContent = dlLabel(target);
        try{ if(window.paintBadge) window.paintBadge(); }catch(e){}
      }
      else toast('这条还没有链接');
      return;
    }

    var db = e.target.closest('.dact');
    if(db){
      var kind = db.getAttribute('data-act');
      var cur = state.detail;
      if(!cur) return;
      if(kind === 'open'){ if(cur.url) window.open(fullLink(cur), '_blank'); else toast('这条没有链接'); return; }
      if(kind === 'copy'){ copyText(fullLink(cur), '链接已复制'); return; }
      if(kind === 'copypwd'){ copyText(fullLink(cur) + (cur.pwd ? ' 提取码 ' + cur.pwd : ''), '链接和提取码已复制'); return; }
    }

    var card = e.target.closest('[data-open]');
    var hsw = card ? card.closest('.hscroll, .shots, .mvtrack') : null;
    if(hsw && hsw._dragEnd && Date.now() - hsw._dragEnd < 260) return;   // 刚拖过，忽略这次点击
    if(card && !e.target.closest('.btn,.get,.mvplay')){
      var id = card.getAttribute('data-open');
      var app = ALL.filter(function(x){ return x.id === id; })[0];
      if(app){
        if(state.screen === 'home') state.homeScroll = window.pageYOffset || 0;   // 进详情前记下列表滚到哪了
        state._prevScreen = state.screen; state.detail = app; state.screen = 'detail';
        if(!state.listTitle) state.listTitle = state.tab === 'apps' ? '应用' : tabLabel(state.tab);
        render(); jumpTop();
      }
      return;
    }
  });

  /* ================= iOS 边缘右滑返回（详情 / 二级页） =================
     UIScreenEdgePan 的思路：左边缘 26px 起手 → 把当前页做成一张跟着手指走的
     快照层（背景立刻切回上一页），松手按位移/速度决定「关掉」还是「弹回去」。 */
  (function edgeBack(){
    var EDGE = 26;
    var drag = false, live = false, st = null, ghost = null, base = null, settling = false;
    var dx = 0, ww = 1, lastX = 0, lastT = 0, vx = 0;
    var prevScreen = 'detail', prevDetail = null, prevScroll = 0;

    function blocked(){
      if(state.screen === 'home') return true;
      if(document.documentElement.classList.contains('gate-lock')) return true;
      return !!document.querySelector('.spnl.on, .mebox.on, .sbg.on, #gate2');
    }

    var raf = 0;

    function begin(){
      base = document.querySelector('.app');
      if(!base) return false;
      var r0 = base.getBoundingClientRect();
      var cs0 = window.getComputedStyle(base);
      ghost = base.cloneNode(true);
      Array.prototype.forEach.call(ghost.querySelectorAll('[id]'), function(n){ n.removeAttribute('id'); });
      ghost.removeAttribute('id');
      ghost.className = 'app pageghost';
      // 快照层锁死当前位置与内边距：随后 render() 会把 data-page 切回 home，
      // .app 的 padding-top 会从 safe-area 变成 0，不锁就会整页向上跳（图标顶到状态栏）
      ghost.style.top = r0.top + 'px';
      ghost.style.left = r0.left + 'px';
      ghost.style.right = 'auto';
      ghost.style.width = r0.width + 'px';
      ghost.style.margin = '0';
      ghost.style.paddingTop = cs0.paddingTop;
      ghost.style.paddingBottom = cs0.paddingBottom;
      document.documentElement.classList.add('edge-swiping');   // 先上滑动态，快照层不会被空闲态裁掉
      document.body.appendChild(ghost);
      void ghost.offsetWidth;                          // 先建好合成层，第一帧就跟手

      state.screen = 'home'; state.detail = null;      // 底下立刻是上一页
      render();
      restoreScroll(state.homeScroll);                 // 底下这一页也停在上次离开的位置
      ww = window.innerWidth || document.documentElement.clientWidth || 320;
      return true;
    }

    function follow(x){
      dx = Math.max(0, Math.min(ww, x));
      if(!ghost) return;
      // 直接写，不再排队等 rAF：iOS WebView 在页面重排/图片解码时会把 rAF 压后，
      // 快照层就会卡在上一帧，手指继续拖也不动（表现为右滑卡住）
      ghost.style.transform = 'translate3d(' + dx + 'px,0,0)';
    }

    function reduced(){
      try{ return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); }catch(e){ return false; }
    }

    function finish(commit){
        var g = ghost, b = base, from = dx, v0 = vx * 1000;   // px/s：接住松手瞬间的速度
      ghost = null; base = null; live = false; drag = false;
      if(!g) return;
      settling = true;
      var done = false, watchdog = 0;

      function cleanup(){
        if(done) return;
        done = true;
        clearTimeout(watchdog);
        settling = false;
        g.remove();
        document.documentElement.classList.remove('edge-swiping');
        if(b){ b.style.transition = ''; b.style.transform = ''; }
        if(!commit){                                   // 取消：把详情页还原回来
          state.screen = prevScreen; state.detail = prevDetail;
          render();
          restoreScroll(prevScroll);
        }
      }

      if(!commit){
        // 取消：直接收干净，不做回滑/淡出，松手这一段不再掉帧
        cleanup();
        return;
      }

      if(reduced()){                                   // 减弱动态：交叉淡出，不滑动
        var f0 = 0;
        requestAnimationFrame(function fade(ts){
          if(!g.parentNode) return;
          if(!f0) f0 = ts;
          var p = Math.min(1, (ts - f0) / 160);
          g.style.opacity = String(1 - p);
          if(p < 1) requestAnimationFrame(fade); else cleanup();
        });
        return;
      }

      var target = commit ? (ww + 12) : 0;             // 关掉：整屏滑出；取消：归位
      var response = commit ? 0.34 : 0.3;              // 临界阻尼 damping 1.0 / response 0.3–0.4
      var omega = 2 * Math.PI / response;
      var d0 = from - target, t0 = 0;

      function step(ts){                               // 解析弹簧：起始值 + 初速度，途中可被打断
        if(!g.parentNode) return;
        if(!t0) t0 = ts;
        var t = (ts - t0) / 1000;
        var e = Math.exp(-omega * t);
        var x = target + (d0 + (v0 + omega * d0) * t) * e;
        if(!commit && x < 0) x = 0;
        dx = x;
        g.style.transform = 'translate3d(' + x + 'px,0,0)';   // 只写 transform，合成层内完成
        if(Math.abs(x - target) < 1 || t > 0.55){ cleanup(); return; }
        requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
      // rAF 被系统压死时的兜底：超过 520ms 无论动画跑到哪，都收尾并清掉快照层，
      // 不然快照会永远停在半路，页面就像被卡住
      watchdog = setTimeout(function(){
        if(!g.parentNode){ cleanup(); return; }
        g.style.transform = 'translate3d(' + target + 'px,0,0)';
        cleanup();
      }, 520);
      // 二级兜底：动画/回调被系统吞掉时，700ms 后仍要把快照层清干净
      setTimeout(function(){
        if(live) return;
        document.querySelectorAll('.pageghost').forEach(function(n){ n.remove(); });
        if(!settling) document.documentElement.classList.remove('edge-swiping');
      }, 700);
    }

    function abort(){                                  // 手势被系统/切后台打断时兜底清场
        drag = false; live = false; settling = false;
      document.documentElement.classList.remove('edge-swiping');
      if(ghost){ ghost.remove(); ghost = null; }
      if(base){ base.style.transition = ''; base.style.transform = ''; base = null; }
    }
    window.addEventListener('blur', abort);
    document.addEventListener('visibilitychange', function(){ if(document.hidden) abort(); });

    document.addEventListener('touchstart', function(e){
      if(drag || ghost || settling || blocked()) return;
      var t = e.touches[0];
      if(!t || t.clientX > EDGE) return;
      drag = true; live = false;
      prevScreen = state.screen; prevDetail = state.detail;
      prevScroll = window.pageYOffset || 0;
      st = { x: t.clientX, y: t.clientY };
      dx = 0; vx = 0; lastX = t.clientX; lastT = Date.now();
    }, { passive: true });

    document.addEventListener('touchmove', function(e){
      if(!drag) return;
      var t = e.touches[0];
      if(!t) return;
      var ddx = t.clientX - st.x, ddy = t.clientY - st.y;
      if(!live){
        if(Math.abs(ddx) < 10 && Math.abs(ddy) < 10) return;
        if(ddy > Math.abs(ddx) * .8 || ddx <= 0){ drag = false; return; }   // 竖滑/左滑，不接管
        if(!begin()){ drag = false; return; }
        live = true;
      }
      if(e.cancelable) e.preventDefault();
      var now = Date.now();
      if(now - lastT > 10){ vx = (t.clientX - lastX) / (now - lastT); lastX = t.clientX; lastT = now; }
      follow(t.clientX - st.x);
    }, { passive: false });

    document.addEventListener('touchend', function(e){
      if(!drag) return;
      drag = false;
      if(!live) return;
      if(dx < 8){ finish(false); return; }
      if(Date.now() - lastT > 90) vx = 0;              // 松手前停住了，不算甩动
      if(vx > 1) vx = 1; if(vx < -1) vx = -1;          // 单帧抖动别把它算成飞出去
      // 动量投影：按松手速度推算还会滑多远，再由投影点决定关掉/弹回（Apple: v/1000·d/(1-d), d≈0.998）
      var projected = dx + vx * 499;
      finish(projected > ww * 0.5);
    }, { passive: true });

    document.addEventListener('touchcancel', function(){
      if(!drag) return;
      drag = false;
      if(live) finish(false);
    }, { passive: true });
  })();

  /* 顶部下拉 / 底部上滑都不要把整个 WebView 拖出原生底色（会露黑块，甚至触发重载） */
  (function overscrollGuard(){
    var sx = 0, sy = 0;
    document.addEventListener('touchstart', function(e){
      if(e.touches.length !== 1) return;
      sx = e.touches[0].clientX; sy = e.touches[0].clientY;
    }, { passive: true });
    window.addEventListener('touchmove', function(e){
      if(e.touches.length !== 1) return;
      var t = e.touches[0];
      var dy = t.clientY - sy, dx = Math.abs(t.clientX - sx);
      if(Math.abs(dy) < 12 || dx > Math.abs(dy) * .7) return;   // 横滑交给边缘返回逻辑
      var top = window.pageYOffset || document.documentElement.scrollTop || 0;
      var sh = Math.max(document.documentElement.scrollHeight, document.body ? document.body.scrollHeight : 0);
      var atTop = top <= 0;
      var atBottom = top + (window.innerHeight || document.documentElement.clientHeight || 0) >= sh - 1;
      if(!((dy > 0 && atTop) || (dy < 0 && atBottom))) return;   // 只接管两端，正常滚动不拦
      var el = e.target;
      if(el && el.closest && el.closest('.sheet,.spnl,.mebox,.sbody,.hscroll,.shots,.mvtrack,.mvrow,.menu,.tabbar,[data-scroll]')) return;
      if(e.cancelable){ e.preventDefault(); e.stopPropagation(); } // 两端不再走原生 bounce / 刷新
    }, { passive: false, capture: true });
  })();

  /* 电脑端偶发 html.locked 残留会把整页锁成一屏；没有面板/密码门时自动解开 */
  (function releaseStaleLock(){
    function release(){
      if(document.getElementById('gate2')) return;
      if(document.querySelector('.sbg.on,.spnl.on,.mebox.on,.sheet.on')) return;
      document.documentElement.classList.remove('locked');
    }
    setTimeout(release, 0);
    window.addEventListener('pageshow', function(){ setTimeout(release, 0); });
    window.addEventListener('resize', release);
    document.addEventListener('visibilitychange', function(){ if(!document.hidden) release(); });
  })();

  /* 给原生壳（iOS / Android）用：系统返回键 / 返回手势先问网页要不要自己消化 */
  window.__appBack = function(){
    try{
      if(state.screen !== 'home'){
        state.screen = 'home'; state.detail = null;
        render(); restoreScroll(state.homeScroll);
        return true;
      }
    }catch(e){}
    return false;
  };

  render();
})();

  /* ================= 公共：toast / 复制 / 公告 / 密码门 ================= */
  function toast(msg){
    var t = document.getElementById('toast');
    if(!t) return;
    t.textContent = msg;
    t.classList.add('on');
    clearTimeout(toast._t);
    toast._t = setTimeout(function(){ t.classList.remove('on'); }, 2000);
  }

  window.toast = toast;

  function copyText(text, okMsg){
    var done = function(){ toast(okMsg || '已复制'); };
    if(navigator.clipboard && navigator.clipboard.writeText){
      navigator.clipboard.writeText(text).then(done, function(){ fallback(); });
    } else fallback();
    function fallback(){
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.style.cssText = 'position:fixed;top:-999px;left:-999px';
      document.body.appendChild(ta);
      ta.select();
      try{ document.execCommand('copy'); done(); }catch(e){ toast('复制失败，请长按选择'); }
      ta.remove();
    }
  }

  function fullLink(a){
    var u = a.url || '';
    if(a.pwd && u.indexOf('pwd=') === -1) u += (u.indexOf('?') > -1 ? '&' : '?') + 'pwd=' + encodeURIComponent(a.pwd);
    return u;
  }

  function sha256hex(str){
    var K = [1116352408,1899447441,3049323471,3921009573,961987163,1508970993,2453635748,2870763221,3624381080,310598401,607225278,1426881987,1925078388,2162078206,2614888103,3248222580,3835390401,4022224774,264347078,604807628,770255983,1249150122,1555081692,1996064986,2554220882,2821834349,2952996808,3210313671,3336571891,3584528711,113926993,338241895,666307205,773529912,1294757372,1396182291,1695183700,1986661051,2177026350,2456956037,2730485921,2820302411,3259730800,3345764771,3516065817,3600352804,4094571909,275423344,430227734,506948616,659060556,883997877,958139571,1322822218,1537002063,1747873779,1955562222,2024104815,2227730452,2361852424,2428436474,2756734187,3204031479,3329325298];
    function rotr(x,n){ return (x>>>n)|(x<<(32-n)); }
    var H = [1779033703,3144134277,1013904242,2773480762,1359893119,2600822924,528734635,1541459225];
    var bytes = new TextEncoder().encode(str);
    var l = bytes.length;
    var withOne = new Uint8Array((((l + 9) >> 6) + 1) << 6);
    withOne.set(bytes); withOne[l] = 0x80;
    var dv = new DataView(withOne.buffer);
    dv.setUint32(withOne.length - 4, (l * 8) >>> 0);
    dv.setUint32(withOne.length - 8, Math.floor(l / 536870912));
    var w = new Uint32Array(64);
    for(var i = 0; i < withOne.length; i += 64){
      for(var t = 0; t < 16; t++) w[t] = dv.getUint32(i + t * 4);
      for(t = 16; t < 64; t++){
        var s0 = rotr(w[t-15],7) ^ rotr(w[t-15],18) ^ (w[t-15] >>> 3);
        var s1 = rotr(w[t-2],17) ^ rotr(w[t-2],19) ^ (w[t-2] >>> 10);
        w[t] = (w[t-16] + s0 + w[t-7] + s1) >>> 0;
      }
      var a=H[0],b=H[1],c=H[2],d=H[3],e=H[4],f=H[5],g=H[6],h=H[7];
      for(t = 0; t < 64; t++){
        var S1 = rotr(e,6) ^ rotr(e,11) ^ rotr(e,25);
        var ch = (e & f) ^ (~e & g);
        var t1 = (h + S1 + ch + K[t] + w[t]) >>> 0;
        var S0 = rotr(a,2) ^ rotr(a,13) ^ rotr(a,22);
        var mj = (a & b) ^ (a & c) ^ (b & c);
        var t2 = (S0 + mj) >>> 0;
        h=g; g=f; f=e; e=(d+t1)>>>0; d=c; c=b; b=a; a=(t1+t2)>>>0;
      }
      H[0]=(H[0]+a)>>>0; H[1]=(H[1]+b)>>>0; H[2]=(H[2]+c)>>>0; H[3]=(H[3]+d)>>>0;
      H[4]=(H[4]+e)>>>0; H[5]=(H[5]+f)>>>0; H[6]=(H[6]+g)>>>0; H[7]=(H[7]+h)>>>0;
    }
    return H.map(function(x){ return ('00000000' + x.toString(16)).slice(-8); }).join('');
  }

  // 公告
  (function renderNotice(){
    var n = (window.APP_DATA && window.APP_DATA.site && window.APP_DATA.site.notice) || null;
    var box = document.getElementById('notice');
    if(!n || n.on === false || !box) return;
    var hasText = !!(n.text && String(n.text).trim());
    if(!(hasText || n.image || n.file)) return;
    if(n.title) box.querySelector('.notice-head b').textContent = n.title;
    if(n.text) document.getElementById('notice-text').textContent = n.text;
    if(n.updated) document.getElementById('notice-time').textContent = '更新于 ' + String(n.updated).replace('T',' ').slice(0,16);
    box.hidden = false;
    box.classList.add('shown');
  })();

  // （旧密码门已停用）



/* ================= 密码门（自建 DOM，iOS 锁屏风） ================= */
(function gateBoot(){
  var SITE = (window.APP_DATA && window.APP_DATA.site) || {};
  var hashes = SITE.passwordHash;
  if(!hashes){ if(window.__appReady) window.__appReady(); return; }
  var KEY = 'appindex.unlocked';
  try{ if(sessionStorage.getItem(KEY) === hashes){ if(window.__appReady) window.__appReady(); return; } }catch(e){}
  if(document.getElementById('gate2')){ if(window.__appReady) window.__appReady(); return; }   // 只建一次

  var LEN = Number(SITE.pwdLen) > 0 ? Math.min(12, Number(SITE.pwdLen)) : 4;
  var val = '';

  var wrap = document.createElement('div');
  wrap.id = 'gate2';
  wrap.className = 'gate2';
  wrap.innerHTML =
    '<div class="g2-in">' +
      '<div class="g2-title">输入密码</div>' +
      '<div class="g2-dots" id="g2dots"></div>' +
      '<div class="g2-err" id="g2err"></div>' +
      '<div class="g2-pad" id="g2pad"></div>' +
      '<div class="g2-foot"><button type="button" id="g2help">获取密码</button><button type="button" id="g2clear">取消</button></div>' +
    '</div>';
  document.body.appendChild(wrap);

  document.documentElement.classList.add('gate-lock');

  var dots = wrap.querySelector('#g2dots');
  var err = wrap.querySelector('#g2err');
  var clearBtn = wrap.querySelector('#g2clear');
  for(var i = 0; i < LEN; i++) dots.appendChild(document.createElement('i'));

  function paint(){
    var ks = dots.children;
    for(var j = 0; j < ks.length; j++) ks[j].className = j < val.length ? 'on' : '';
    if(clearBtn) clearBtn.textContent = val.length ? '删除' : '取消';
  }
  paint();

  /* 密码界面真正画上去之后，再告诉 App 撤启动图：交接处不会出现空白页 */
  (function(){
    var done = function(){ if(window.__appReady) window.__appReady(); };
    if(window.requestAnimationFrame){
      requestAnimationFrame(function(){ requestAnimationFrame(done); });
    } else {
      setTimeout(done, 60);
    }
    setTimeout(done, 500);   // 兜底，防止个别机型首帧回调被拖住
  })();

  function sha(str){
    // 复用页面里的实现
    try { return sha256hex(str); } catch(e){ return ''; }
  }
  var LOCK_KEY = 'appindex.pwlock';
  var LOCK_STEPS = { 3: 60, 4: 300, 5: 900, 6: 3600 };   // 3次=1分钟 4次=5分钟 5次=15分钟 6次以上=1小时
  function lockGet(){ try { return JSON.parse(localStorage.getItem(LOCK_KEY) || '{}'); } catch(e){ return {}; } }
  function lockSet(o){ try { localStorage.setItem(LOCK_KEY, JSON.stringify(o)); } catch(e){} }
  function lockLeft(){ var o = lockGet(); return Math.max(0, Math.round(((o.until || 0) - Date.now()) / 1000)); }
  var lockTimer = null;
  function startCountdown(){
    clearInterval(lockTimer);
    function tick(){
      var l = lockLeft();
      if(l <= 0){ clearInterval(lockTimer); err.textContent = ''; wrap.classList.remove('locked'); return; }
      var m = Math.floor(l / 60), ss = l % 60;
      var txt = (m && ss) ? (m + ' 分 ' + ss + ' 秒') : (m ? (m + ' 分钟') : (ss + ' 秒'));
      err.textContent = '密码错误次数过多，请 ' + txt + ' 后重试';
    }
    tick();
    lockTimer = setInterval(tick, 1000);
  }
  if(lockLeft() > 0){ wrap.classList.add('locked'); startCountdown(); }

  function check(){
    if(sha(val) === hashes){
      try{ sessionStorage.setItem(KEY, hashes); localStorage.removeItem('appindex.pwlock'); }catch(e){}
      wrap.remove();
      document.documentElement.classList.remove('gate-lock');
      try{ render(); }catch(e){}
    } else {
      var st = lockGet();
      st.fails = (Number(st.fails) || 0) + 1;
      var pen = LOCK_STEPS[st.fails] || (st.fails > 6 ? 3600 : 0);
      st.until = pen ? (Date.now() + pen * 1000) : 0;
      lockSet(st);
      val = '';
      paint();
      if(pen){
        wrap.classList.add('locked');
        startCountdown();
      } else {
        var left = st.fails < 3 ? (3 - st.fails) : 0;
        err.textContent = '密码错误，请重试' + (left ? '（还可尝试 ' + left + ' 次）' : '');
      }
    }
  }

  var keys = [['1',''],['2','ABC'],['3','DEF'],['4','GHI'],['5','JKL'],['6','MNO'],['7','PQRS'],['8','TUV'],['9','WXYZ'],['',''],['0',''],['','']];
  var pad = wrap.querySelector('#g2pad');
  keys.forEach(function(k){
    var num = k[0], lab = k[1];
    if(num === ''){
      var sp = document.createElement('span');   // 空位只占格子，不是按钮，不画任何底
      sp.className = 'ks';
      pad.appendChild(sp);
      return;
    }
    var b = document.createElement('button');
    b.type = 'button';
    if(num === 'del'){ b.className = 'k del'; b.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M20 6H9L3 12l6 6h11a1 1 0 0 0 1-1V7a1 1 0 0 0-1-1Z"/><path d="m12 9.5 5 5M17 9.5l-5 5"/></svg>'; }
    else { b.className = 'k'; b.innerHTML = '<b>' + num + '</b>' + (lab ? '<i>' + lab + '</i>' : ''); }
    b.onclick = function(){
      if(wrap.classList.contains('locked')) return;
      err.textContent = '';
      if(num === 'del') val = val.slice(0, -1);
      else if(num && val.length < LEN) val += num;
      paint();
      if(val.length === LEN) setTimeout(check, 130);
    };
    pad.appendChild(b);
  });

  wrap.querySelector('#g2clear').onclick = function(){
    if(wrap.classList.contains('locked')) return;
    err.textContent = '';
    if(val.length) val = val.slice(0, -1);
    paint();
  };

  wrap.querySelector('#g2help').onclick = function(){
    var st = (window.APP_DATA && window.APP_DATA.site) || {};
    var link = st.qqLink || '';
    var grp  = st.qqGroup || '';
    if(link){ window.open(link, '_blank'); return; }
    if(grp){
      var isMobile = /iPhone|iPad|Android/i.test(navigator.userAgent);
      window.open(isMobile
        ? 'mqqapi://card/show_pslcard?src_type=internal&version=1&uin=' + grp + '&card_type=group&source=qrcode'
        : 'https://qun.qq.com/', '_blank');
      return;
    }
    err.textContent = '还没配置 QQ 群，请在数据里填 site.qqGroup';
  };
})();

/* ===== 底栏：液态镜片拖动 + 点击 ===== */
(function tabbarSwipe(){
  var bar = document.querySelector('.tabbar');
  if(!bar) return;
  var ind = bar.querySelector('.tabind');
  if(!ind){
    ind = document.createElement('span');
    ind.className = 'tabind';
    ind.setAttribute('aria-hidden', 'true');
    bar.insertBefore(ind, bar.firstChild);
  }
  function tabs(){ return Array.prototype.slice.call(bar.querySelectorAll('.tab')); }
  function idx(){ return Math.max(0, tabs().findIndex(function(t){ return t.classList.contains('on'); })); }
  function positions(){ return tabs().map(function(t){ return t.offsetLeft - 4; }); }
  function widths(){ return tabs().map(function(t){ return t.offsetWidth; }); }
  var dragging = false, pressing = false, settling = false, startX = 0, startIdx = 0, startPos = 0, startW = 0;
  var pointerId = null, suppressClick = false, lastX = 0;
  var cachedTabs = null, cachedP = null, cachedW = null, hiIdx = -1;

  function moveTo(i){
    var list = tabs();
    if(!list[i]) return;
    ind.style.width = list[i].offsetWidth + 'px';
    ind.style.transform = 'translate3d(' + (list[i].offsetLeft - 4) + 'px,0,0)';
  }

  // 拖动时只改视觉高亮，不切页面；和 MetalTabbar 一样，松手才提交 selection。
  function highlight(i){
    var list = cachedTabs || tabs();
    for(var k = 0; k < list.length; k++) list[k].classList.toggle('on', k === i);
    hiIdx = i;
  }

  function nearest(x, p, w){
    p = p || positions(); w = w || widths();
    var best = 0, bestDist = Infinity;
    for(var k = 0; k < p.length; k++){
      var d = Math.abs((p[k] + w[k] / 2) - (x + startW / 2));
      if(d < bestDist){ bestDist = d; best = k; }
    }
    return best;
  }

  function layout(){
    if(dragging) return;
    var list = tabs();
    if(!list.length) return;
    moveTo(idx());
  }

  function clearPointer(){
    pointerId = null;
    pressing = false;
    dragging = false;
    bar.classList.remove('pressing', 'dragging');
    ind.style.transition = '';
    cachedTabs = null; cachedP = null; cachedW = null;
  }

  function sync(){
    if(dragging) return;
    settling = false;
    pressing = false;
    bar.classList.remove('pressing', 'dragging');
    ind.style.transition = '';
    layout();
  }

  bar.addEventListener('pointerdown', function(e){
    if(e.pointerType === 'mouse' && e.button !== 0) return;
    if(e.isPrimary === false) return;
    if(pointerId !== null) clearPointer();
    settling = false;
    pointerId = e.pointerId;
    startX = lastX = e.clientX;
    startIdx = idx();
    cachedTabs = tabs();
    var list = cachedTabs;
    if(!list[startIdx]){ pointerId = null; return; }
    cachedP = positions();
    cachedW = widths();
    startPos = cachedP[startIdx];
    startW = cachedW[startIdx];
    ind.style.width = startW + 'px';
    hiIdx = startIdx;
    pressing = true;
    bar.classList.add('pressing');
    ind.style.transition = 'none';
  }, {passive:true});

  function onMove(e){
    if(pointerId === null || e.pointerId !== pointerId) return;
    lastX = e.clientX;
    var dx = e.clientX - startX;
    if(!dragging && Math.abs(dx) > 7){
      dragging = true;
      settling = false;
      bar.classList.add('dragging');
    }
    if(!dragging) return;
    var list = cachedTabs || tabs(), n = list.length;
    if(!n) return;
    var p = cachedP || positions();
    var x = Math.max(p[0], Math.min(p[n - 1], startPos + dx));
    ind.style.transform = 'translate3d(' + x + 'px,0,0)';
    var near = nearest(x, p, cachedW);
    if(near !== hiIdx) highlight(near);
    if(e.cancelable) e.preventDefault();
  }

  function finish(e){
    if(pointerId === null) return;
    if(e && e.pointerId !== undefined && e.pointerId !== pointerId) return;
    var endX = (e && typeof e.clientX === 'number' && e.clientX !== 0) ? e.clientX : lastX;
    var dx = endX - startX;
    var moved = dragging;
    var list = cachedTabs || tabs(), n = list.length;
    var target = startIdx;
    if(moved && n){
      var p = cachedP || positions();
      var x = Math.max(p[0], Math.min(p[n - 1], startPos + dx));
      target = nearest(x, p, cachedW);
    }
    if(moved) highlight(target);
    clearPointer();
    if(!moved){ layout(); return; }

    // 松手先精确落到目标 tab；页面切换后再同步一次，避免选中态和镜片错位。
    settling = true;
    moveTo(target);
    suppressClick = true;
    setTimeout(function(){
      suppressClick = false;
      settling = false;
      if(target !== startIdx && list[target]) list[target].click();
      else sync();
    }, 0);
    setTimeout(function(){ suppressClick = false; sync(); }, 380);
  }

  function cancel(){
    if(pointerId === null) return;
    settling = false;
    highlight(startIdx);
    clearPointer();
    layout();
  }

  window.addEventListener('pointermove', onMove, {capture:true, passive:false});
  window.addEventListener('pointerup', finish, true);
  window.addEventListener('pointercancel', cancel, true);
  window.addEventListener('touchend', function(e){
    if(pointerId === null) return;
    var t = e.changedTouches && e.changedTouches[0];
    finish({pointerId:pointerId, clientX:t ? t.clientX : lastX});
  }, {capture:true, passive:true});
  window.addEventListener('touchcancel', cancel, true);
  window.addEventListener('blur', cancel);

  bar.addEventListener('click', function(e){
    if(suppressClick){ e.preventDefault(); e.stopPropagation(); return; }
  }, true);
  bar.addEventListener('click', function(e){
    if(e.target.closest('.tab')){
      setTimeout(layout, 0);
      setTimeout(sync, 260);
    }
  });

  window.addEventListener('resize', function(){ requestAnimationFrame(layout); }, {passive:true});
  if(window.MutationObserver){
    new MutationObserver(function(){ if(!dragging) layout(); })
      .observe(bar, {subtree:true, attributes:true, attributeFilter:['class']});
  }
  requestAnimationFrame(layout);
  setTimeout(layout, 150);
  if(document.fonts && document.fonts.ready) document.fonts.ready.then(layout);
})();

/* ================= 右上角 logo → 账户抽屉 ================= */
(function accountSheet(){
  var built = false, bg = null, panel = null;

  function fp(u){
    if(!u) return '';
    if(/^(https?:|data:)/.test(u)) return u;
    return String(u).replace(/^\/+/, '');
  }

  function updBlock(){
    var list = [];
    try { list = (window.__DL ? window.__DL.updates() : []); } catch(e){ list = []; }
    if(!list.length) return '';

    function cnDate(v){
      var d = new Date(String(v || '').replace(' ', 'T'));
      if(isNaN(d.getTime())) return '';
      return d.getFullYear() + '年' + (d.getMonth() + 1) + '月' + d.getDate() + '日';
    }

    var rows = list.map(function(o){
      var a = o.app;
      var ic = a.icon
        ? '<img src="' + fp(a.icon) + '" alt="">'
        : '<span class="t">' + (a.iconText || a.name).slice(0, 2) + '</span>';
      var note = String(a.whatsNew || '').replace(/\n/g, ' ');
      return '<div class="updrow">' +
        '<div class="updtop" data-upd="' + a.id + '">' +
          '<div class="uic">' + ic + '</div>' +
          '<div class="utx"><b>' + a.name + '</b><em>' + cnDate(a.updatedAt || a.addedAt || a.date) + '</em></div>' +
          '<span class="ubtn">更新</span>' +
        '</div>' +
        (note ? '<div class="unote"><span>' + note + '</span>' +
          '<button class="umore" data-goto="' + a.id + '">更多</button></div>' : '') +
      '</div>';
    }).join('');

    return '<div class="updwrap">' +
      '<div class="updtag">可用更新</div>' +
      '<div class="updcard">' +
        '<div class="updhead"><button class="uall" data-allupd="1">全部更新</button>' +
          '<span class="ubadge">' + list.length + '</span></div>' +
        rows +
      '</div></div>';
  }

  function build(){
    var st = (window.APP_DATA && window.APP_DATA.site) || {};
    var siteName = st.title || 'RepoX';
    var grp = st.qqGroup || '';
    var av = document.querySelector('.avatar img');
    var logo = av ? av.getAttribute('src') : '';
    var syncShort = '';
    try{
      var full = (window.__ME && window.__ME.makeCode) ? window.__ME.makeCode() : '';
      syncShort = full ? (full.slice(0, 10) + '…') : '';
    }catch(e){ syncShort = ''; }

    if(!bg){
      bg = document.createElement('div');
      bg.className = 'sbg';
      bg.onclick = close;
      panel = document.createElement('div');
      panel.className = 'spnl';
      document.body.appendChild(bg);
      document.body.appendChild(panel);
    }
    panel.innerHTML =
      '<div class="shead"><span>账户</span><button type="button" class="sdone">完成</button></div>' +
      '<div class="sbody">' +
        '<div class="sgroup">' +
          '<div class="suser" data-sact="qq">' +
            '<div class="suav">' + (logo ? '<img src="' + logo + '" alt="">' : '') + '</div>' +
            '<div class="suinfo"><b>' + siteName + '</b>' +
              '<span>' + (grp ? grp : '未设置群号') + '</span></div>' +
            '<i class="chev">›</i>' +
          '</div>' +
          '<button class="srow sync" data-sact="sync">' +
            '<span>备份码</span>' +
            '<span class="sright"><em class="scode">' + (syncShort || '点击生成') + '</em><i class="chev">›</i></span>' +
          '</button>' +
        '</div>' +
        '<div class="sgroup">' +
          '<button class="srow" data-sact="theme"><span>暗黑模式</span><span class="sw' + (document.documentElement.dataset.theme === 'dark' ? ' on' : '') + '"></span></button>' +
        '</div>' +
        '<div class="sgroup">' +
          '<button class="srow" data-sact="share"><span>分享给朋友</span><i class="chev">›</i></button>' +
          '<button class="srow" data-sact="restore"><span>恢复记录</span><i class="chev">›</i></button>' +
          '<button class="srow" data-sact="help" onclick="try{window.gotoHelp&&window.gotoHelp();document.documentElement.classList.remove(\'locked\');}catch(e){}"><span>使用说明</span><i class="chev">›</i></button>' +
        '</div>' +
        updBlock() +
        '<div class="sver">RepoX · ' + (((window.APP_DATA && window.APP_DATA.site && window.APP_DATA.site.version) || 'V0.1')) + '</div>' +

      '</div>';

    panel.querySelector('.sdone').onclick = close;

    // 暗黑模式：统一由文档级 pointerdown 处理（见文件末尾）


    // 「使用说明」直接绑事件，避免委托失效
    var helpRow = panel.querySelector('[data-sact="help"]');
    if(helpRow){
      helpRow.addEventListener('click', function(ev){
        ev.preventDefault(); ev.stopPropagation();
        close();
        if(window.APP_NAV) window.APP_NAV.help();
      }, true);
    }
    panel.addEventListener('click', function(e){
      if(e.target.closest('[data-allupd]')){
        var lst = (window.__DL ? window.__DL.updates() : []);
        lst.forEach(function(o){ if(window.__DL) window.__DL.set(o.app.id, o.app.version); });
        close();
        toast('已全部更新');
        return;
      }
      if(e.target.closest('[data-goto]')){
        var gid = e.target.closest('[data-goto]').getAttribute('data-goto');
        close();
        var ga = (window.APP_DATA.apps || []).filter(function(x){ return x.id === gid; })[0];
        if(ga && window.APP_NAV){ window.APP_NAV.detail(ga); }
        return;
      }

      var up = e.target.closest('[data-upd]');
      if(up){
        var id = up.getAttribute('data-upd');
        var app = (window.APP_DATA.apps || []).filter(function(x){ return x.id === id; })[0];
        if(app && app.url){
          var u = app.url + (app.pwd && app.url.indexOf('pwd=') === -1 ? (app.url.indexOf('?') > -1 ? '&' : '?') + 'pwd=' + app.pwd : '');
          window.open(u, '_blank');
          if(window.__DL) window.__DL.set(app.id, app.version);
          close();
          try{ render(); }catch(e){}          /* 全局按钮同步成「已获取」 */
          try{ if(window.paintBadge) window.paintBadge(); }catch(e){}
        }
        return;
      }

      var row = e.target.closest('[data-sact]');
      if(!row) return;
      var act = row.getAttribute('data-sact');
      if(act === 'theme'){
        return;   // 已由文档级 pointerdown 处理
      }
      if(act === 'share'){
        if(navigator.share){ navigator.share({ title: document.title, url: location.href }).catch(function(){}); }
        else { try{ copyText(location.href, '链接已复制'); }catch(err){} }
        return;
      }
      if(act === 'help'){
        close();
        if(window.APP_NAV) window.APP_NAV.help();
        return;
      }
      if(act === 'qq'){
        var st2 = (window.APP_DATA && window.APP_DATA.site) || {};
        if(st2.qqLink){ window.open(st2.qqLink, '_blank'); return; }
        if(st2.qqGroup){
          var mob = /iPhone|iPad|Android/i.test(navigator.userAgent);
          window.open(mob ? 'mqqapi://card/show_pslcard?src_type=internal&version=1&uin=' + st2.qqGroup + '&card_type=group&source=qrcode' : 'https://qun.qq.com/', '_blank');
        }
        return;
      }
    });
  }

  function open(){
    build();
    if(panel){
      var old = panel.querySelector('.sbody');
      if(old) old.innerHTML = old.innerHTML; // 保留结构
    }
    document.documentElement.classList.add('locked');
    bg.classList.add('on'); panel.classList.add('on');
  }
  function close(){
    if(!bg || !panel) return;
    bg.classList.remove('on'); panel.classList.remove('on');
    document.documentElement.classList.remove('locked');
  }

  window.openAccountSheet = open;
  document.addEventListener('click', function(e){
    if(e.target.closest('#avabtn, #avabtn2, #avabtn3')){ e.preventDefault(); e.stopPropagation(); open(); }
  }, true);
})();

/* 注册 Service Worker（可添加到主屏 / 离线打开） */
if('serviceWorker' in navigator && location.protocol !== 'file:'){
  window.addEventListener('load', function(){
    navigator.serviceWorker.register('sw.js').catch(function(){});
  });
}

/* 横滑改为原生滚动（更顺滑） */


/* 使用说明：文档级捕获，保证一次点击就跳转 */
document.addEventListener('click', function(e){
  if(!e.target.closest('[data-sact="help"]')) return;
  e.preventDefault(); e.stopPropagation();
  var pl = document.querySelector('.spnl');
  if(pl) pl.classList.remove('on');
  var bg = document.querySelector('.sbg');
  if(bg) bg.classList.remove('on');
  document.documentElement.classList.remove('locked');
  if(window.gotoHelp) window.gotoHelp();
}, true);

/* ================= 昵称 / 同步码 弹层 ================= */
(function meUI(){
  var box = null, bg = null;

  function ensure(){
    if(box) return;
    bg = document.createElement('div');
    bg.className = 'mebg';
    bg.onclick = close;
    box = document.createElement('div');
    box.className = 'mebox';
    document.body.appendChild(bg);
    document.body.appendChild(box);
  }

  function close(){
    if(!box) return;
    bg.classList.remove('on'); box.classList.remove('on');
    document.documentElement.classList.remove('locked');
  }

  function open(mode){
    ensure();
    var ME = window.__ME || {};
    var nick = ME.nick ? ME.nick() : '';

    if(mode === 'nick'){
      box.innerHTML =
        '<h3>修改昵称</h3>' +
        '<input id="me-nick" maxlength="16" placeholder="最多 16 个字" value="' + String(nick).replace(/"/g,'') + '">' +
        '<div class="mefoot"><button class="mebtn ghost" data-me="cancel">取消</button>' +
        '<button class="mebtn" data-me="savenick">保存</button></div>';
    } else if(mode === 'backup'){
      var code = '';
      try{ code = ME.makeCode ? ME.makeCode() : ''; }catch(e){ code = ''; }
      box.innerHTML =
        '<h3>同步码</h3>' +
        '<p class="metip">复制这串码保存好。换设备后在「恢复记录」里粘贴，就能把获取记录和昵称带过去。</p>' +
        '<textarea id="me-code" readonly>' + code + '</textarea>' +
        '<div class="mefoot"><button class="mebtn ghost" data-me="cancel">关闭</button>' +
        '<button class="mebtn" data-me="copycode">复制</button></div>';
    } else {
      box.innerHTML =
        '<h3>恢复记录</h3>' +
        '<p class="metip">粘贴之前备份的同步码，会合并到本机记录。</p>' +
        '<textarea id="me-in" placeholder="粘贴同步码"></textarea>' +
        '<div class="mefoot"><button class="mebtn ghost" data-me="cancel">取消</button>' +
        '<button class="mebtn" data-me="dorestore">恢复</button></div>';
    }

    bg.classList.add('on'); box.classList.add('on');
    document.documentElement.classList.add('locked');

    box.querySelectorAll('[data-me]').forEach(function(b){
      b.onclick = function(){
        var act = b.getAttribute('data-me');
        if(act === 'cancel') return close();
        if(act === 'savenick'){
          var v = (document.getElementById('me-nick').value || '').trim();
          if(window.__ME) window.__ME.setNick(v);
          close(); if(window.openAccountSheet) setTimeout(window.openAccountSheet, 120);
          return;
        }
        if(act === 'copycode'){
          var ta = document.getElementById('me-code');
          ta.focus(); ta.select();
          try{ document.execCommand('copy'); }catch(e){}
          b.textContent = '已复制';
          return;
        }
        if(act === 'dorestore'){
          var code2 = document.getElementById('me-in').value || '';
          try{
            var n = window.__ME.applyCode(code2);
            close();
            alert('已恢复 ' + n + ' 条记录');
            if(window.openAccountSheet) setTimeout(window.openAccountSheet, 120);
          }catch(e){
            alert('同步码无效，请检查是否完整');
          }
          return;
        }
      };
    });
  }

  window.ME_UI = { open: open, close: close };
})();

/* 昵称 / 恢复记录：文档级捕获，确保一次点击生效 */
document.addEventListener('click', function(e){
  var row = e.target.closest('[data-sact]');
  if(!row) return;
  var act = row.getAttribute('data-sact');

  // 备份码：直接复制并提示
  if(act === 'sync'){
    e.preventDefault(); e.stopPropagation();
    var code = '';
    try{ code = window.__ME ? window.__ME.makeCode() : ''; }catch(err){ code = ''; }
    if(!code){ if(window.toast) window.toast('暂无可备份的记录'); return; }
    var ta = document.createElement('textarea');
    ta.value = code;
    ta.style.cssText = 'position:fixed;top:-999px;left:-999px';
    document.body.appendChild(ta);
    ta.select();
    try{ document.execCommand('copy'); }catch(err){}
    ta.remove();
    if(window.toast) window.toast('复制成功');
    return;
  }

  if(act !== 'restore') return;
  e.preventDefault(); e.stopPropagation();

  var pl = document.querySelector('.spnl'); if(pl) pl.classList.remove('on');
  var bg = document.querySelector('.sbg'); if(bg) bg.classList.remove('on');
  document.documentElement.classList.remove('locked');

  if(window.ME_UI) window.ME_UI.open('restore');
}, true);

/* 电脑端：Shift + 滚轮横向滑动（精选卡 / 详情多图） */
document.addEventListener('wheel', function(e){
  if(!e.shiftKey) return;
  var el = e.target.closest('.hscroll, .shots, .mvtrack');
  if(!el) return;
  e.preventDefault();
  el.scrollLeft += (e.deltaY || e.deltaX);
}, { passive: false });

/* 横滑区域里禁止浏览器原生拖图，否则鼠标一拖会把图片拽出来 */
document.addEventListener('dragstart', function(e){
  if(e.target.closest('.hscroll, .shots, .mvtrack')) e.preventDefault();
}, true);

/* ===== 横滑拖拽：鼠标 + 触屏，轴向锁定 ===== */
(function dragBoot(){
  var drag = null, raf = 0, lastX = 0, lastT = 0, vel = 0;

  document.addEventListener('pointerdown', function(e){
    if(e.pointerType && e.pointerType !== 'mouse') return;   // 触屏走原生滚动
    var el = e.target.closest('.hscroll, .shots');
    if(!el) return;
    drag = {
      el: el, x: e.clientX, y: e.clientY, left: el.scrollLeft,
      moved: false, axis: null, id: e.pointerId
    };
    lastX = e.clientX; lastT = performance.now(); vel = 0;
  }, true);

  document.addEventListener('pointermove', function(e){
    if(!drag) return;
    var dx = e.clientX - drag.x;
    var dy = e.clientY - drag.y;

    // 先判断方向：竖向就放弃接管，让页面正常滚
    if(!drag.axis){
      if(Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
      drag.axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
      if(drag.axis === 'y'){ drag = null; return; }
      drag.el.classList.add('dragging');
    }
    if(drag.axis !== 'x') return;

    drag.moved = true;
    if(e.cancelable) e.preventDefault();

    var now = performance.now();
    var dt = Math.max(1, now - lastT);
    vel = (e.clientX - lastX) / dt;
    lastX = e.clientX; lastT = now;

    var target = drag.left - dx;
    if(!raf){
      raf = requestAnimationFrame(function(){
        raf = 0;
        if(drag) drag.el.scrollLeft = target;
      });
    }
  }, { capture: true, passive: false });

  function end(){
    if(!drag) return;
    var el = drag.el;
    var moved = drag.moved && Math.abs(el.scrollLeft - drag.left) > 2;
    el.classList.remove('dragging');
    drag = null;
    if(moved){
      var glide = -vel * 220;
      if(Math.abs(glide) > 12){
        try{ el.scrollBy({ left: glide, behavior: 'smooth' }); }catch(err){ el.scrollLeft += glide; }
      }
      var stop = function(ev){ ev.stopPropagation(); ev.preventDefault(); };
      document.addEventListener('click', stop, true);
      setTimeout(function(){ document.removeEventListener('click', stop, true); }, 0);
    }
  }
  document.addEventListener('pointerup', end, true);
  document.addEventListener('pointercancel', end, true);
})();





/* ===== 桌面端鼠标拖拽：rAF 节流 + 惯性，更顺滑 ===== */
(function mouseDragBoot(){
  var drag = null, raf = 0, lastX = 0, lastT = 0, vel = 0;

  document.addEventListener('pointerdown', function(e){
    if(e.pointerType && e.pointerType !== 'mouse') return;
    var el = e.target.closest('.hscroll, .shots');
    if(!el) return;
    drag = { el: el, x: e.clientX, left: el.scrollLeft, moved: false };
    lastX = e.clientX; lastT = performance.now(); vel = 0;
    el.classList.add('dragging');
  }, true);

  document.addEventListener('pointermove', function(e){
    if(!drag) return;
    var dx = e.clientX - drag.x;
    if(Math.abs(dx) > 10){
      drag.moved = true;
      e.preventDefault();
      var now = performance.now();
      var dt = Math.max(1, now - lastT);
      vel = (e.clientX - lastX) / dt;      // px/ms
      lastX = e.clientX; lastT = now;
      var target = drag.left - dx;
      if(!raf){
        raf = requestAnimationFrame(function(){
          raf = 0;
          if(drag) drag.el.scrollLeft = target;
        });
      }
    }
  }, true);

  function end(){
    if(!drag) return;
    var el = drag.el, moved = drag.moved && Math.abs(el.scrollLeft - drag.left) > 2;
    el.classList.remove('dragging');
    drag = null;
    if(moved){
      // 惯性：按松手瞬间的速度滑一小段
      var glide = -vel * 220;
      if(Math.abs(glide) > 12){
        try{ el.scrollBy({ left: glide, behavior: 'smooth' }); }catch(err){ el.scrollLeft += glide; }
      }
      var stop = function(ev){ ev.stopPropagation(); ev.preventDefault(); };
      document.addEventListener('click', stop, true);
      setTimeout(function(){ document.removeEventListener('click', stop, true); }, 0);
    }
  }
  document.addEventListener('pointerup', end, true);
  document.addEventListener('pointercancel', end, true);
})();

/* 横滑交给原生滚动（最快最顺） */


/* ===== 暗黑模式：文档级 pointerdown 捕获（最优先，不会被吃掉） ===== */
(function themeGlobalBoot(){
  var last = 0;
  function apply(){
    var dark = document.documentElement.dataset.theme === 'dark';
    document.documentElement.dataset.theme = dark ? '' : 'dark';
    try{ sessionStorage.setItem('appindex.theme', dark ? 'light' : 'dark'); }catch(e){}
    window.__appPost && window.__appPost('theme', dark ? 'light' : 'dark');
    var sw = document.querySelector('.spnl [data-sact="theme"] .sw');
    if(sw) sw.classList.toggle('on', !dark);
    try{ if(window.__RENDER) window.__RENDER(); }catch(e){}
    try{ if(window.paintBadge) window.paintBadge(); }catch(e){}
  }

  document.addEventListener('pointerdown', function(e){
    var row = e.target.closest && e.target.closest('[data-sact="theme"]');
    if(!row) return;
    var now = Date.now();
    if(now - last < 220) return;
    last = now;
    e.preventDefault();
    e.stopPropagation();
    apply();
  }, true);
})();

/* 兜底：无论哪条路径，1.2 秒内一定露出界面，避免极端情况卡在首帧渐变上 */
setTimeout(function(){ if(window.__appReady) window.__appReady(); }, 1200);

/* ===== 影视满幅大卡：电脑端鼠标拖拽（与 App 页精选卡同一手感） ===== */
(function mvDragBoot(){
  var track = null, down = false, moved = false, axis = null, sx = 0, sy = 0, sl = 0;
  var tgt = 0, lastX = 0, lastT = 0, vel = 0;

  document.addEventListener('pointerdown', function(e){
    if(e.pointerType !== 'mouse' || e.button !== 0) return;
    var el = e.target.closest && e.target.closest('#mvtrack');
    if(!el || el.children.length < 2) return;
    track = el; down = true; moved = false; axis = null;
    sx = e.clientX; sy = e.clientY; sl = el.scrollLeft; tgt = sl;
    lastX = e.clientX; lastT = performance.now(); vel = 0;
  }, true);

  document.addEventListener('pointermove', function(e){
    if(!down || !track) return;
    var dx = e.clientX - sx, dy = e.clientY - sy;
    if(!axis){
      if(Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
      axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
      if(axis === 'y'){ down = false; return; }   // 竖着滑交给页面
      track.classList.add('dragging');
    }
    moved = true;
    var now = performance.now();
    vel = (e.clientX - lastX) / Math.max(1, now - lastT);
    lastX = e.clientX; lastT = now;
    tgt = sl - dx;
    track.scrollLeft = tgt;   // 直接跟手，不等下一帧（rAF 在高频事件下反而拖慢）
    if(e.cancelable) e.preventDefault();
  }, true);

  function end(){
    if(!down || !track) return;
    var el = track; down = false;
    el.classList.remove('dragging');
    var w = el.clientWidth || 1;
    var start = Math.round(sl / w);                           // 按下时停在第几张
    var delta = (el.scrollLeft - sl) - vel * 140;             // 实际拖动 + 松手惯性
    var idx = start;
    if(Math.abs(delta) > 12) idx = start + (delta > 0 ? 1 : -1);   // 轻轻一拨就翻，不用过半
    idx = Math.max(0, Math.min(el.children.length - 1, idx));
    el.scrollTo({ left: idx * w, behavior: 'smooth' });
    if(moved){ el._dragEnd = Date.now(); }                    // 拖完别把这次算点击
  }
  document.addEventListener('pointerup', end, true);
  document.addEventListener('pointercancel', end, true);
  window.addEventListener('blur', end);
})();
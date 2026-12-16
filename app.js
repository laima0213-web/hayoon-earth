/* ============================================================
   하윤이의 비밀 일기 — app
   모든 일기는 이 폰(localStorage)에만 저장됩니다. 서버 전송 없음.
   ============================================================ */
(function () {
  'use strict';

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.prototype.slice.call(r.querySelectorAll(s));
  const DAYS = ['일', '월', '화', '수', '목', '금', '토'];
  const KEY = 'hayoon_diary_v1';
  const CLOUD_FLAG = 'hayoon_diary_cloud';   /* '1' = 이 폰에서 클라우드 동기화를 켜 두었어요 */

  const pad = (n) => String(n).padStart(2, '0');
  const ymd = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const parseYmd = (s) => new Date(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10));
  const todayStr = () => ymd(new Date());
  const dateLabel = (s) => {
    const d = parseYmd(s);
    return `${d.getFullYear()}. ${d.getMonth() + 1}. ${d.getDate()} ${DAYS[d.getDay()]}요일`;
  };
  const mdLabel = (s) => `${+s.slice(5, 7)}.${+s.slice(8, 10)} ${DAYS[parseYmd(s).getDay()]}`;
  const esc = (s) =>
    String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const uid = () => 'i' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

  /* ── 글꼴 10종 ─────────────────────────────── */
  const FONTS = [
    { id: 'kyobo', face: 'Kyobo2019', name: '교보손글씨 2019', note: '단정하고 차분한 손글씨', scale: 1 },
    { id: 'ryuttung', face: 'OwnglyphRyuttung', name: '온글잎 류뚱체', note: '큼직하고 시원한 손글씨', scale: 0.94 },
    { id: 'omyu', face: 'OmuPretty', name: '오뮤 다예쁨체', note: '반듯하고 예쁜 다이어리 글씨', scale: 0.96 },
    { id: 'seoyun', face: 'LeeSeoyun', name: '이서윤체', note: '다꾸 감성·순한 글씨', scale: 1.02 },
    { id: 'meetme', face: 'OwnglyphMeetme', name: '온글잎 밑미체', note: '톡톡 튀는 아기자기 글씨', scale: 0.94 },
    { id: 'dunggeun', face: 'DunggeunMiso', name: '학교안심 둥근미소', note: '동글동글 귀여운 글씨', scale: 0.99 },
    { id: 'gaegu', face: 'Gaegu', name: '개구쟁이', note: '삐뚤빼뚤 귀여운 글씨', scale: 0.98 },
    { id: 'nanumpen', face: 'NanumPenDiary', name: '나눔손글씨 펜', note: '얇고 또박또박한 글씨', scale: 1.05 },
    { id: 'himelody', face: 'HiMelodyDiary', name: '하이멜로디', note: '통통 튀는 손글씨', scale: 1.06 },
    { id: 'gamja', face: 'GamjaFlower', name: '감자꽃', note: '아기자기 동글 손글씨', scale: 1.0 },
  ];
  const FONT_BY_ID = FONTS.reduce((m, f) => ((m[f.id] = f), m), {});

  /* ── 고른 손글씨를 앱 전체에 적용 ───────────────
     일기 본문뿐 아니라 상단바·거실·달력·버튼·설정까지 모두 같은 글씨로 */
  function applyFont(f) {
    if (!f) return;
    const root = document.documentElement;
    root.style.setProperty('--ui', `'${f.face}', 'Pretendard', 'Apple SD Gothic Neo', 'Noto Sans KR', sans-serif`);
    root.style.setProperty('--hand', `'${f.face}', 'OmuPretty', sans-serif`);
    root.style.setProperty('--diary-font', `'${f.face}', 'Kyobo2019', sans-serif`);
    root.dataset.font = f.id;
  }

  /* ── 스티커 (감정 9 + 기본 70) ───────────────── */
  const MOOD_STICKERS = window.MOODS.map((m) => ({
    id: 'mood-' + m.id,
    cat: m.group || '감정',
    name: m.name,
    size: 58,
    svg: m.svg.replace('class="mood-svg"', ''),
    isMood: true,
  }));
  const STICKERS = MOOD_STICKERS.concat(window.BASE_STICKERS);
  const STICKER_CATS = ['전체', '감정', '날씨', '활동', '일상', '손그림', '테이프', '하트', '별·반짝', '꽃·클로버', '체리', '리본·프레임', '동물', '음식', '무드'];
  const STICKER_BY_ID = STICKERS.reduce((m, s) => ((m[s.id] = s), m), {});
  const stickerAr = (s) => (s.cat === '테이프' ? 0.48 : s.id === 'film' ? 0.72 : s.id === 'tag' ? 0.9 : 1);

  /* ── 한 날짜에 여러 개 고른 감정·날씨·활동 ──
     cur.moods 배열이 기준, 예전 기록의 단일 cur.mood 도 그대로 읽어요 */
  function moodList(e) {
    if (!e) return [];
    let arr = Array.isArray(e.moods) ? e.moods.filter((id) => window.MOOD_BY_ID[id]) : [];
    if (!arr.length && e.mood && window.MOOD_BY_ID[e.mood]) arr = [e.mood];
    return arr.filter((id, i) => arr.indexOf(id) === i);
  }

  /* ── 저장 ─────────────────────────────────── */
  const defaultSettings = () => ({ pin: null, lock: false, font: 'kyobo', paper: 'sage-grid', size: 18 });
  let db = { entries: {}, settings: defaultSettings(), ideas: [], gone: {} };

  function loadDB() {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const o = JSON.parse(raw) || {};
        return {
          entries: o.entries && typeof o.entries === 'object' ? o.entries : {},
          settings: Object.assign(defaultSettings(), o.settings || {}),
          ideas: Array.isArray(o.ideas) ? o.ideas : [],
          /* 지웠던 날짜(시각) — 다른 폰에 남아 있던 옛 일기가 다시 살아나지 않게 해요 */
          gone: o.gone && typeof o.gone === 'object' ? o.gone : {},
        };
      }
    } catch (e) {
      console.warn('load failed', e);
    }
    return { entries: {}, settings: defaultSettings(), ideas: [], gone: {} };
  }
  function persist() {
    try {
      localStorage.setItem(KEY, JSON.stringify(db));
      return true;
    } catch (e) {
      toast('저장 공간이 가득 찼어요. 사진을 줄이거나 지워 볼까요?');
      return false;
    }
  }
  function bytes(n) {
    if (n < 1024) return n + 'B';
    if (n < 1024 * 1024) return (n / 1024).toFixed(1) + 'KB';
    return (n / 1024 / 1024).toFixed(2) + 'MB';
  }

  /* ── 잠금 ─────────────────────────────────── */
  let lockMode = 'unlock';
  let lockEntered = '';
  let lockFirst = '';
  let hiddenAt = 0;

  function simpleHash(str) {
    let h1 = 0x811c9dc5, h2 = 0x1000193;
    for (let i = 0; i < str.length; i++) {
      h1 = (h1 ^ str.charCodeAt(i)) * 16777619;
      h2 = (h2 + str.charCodeAt(i) * (i + 7)) >>> 0;
    }
    return (h1 >>> 0).toString(16) + '-' + h2.toString(16);
  }
  async function hashPin(pin) {
    const src = 'hayoon-diary::' + pin;
    if (window.crypto && crypto.subtle && crypto.subtle.digest) {
      try {
        const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(src));
        return Array.prototype.map.call(new Uint8Array(buf), (b) => b.toString(16).padStart(2, '0')).join('');
      } catch (e) { /* fallthrough */ }
    }
    return simpleHash(src);
  }

  const LOCK_SUB = {
    setup1: '새 암호 4자리를 정해 줘',
    setup2: '한 번 더 눌러서 확인!',
    unlock: '암호 입력',
    change1: '지금 암호를 눌러 줘',
    change2: '새 암호 4자리를 정해 줘',
    change3: '새 암호를 한 번 더!',
  };

  function startLock(mode) {
    if (mode !== 'unlock' || navStack.length > 1) resetNavToBase();
    lockMode = mode;
    lockEntered = '';
    lockFirst = '';
    $('#lockSub').textContent = LOCK_SUB[mode] || LOCK_SUB.unlock;
    paintDots();
    $('#lock').hidden = false;
    $('#app').hidden = true;
    $('#lock').style.display = 'flex';
  }
  function paintDots() {
    $$('#lockDots i').forEach((el, i) => el.classList.toggle('on', i < lockEntered.length));
  }
  function shake() {
    const d = $('#lockDots');
    d.classList.remove('shake');
    void d.offsetWidth;
    d.classList.add('shake');
  }

  async function handlePinComplete() {
    const pin = lockEntered;
    lockEntered = '';
    if (lockMode === 'setup1') {
      lockFirst = pin;
      lockMode = 'setup2';
      $('#lockSub').textContent = LOCK_SUB.setup2;
      paintDots();
      return;
    }
    if (lockMode === 'setup2') {
      if (pin === lockFirst) {
        db.settings.pin = await hashPin(pin);
        db.settings.lock = true;
        persist();
        toast('비밀번호를 정했어! 🔒');
        unlockApp();
      } else {
        lockMode = 'setup1'; lockFirst = '';
        $('#lockSub').textContent = '달라요! 처음부터 다시 해 볼까?';
        paintDots(); shake();
      }
      return;
    }
    if (lockMode === 'change1') {
      const h = await hashPin(pin);
      if (h === db.settings.pin) {
        lockMode = 'change2';
        $('#lockSub').textContent = LOCK_SUB.change2;
        paintDots();
      } else {
        $('#lockSub').textContent = '지금 비밀번호가 달라요';
        paintDots(); shake();
      }
      return;
    }
    if (lockMode === 'change2') {
      lockFirst = pin;
      lockMode = 'change3';
      $('#lockSub').textContent = LOCK_SUB.change3;
      paintDots();
      return;
    }
    if (lockMode === 'change3') {
      if (pin === lockFirst) {
        db.settings.pin = await hashPin(pin);
        db.settings.lock = true;
        persist();
        toast('비밀번호를 바꿨어!');
        unlockApp();
      } else {
        lockMode = 'change2'; lockFirst = '';
        $('#lockSub').textContent = '달라요! 새 비밀번호를 다시 눌러 줘';
        paintDots(); shake();
      }
      return;
    }
    /* unlock */
    const h = await hashPin(pin);
    if (h === db.settings.pin) {
      unlockApp();
    } else {
      $('#lockSub').textContent = '비밀번호가 달라요 🥲';
      paintDots(); shake();
      if (navigator.vibrate) navigator.vibrate(30);
    }
  }

  function unlockApp() {
    $('#lock').hidden = true;
    $('#lock').style.display = 'none';
    $('#app').hidden = false;
    go('home');
  }

  /* ── 화면 이동 ─────────────────────────────── */
  let view = 'home';
  let tab = 'write';

  function go(v) {
    view = v;
    ['v-home', 'v-diary', 'v-soon'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.hidden = id !== 'v-' + v;
    });
    if (v === 'home') {
      $$('.tab').forEach((b) => b.classList.toggle('on', b.dataset.tab === 'home'));
      paintHome();
    }
  }

  /* ── 뒤로가기 스택 ──────────────────────────────
     navStack 의 마지막 칸이 지금 화면이에요.
     · 시트(속지·스티커·글꼴·감정)가 열려 있으면 → 시트만 닫힘
     · 일기 쓰기·달력·내 다꾸·준비 중 화면 → 거실로 한 칸
     · 거실에서는 앱이 훅 닫히지 않게 한 번 물어봐요 */
  const navStack = [{ v: 'home' }];
  let exitArmedAt = 0;
  let navQuiet = 0;

  const navTop = () => navStack[navStack.length - 1];

  function navBase() {
    for (let i = navStack.length - 1; i >= 0; i--) if (navStack[i].v !== 'sheet') return navStack[i];
    return { v: 'home' };
  }

  function applyNav() {
    const top = navTop();
    const base = navBase();
    if (base.v === 'diary' && base.t && base.t !== tab) setTab(base.t);
    go(base.v);
    if (top.v === 'sheet') openSheetDom(top.kind);
    else closeSheetDom();
  }

  function navPush(layer) {
    navStack.push(layer);
    history.pushState({ d: navStack.length }, '');
    applyNav();
  }

  function navReplace(layer) {
    navStack[navStack.length - 1] = layer;
    history.replaceState({ d: navStack.length }, '');
    applyNav();
  }

  function navBack() {
    if (navStack.length > 1) history.back();
    else applyNav();
  }

  function resetNavToBase() {
    const n = navStack.length - 1;
    navStack.length = 1;
    navStack[0] = { v: 'home' };
    if (n > 0) {
      navQuiet = 1;
      history.go(-n);
    }
  }

  window.addEventListener('popstate', (e) => {
    if (navQuiet) {
      navQuiet = 0;
      applyNav();
      return;
    }
    const d = (e.state && e.state.d) || 1;
    if (d < navStack.length) {
      navStack.length = d;
      applyNav();
      return;
    }
    if (navStack.length <= 1) {
      const now = Date.now();
      if (exitArmedAt && now - exitArmedAt < 2500) {
        exitArmedAt = 0;
        history.back();
        return;
      }
      exitArmedAt = now;
      history.pushState({ d: 1, guard: true }, '');
      applyNav();
      toast('한 번 더 누르면 앱에서 나가요 👋');
    }
  });

  function setTab(t) {
    flushSave();
    tab = t;
    ['write', 'notes', 'decorate'].forEach((n) => {
      const pane = document.getElementById('pane-' + n);
      if (pane) pane.hidden = n !== t;
    });
    $$('.tab').forEach((b) => b.classList.toggle('on', b.dataset.tab === t));
    $('#dateChip').hidden = t !== 'write';
    $('#barTitle').hidden = t === 'write';
    $('#lockNow').hidden = false;
    if (t === 'notes') {
      $('#barTitle').textContent = '감정 달력 · 노트';
      renderNotes();
    } else if (t === 'decorate') {
      $('#barTitle').textContent = '내 다꾸 & 글꼴';
      renderDecorate();
    } else {
      if (!cur || cur.date !== curDate) openEntry(curDate);
      requestAnimationFrame(growText);
    }
  }

  function enterDiary() {
    curDate = todayStr();
    openEntry(curDate);
    setTab('write');
    navPush({ v: 'diary', t: 'write' });
  }

  /* 모아보기(달력·카드·공책·목록)에서 그날 일기 열기
     뒤로가기 층도 '쓰기' 로 바꿔 두어, 시트를 닫아도 노트로 되돌아가지 않게 해요 */
  function openDate(date) {
    curDate = date;
    openEntry(date);
    setTab('write');
    if (navTop().v === 'diary') navReplace({ v: 'diary', t: 'write' });
  }

  /* 거실 탭바 · 감정 달력 바로가기 → 다이어리 탭 열기 */
  function openTab(t) {
    setTab(t);
    if (navTop().v === 'diary') navReplace({ v: 'diary', t });
    else if (navTop().v === 'home') navPush({ v: 'diary', t });
    else navReplace({ v: 'diary', t });
  }

  function goSoon() {
    flushSave();
    navPush({ v: 'soon' });
  }

  /* ── 거실 ─────────────────────────────────── */
  function paintHome() {
    const d = new Date();
    $('#homeDate').textContent = `${d.getFullYear()}년 ${d.getMonth() + 1}월 ${d.getDate()}일 ${DAYS[d.getDay()]}요일`;
    const h = d.getHours();
    $('#homeHello').textContent = h < 12 ? '좋은 아침이야, 윤아!' : h < 18 ? '안녕, 윤아!' : '오늘도 수고했어, 윤아!';

    /* 이번 달 기록 요약 */
    const y = d.getFullYear();
    const m = d.getMonth();
    const list = Object.keys(db.entries).filter((k) => {
      const dd = parseYmd(k);
      return dd.getFullYear() === y && dd.getMonth() === m;
    });
    const counts = {};
    list.forEach((k) => {
      const id = moodList(db.entries[k])[0];
      if (id && window.MOOD_BY_ID[id]) counts[id] = (counts[id] || 0) + 1;
    });
    const top = Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 4);

    const host = $('#homeMoods');
    if (host) {
      host.innerHTML = '';
      top.forEach(([id]) => {
        const mm = window.MOOD_BY_ID[id];
        const s = document.createElement('span');
        s.style.background = mm.soft || '#f3ecdd';
        s.innerHTML = mm.svg;
        host.appendChild(s);
      });
      if (!top.length) {
        ['#fdf2c9', '#e6efd6', '#fde4ea', '#efece4'].forEach((c) => {
          const s = document.createElement('span');
          s.style.background = c;
          s.style.opacity = '.55';
          host.appendChild(s);
        });
      }
    }
    $('#homeMonthTitle').textContent = list.length ? `${m + 1}월엔 ${list.length}일 썼어요` : `${m + 1}월 기록은 아직 없어요`;
    $('#homeMonthSub').textContent = top.length
      ? top.map(([id, n]) => `${window.MOOD_BY_ID[id].name} ${n}`).join(' · ')
      : '한 줄이라도 남겨 볼까?';
  }

  let bubTimer = null;
  function showBubble(id) {
    $$('.room-bubble').forEach((b) => {
      if (b.id !== 'bubDiary') b.classList.remove('show');
    });
    const b = document.getElementById(id);
    if (!b) return;
    b.classList.add('show');
    clearTimeout(bubTimer);
    bubTimer = setTimeout(() => b.classList.remove('show'), 2600);
  }

  /* ── 일기 쓰기 ────────────────────────────── */
  let cur = null;
  let curDate = todayStr();
  let selId = null;
  let saveTimer = null;
  let lastEditAt = 0;

  function entryTemplate(date) {
    return {
      date,
      title: '',
      text: '',
      mood: '',
      moods: [],
      paper: db.settings.paper,
      font: db.settings.font,
      size: db.settings.size || 18,
      items: [],
      createdAt: Date.now(),
      updatedAt: 0,
    };
  }

  function openEntry(date) {
    flushSave();
    curDate = date;
    const e = db.entries[date];
    cur = e ? JSON.parse(JSON.stringify(e)) : entryTemplate(date);
    if (!Array.isArray(cur.items)) cur.items = [];
    if (!Array.isArray(cur.moods)) cur.moods = [];
    cur.moods = moodList(cur);
    if (!cur.mood && cur.moods.length) cur.mood = cur.moods[0];
    if (!cur.paper) cur.paper = db.settings.paper;
    if (!cur.font) cur.font = db.settings.font;
    if (!cur.size) cur.size = db.settings.size || 18;
    selId = null;
    $('#dateChip').textContent = dateLabel(date);
    paintPaper();
  }

  function paintPaper() {
    const p = window.PAPER_BY_ID[cur.paper] || window.PAPERS[0];
    const f = FONT_BY_ID[cur.font] || FONTS[0];
    const paper = $('#paper');
    paper.style.background = p.bg;
    paper.style.backgroundColor = '#fffdf7';
    paper.style.boxShadow = p.frame || 'none';
    paper.style.color = p.ink || '#544c40';
    paper.style.setProperty('--diary-font', `'${f.face}', var(--ui)`);
    paper.style.setProperty('--diary-size', (cur.size * f.scale).toFixed(1) + 'px');
    $('#titleInput').value = cur.title || '';
    $('#diaryText').value = cur.text || '';
    paintMoodChip();
    renderItems();
    growText();
    /* 화면이 막 열려 높이가 0일 때를 대비해 한 번 더 */
    requestAnimationFrame(() => { if (view === 'diary' && tab === 'write') growText(); });
    $('#paperScroll').scrollTop = 0;
  }

  function paintMoodChip() {
    const ids = moodList(cur);
    const chip = $('#moodChip');
    if (!ids.length) { chip.hidden = true; chip.innerHTML = ''; chip.classList.remove('multi'); return; }
    chip.hidden = false;
    chip.classList.toggle('multi', ids.length > 1);
    chip.title = ids.map((id) => window.MOOD_BY_ID[id].name).join(' · ');
    chip.innerHTML = ids
      .map((id) => `<span class="mc-i">${window.MOOD_BY_ID[id].svg}</span>`)
      .join('');
  }

  function growText() {
    const t = $('#diaryText');
    const sc = $('#paperScroll');
    t.style.height = 'auto';
    const room = sc ? sc.clientHeight - 120 : 420;
    t.style.height = Math.max(t.scrollHeight + 4, room) + 'px';
    const p = $('#paper');
    if (p && sc) p.style.minHeight = Math.max(0, sc.clientHeight - 2) + 'px';
  }

  function scheduleSave() {
    lastEditAt = Date.now();
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => saveCurrent(false), 700);
  }

  /* 이 폰의 일기와 견줄 때 쓰는 모양 — 저장 시각과 기기별 속지 크기는 빼고 비교해요
     (다른 폰에서 같은 일기를 열어 두기만 해도 '바뀐 것'으로 보지 않도록) */
  function entryShape(e) {
    const c = Object.assign({}, e);
    delete c.updatedAt;
    delete c.pw;
    delete c.ph;
    return JSON.stringify(c);
  }

  function saveCurrent(showToast) {
    clearTimeout(saveTimer);
    saveTimer = null;
    if (!cur) return;
    cur.title = $('#titleInput').value;
    cur.text = $('#diaryText').value;
    /* 감정만 골라도 그날 기록으로 남겨요 (글·제목·스티커 없이도 저장) */
    const has =
      cur.title.trim() || cur.text.trim() || (cur.items && cur.items.length) || cur.mood || (cur.moods && cur.moods.length);
    /* 공책 모아보기에서 스티커·사진 위치를 그대로 그리려고 속지 크기를 함께 저장 */
    const paperEl = $('#paper');
    if (paperEl && paperEl.clientWidth) {
      cur.pw = paperEl.clientWidth;
      cur.ph = paperEl.clientHeight;
    }
    let dirty = true;
    const prev = db.entries[cur.date];
    if (has && prev) {
      /* 내용이 그대로인데 저장 시각만 새로 매기면, 다른 폰에서 지운 일기가 살아나요 */
      dirty = entryShape(prev) !== entryShape(cur);
    }
    if (!has) {
      if (prev) {
        db.gone[cur.date] = Date.now();
        delete db.entries[cur.date];
        dirty = true;
      } else {
        dirty = false;
      }
    } else if (dirty) {
      cur.updatedAt = Date.now();
      db.entries[cur.date] = JSON.parse(JSON.stringify(cur));
      if (db.gone[cur.date]) delete db.gone[cur.date];
    }
    if (!dirty) {
      if (showToast) toast('저장했어! 🌿');
      return;
    }
    persist();
    cloudTouched();
    /* 달력·노트를 보는 중에 감정을 골랐을 때도 바로 반영되게 */
    if (tab === 'notes') renderNotes();
    if (showToast) toast('저장했어! 🌿');
  }

  function flushSave() {
    if (saveTimer) { clearTimeout(saveTimer); saveTimer = null; }
    if (cur) saveCurrent(false);
  }

  /* 항목(스티커·사진) */
  function renderItems() {
    const layer = $('#layer');
    layer.innerHTML = '';
    (cur.items || []).forEach((it) => layer.appendChild(makeItemEl(it)));
  }
  function applyItemStyle(el, it) {
    el.style.left = it.x + 'px';
    el.style.top = it.y + 'px';
    el.style.width = it.w + 'px';
    el.style.height = it.h + 'px';
    el.style.transform = `rotate(${it.rot || 0}deg)`;
  }
  function makeItemEl(it) {
    const el = document.createElement('div');
    el.className = 'item' + (it.id === selId ? ' sel' : '');
    el.dataset.id = it.id;
    applyItemStyle(el, it);
    if (it.type === 'photo') {
      el.innerHTML = `<div class="photo-frame"><img src="${it.src}" alt=""></div>`;
    } else if (it.kind === 'emoji') {
      el.innerHTML = `<span class="emoji">${it.emoji}</span>`;
    } else {
      el.innerHTML = it.svg || '';
    }
    el.insertAdjacentHTML('beforeend', `<button class="h h-del" aria-label="지우기">✕</button><button class="h h-rot" aria-label="돌리기">⟳</button><button class="h h-size" aria-label="크기">⤡</button>`);
    return el;
  }
  function selectItem(id) {
    selId = id;
    $$('#layer .item').forEach((el) => el.classList.toggle('sel', el.dataset.id === id));
  }
  function deselect() {
    if (!selId) return;
    selId = null;
    $$('#layer .item').forEach((el) => el.classList.remove('sel'));
  }
  function removeItem(id) {
    cur.items = cur.items.filter((i) => i.id !== id);
    selId = null;
    renderItems();
    scheduleSave();
  }

  function addSticker(st) {
    const scroll = $('#paperScroll');
    const w = st.size || 56;
    const h = w * stickerAr(st);
    const rect = scroll.getBoundingClientRect();
    const maxX = scroll.clientWidth - w - 8;
    const n = cur.items.length;
    const x = Math.max(8, Math.min(maxX, (scroll.clientWidth - w) / 2 + ((n % 5) * 26 - 52) + (Math.random() * 18 - 9)));
    const y = Math.max(8, scroll.scrollTop + rect.height / 3 - h / 2 + (n % 4) * 34 + (Math.random() * 16 - 8));
    const it = {
      id: uid(), type: 'sticker',
      kind: st.emoji ? 'emoji' : 'svg',
      svg: st.svg || '', emoji: st.emoji || '',
      w, h, x, y, rot: 0,
    };
    cur.items.push(it);
    renderItems();
    selectItem(it.id);
    scheduleSave();
  }

  function addPhoto(file) {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxW = 900;
        const sc = Math.min(1, maxW / img.width);
        const cv = document.createElement('canvas');
        cv.width = Math.round(img.width * sc);
        cv.height = Math.round(img.height * sc);
        const ctx = cv.getContext('2d');
        ctx.fillStyle = '#fffdf7';
        ctx.fillRect(0, 0, cv.width, cv.height);
        ctx.drawImage(img, 0, 0, cv.width, cv.height);
        const src = cv.toDataURL('image/jpeg', 0.72);
        const w = 150;
        const h = Math.round(w * 1.18);
        const scroll = $('#paperScroll');
        const rect = scroll.getBoundingClientRect();
        cur.items.push({
          id: uid(), type: 'photo', src, w, h,
          x: Math.max(8, (scroll.clientWidth - w) / 2),
          y: Math.max(8, scroll.scrollTop + rect.height / 2 - h / 2),
          rot: -2,
        });
        renderItems();
        scheduleSave();
        toast('사진을 붙였어! 📷');
      };
      img.onerror = () => toast('사진을 열 수 없어요');
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  }

  /* 드래그 · 크기 · 회전 */
  let drag = null;
  function bindItems() {
    const layer = $('#layer');
    layer.addEventListener('pointerdown', (e) => {
      const el = e.target.closest('.item');
      if (!el) return;
      const it = cur.items.find((i) => i.id === el.dataset.id);
      if (!it) return;
      e.preventDefault();
      selectItem(it.id);
      if (e.target.classList.contains('h-del')) { removeItem(it.id); return; }
      const rect = $('#paper').getBoundingClientRect();
      const cx = rect.left + it.x + it.w / 2;
      const cy = rect.top + it.y + it.h / 2;
      const handle = e.target.classList.contains('h-rot') ? 'rot' : e.target.classList.contains('h-size') ? 'size' : 'move';
      drag = {
        it, el, handle,
        sx: e.clientX, sy: e.clientY,
        x0: it.x, y0: it.y, w0: it.w, h0: it.h, r0: it.rot || 0,
        cx, cy, a0: Math.atan2(e.clientY - cy, e.clientX - cx),
      };
      layer.setPointerCapture(e.pointerId);
    });
    layer.addEventListener('pointermove', (e) => {
      if (!drag) return;
      e.preventDefault();
      const it = drag.it;
      const dx = e.clientX - drag.sx;
      const dy = e.clientY - drag.sy;
      if (drag.handle === 'move') {
        it.x = Math.max(-it.w * 0.4, drag.x0 + dx);
        it.y = Math.max(-it.h * 0.4, drag.y0 + dy);
      } else if (drag.handle === 'size') {
        const ratio = drag.h0 / drag.w0;
        const w = Math.max(26, drag.w0 + dx * 1.6);
        it.w = w;
        it.h = w * ratio;
      } else {
        const a = Math.atan2(e.clientY - drag.cy, e.clientX - drag.cx);
        it.rot = drag.r0 + ((a - drag.a0) * 180) / Math.PI;
      }
      applyItemStyle(drag.el, it);
    });
    const end = () => {
      if (!drag) return;
      drag = null;
      scheduleSave();
    };
    layer.addEventListener('pointerup', end);
    layer.addEventListener('pointercancel', end);
  }

  /* ── 시트 ─────────────────────────────────── */
  let sheetTab = '전체';
  const SHEET_TITLES = { paper: '속지 고르기', sticker: '다꾸 스티커', font: '글씨체 고르기', mood: '오늘의 감정 · 날씨를 골라보세요 ✨' };

  function openSheet(kind) {
    navPush({ v: 'sheet', kind });
  }

  function openSheetBody(kind) {
    $('#sheetTitle').textContent = SHEET_TITLES[kind] || '';
    const body = $('#sheetBody');
    body.innerHTML = '';
    if (kind === 'paper') {
      const grid = document.createElement('div');
      grid.className = 'paper-grid';
      window.PAPERS.forEach((p) => {
        const b = document.createElement('button');
        b.className = 'paper-sw' + (cur.paper === p.id ? ' on' : '');
        b.style.background = p.bg;
        b.innerHTML = `<span>${esc(p.name)}</span>`;
        b.onclick = () => {
          cur.paper = p.id;
          paintPaper();
          closeSheet();
          toast(p.name + ' 속지로 바꿨어');
          scheduleSave();
        };
        grid.appendChild(b);
      });
      body.appendChild(grid);
    } else if (kind === 'sticker') {
      buildStickerSheet(body);
    } else if (kind === 'font') {
      buildFontList(body, true);
    } else if (kind === 'mood') {
      buildMoodPicker(body);
    }
    $('#sheet').hidden = false;
    $('#sheetBack').hidden = false;
  }

  const openSheetDom = openSheetBody;

  function closeSheet() {
    if (navTop().v === 'sheet') { navBack(); return; }
    closeSheetDom();
  }

  function closeSheetDom() {
    $('#sheet').hidden = true;
    $('#sheetBack').hidden = true;
    $('#sheetBody').innerHTML = '';
  }

  function buildStickerSheet(body) {
    const cats = document.createElement('div');
    cats.className = 'sticker-cats';
    STICKER_CATS.forEach((c) => {
      const b = document.createElement('button');
      b.textContent = c;
      b.className = c === sheetTab ? 'on' : '';
      b.onclick = () => {
        sheetTab = c;
        body.innerHTML = '';
        buildStickerSheet(body);
      };
      cats.appendChild(b);
    });
    body.appendChild(cats);
    const grid = document.createElement('div');
    grid.className = 'sticker-grid';
    STICKERS.filter((s) => sheetTab === '전체' || s.cat === sheetTab).forEach((s) => {
      const cell = document.createElement('button');
      cell.className = 'sticker-cell';
      cell.title = s.name;
      cell.innerHTML = s.emoji ? `<span class="emoji">${s.emoji}</span>` : s.svg;
      cell.onclick = () => {
        addSticker(s);
        closeSheet();
      };
      grid.appendChild(cell);
    });
    body.appendChild(grid);
  }

  function buildFontList(host, inSheet) {
    const wrap = document.createElement('div');
    wrap.className = 'font-list';
    FONTS.forEach((f) => {
      const b = document.createElement('button');
      b.className = 'font-item' + (cur && cur.font === f.id ? ' on' : '');
      b.innerHTML = `<span class="fi-sample" style="font-family:'${f.face}',var(--ui)">오늘도 수고했어 ♥<span class="fi-name">${f.name} · ${f.note}</span></span><span class="fi-check">✓</span>`;
      b.onclick = () => {
        if (!cur) return;
        cur.font = f.id;
        paintPaper();
        $$('.font-item', wrap).forEach((x) => x.classList.remove('on'));
        b.classList.add('on');
        toast(f.name + ' 글씨로 바꿨어');
        scheduleSave();
      };
      wrap.appendChild(b);
    });
    host.appendChild(wrap);
    if (inSheet) {
      const row = document.createElement('div');
      row.className = 'font-size-row';
      row.innerHTML = `<span style="font-size:11px;color:var(--ink-3)">글씨 크기</span>
        <input type="range" min="14" max="28" step="1" value="${cur.size}">
        <span class="fs-val">${cur.size}px</span>`;
      const input = row.querySelector('input');
      const val = row.querySelector('.fs-val');
      input.oninput = () => {
        cur.size = +input.value;
        val.textContent = cur.size + 'px';
        paintPaper();
        growText();
        scheduleSave();
      };
      host.appendChild(row);
    }
  }

  /* ── 오늘의 감정 · 날씨 · 활동 · 일상 고르기 ──
     한 날짜에 최대 5개까지 눌러 담고, 누른 즉시 저장해요 */
  const MOOD_MAX = 5;
  const MOOD_SEC_TITLE = { '날씨': '☀️ 오늘 날씨', '감정': '💗 오늘의 감정', '활동': '🍰 활동 · 간식', '일상': '🎬 오늘 한 일' };

  function buildMoodPicker(body) {
    const root = document.createElement('div');
    root.className = 'mp';

    const top = document.createElement('div');
    top.className = 'mp-top';
    const prev = document.createElement('div');
    prev.className = 'mp-prev';
    const acts = document.createElement('div');
    acts.className = 'mp-acts';

    const clear = document.createElement('button');
    clear.className = 'mp-clear';
    clear.textContent = '감정 지우기 ✕';
    clear.onclick = () => {
      if (!moodList(cur).length) { toast('고른 게 아직 없어'); return; }
      cur.moods = [];
      cur.mood = '';
      sync();
      paintMoodChip();
      saveCurrent(false);
      toast('고른 감정·날씨를 모두 지웠어');
    };

    const done = document.createElement('button');
    done.className = 'mp-done';
    done.textContent = '완료 ✓';
    done.onclick = () => closeSheet();

    acts.appendChild(clear);
    acts.appendChild(done);
    top.appendChild(prev);
    top.appendChild(acts);
    root.appendChild(top);

    const cells = [];
    (window.MOOD_GROUPS || ['감정']).forEach((g) => {
      const list = window.MOODS.filter((m) => (m.group || '감정') === g);
      if (!list.length) return;
      const sec = document.createElement('div');
      sec.className = 'mp-sec';
      sec.textContent = MOOD_SEC_TITLE[g] || g;
      root.appendChild(sec);
      const grid = document.createElement('div');
      grid.className = 'mood-grid';
      list.forEach((m) => {
        const b = document.createElement('button');
        b.className = 'mood-cell';
        b.dataset.id = m.id;
        b.innerHTML = `<span class="mc-art">${m.svg}</span><span class="mc-name">${m.name}</span>`;
        b.onclick = () => toggle(m);
        cells.push(b);
        grid.appendChild(b);
      });
      root.appendChild(grid);
    });
    body.appendChild(root);

    function toggle(m) {
      const arr = moodList(cur);
      const at = arr.indexOf(m.id);
      if (at >= 0) {
        arr.splice(at, 1);
      } else {
        if (arr.length >= MOOD_MAX) { toast(`최대 ${MOOD_MAX}개까지 고를 수 있어요`); return; }
        arr.push(m.id);
      }
      cur.moods = arr;
      cur.mood = arr[0] || '';
      sync();
      paintMoodChip();
      /* 700ms 타이머를 기다리지 않고 바로 저장 — 달력·모아보기에 즉시 반영 */
      saveCurrent(false);
      if (at < 0 && arr.length === 1) toast('오늘은 ' + m.name + (m.word ? ' ' + m.word : ''));
    }

    function sync() {
      const arr = moodList(cur);
      cells.forEach((b) => b.classList.toggle('on', arr.indexOf(b.dataset.id) >= 0));
      prev.innerHTML = arr.length
        ? arr.map((id) => `<span class="mp-i">${window.MOOD_BY_ID[id].svg}</span>`).join('') +
          `<span class="mp-cnt">${arr.length}/${MOOD_MAX}</span>`
        : `<span class="mp-empty">날씨 · 기분 · 뭐 했는지 눌러서 골라요 (${MOOD_MAX}개까지)</span>`;
    }
    sync();
  }

  /* 고른 감정을 비우고 저장 — 글·제목·스티커도 비었으면 그날 기록을 지워요 */
  function clearMood() {
    cur.mood = '';
    cur.moods = [];
    paintMoodChip();
    saveCurrent(false);
    closeSheet();
    toast('감정을 지웠어');
  }

  /* ── 노트 모아보기 ─────────────────────────── */
  let calMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1);

  function renderNotes() {
    renderCalendar();
    renderBook();
    renderCards();
    renderCardView();
    applyNotesMode();
  }

  /* ── 공책 모아보기 ────────────────────────────
     일기 제목 · 감정 · 속지 · 스티커 · 사진 · 본문 전체를
     공책 페이지처럼 위아래로 이어 붙여 한 번에 쭉 읽어요 */
  let nbMode = 'card';

  function applyNotesMode() {
    const cv = $('#cardView');
    const bv = $('#bookView');
    const lg = $('#noteGrid');
    const eb = $('#noteEmpty');
    if (cv) cv.style.display = nbMode === 'card' ? 'flex' : 'none';
    if (bv) bv.style.display = nbMode === 'book' ? 'flex' : 'none';
    if (lg) lg.style.display = nbMode === 'list' ? 'flex' : 'none';
    $$('.nb-toggle button').forEach((b) => b.classList.toggle('on', b.dataset.nb === nbMode));
    const total = Object.keys(db.entries).length;
    if (eb) eb.hidden = total > 0 || nbMode !== 'list';
  }

  /* ── 카드 모아보기 (1번 사진 스타일) ────────────
     흰 둥근 카드 위에 그날 고른 감정·날씨·활동 아이콘과
     일기지에 꾸민 스티커·이모지를 나란히 올리고
     날짜 · 제목 · 본문 · 사진을 차례대로 보여줘요 */
  function renderCardView() {
    const host = $('#cardView');
    if (!host) return;
    host.innerHTML = '';
    const y = calMonth.getFullYear();
    const m = calMonth.getMonth();
    const list = Object.keys(db.entries)
      .filter((k) => {
        const d = parseYmd(k);
        return d.getFullYear() === y && d.getMonth() === m;
      })
      .sort((a, b) => b.localeCompare(a));

    if (!list.length) {
      const em = document.createElement('div');
      em.className = 'cv-empty';
      em.innerHTML = `<p>${m + 1}월에 쓴 일기가 아직 없어요 🌱</p><p class="small">달력에서 날짜를 누르면 바로 쓸 수 있어요</p>`;
      host.appendChild(em);
      return;
    }

    const head = document.createElement('div');
    head.className = 'cv-month';
    head.textContent = `${y}년 ${m + 1}월`;
    host.appendChild(head);

    list.forEach((date) => {
      const e = db.entries[date];
      const f = FONT_BY_ID[e.font] || FONTS[0];
      const d = parseYmd(date);
      const items = Array.isArray(e.items) ? e.items : [];
      const photos = items.filter((it) => it.type === 'photo');

      const card = document.createElement('button');
      card.className = 'cv-card';
      card.dataset.date = date;
      card.style.fontFamily = `'${f.face}', var(--ui)`;

      /* 1) 고른 감정·날씨·활동 + 꾸민 스티커·이모지 */
      const icons = moodList(e).map((id) => ({ mood: id }));
      items.forEach((it) => {
        if (it.type === 'photo') return;
        icons.push({ item: it });
      });
      if (icons.length) {
        const row = document.createElement('div');
        row.className = 'cv-icons';
        icons.forEach((o) => {
          const sp = document.createElement('span');
          if (o.mood) {
            sp.className = 'cv-ic';
            sp.innerHTML = window.MOOD_BY_ID[o.mood].svg;
          } else if (o.item.kind === 'emoji') {
            sp.className = 'cv-ic emoji';
            sp.textContent = o.item.emoji || '';
          } else {
            sp.className = 'cv-ic';
            sp.innerHTML = o.item.svg || '';
          }
          row.appendChild(sp);
        });
        card.appendChild(row);
      }

      /* 2) 날짜 */
      const dEl = document.createElement('div');
      dEl.className = 'cv-date';
      dEl.textContent = `${d.getFullYear()}.${pad(d.getMonth() + 1)}.${pad(d.getDate())} ${DAYS[d.getDay()]}요일`;
      card.appendChild(dEl);

      /* 3) 제목 · 본문 */
      const title = (e.title || '').trim();
      if (title) {
        const tEl = document.createElement('div');
        tEl.className = 'cv-title';
        tEl.textContent = title;
        card.appendChild(tEl);
      }
      const body = (e.text || '').trim();
      if (body) {
        const xEl = document.createElement('div');
        xEl.className = 'cv-text';
        xEl.textContent = body;
        card.appendChild(xEl);
      }
      if (!title && !body && !icons.length && !photos.length) {
        const emEl = document.createElement('div');
        emEl.className = 'cv-empty-line';
        emEl.textContent = '이날은 마음만 남겼어요';
        card.appendChild(emEl);
      }

      /* 4) 일기지에 붙인 사진 */
      if (photos.length) {
        const ph = document.createElement('div');
        ph.className = 'cv-photos';
        photos.forEach((it) => {
          const fig = document.createElement('div');
          fig.className = 'cv-photo';
          const img = document.createElement('img');
          img.src = it.src;
          img.alt = '';
          fig.appendChild(img);
          ph.appendChild(fig);
        });
        card.appendChild(ph);
      }

      card.onclick = () => openDate(date);
      host.appendChild(card);
    });

    /* 카드 폭에 맞춰 아이콘 크기를 한 줄에 고르게 맞춰요 */
    requestAnimationFrame(() => {
      host.querySelectorAll('.cv-icons').forEach((row) => {
        const n = row.children.length;
        const card = row.closest('.cv-card');
        if (!n || !card) return;
        const cs = getComputedStyle(card);
        const avail =
          card.clientWidth - parseFloat(cs.paddingLeft || 0) - parseFloat(cs.paddingRight || 0) - 6;
        if (!(avail > 60)) return;
        const s = Math.max(18, Math.min(40, Math.floor((avail - (n - 1) * 6) / n)));
        row.style.setProperty('--cv-ic', s + 'px');
      });
    });
  }

  function bookPage(date, e, W) {
    const p = window.PAPER_BY_ID[e.paper] || window.PAPERS[0];
    const f = FONT_BY_ID[e.font] || FONTS[0];
    const d = parseYmd(date);
    const wk = d.getDay();
    const moods = moodList(e).map((id) => window.MOOD_BY_ID[id]);

    const sheet = document.createElement('div');
    sheet.className = 'bk-sheet';
    sheet.dataset.date = date;
    sheet.setAttribute('role', 'button');
    sheet.style.fontFamily = `'${f.face}', var(--ui)`;

    const paper = document.createElement('div');
    paper.className = 'bk-paper';
    paper.style.color = p.ink || '#544c40';

    const bg = document.createElement('div');
    bg.className = 'bk-bg';
    bg.style.background = p.bg;
    bg.style.backgroundColor = '#fffdf7';
    if (p.frame) bg.style.boxShadow = p.frame;
    paper.appendChild(bg);

    const head = document.createElement('div');
    head.className = 'bk-head';
    const dEl = document.createElement('span');
    dEl.className = 'bk-date' + (wk === 0 ? ' sun' : wk === 6 ? ' sat' : '');
    dEl.textContent = `${d.getMonth() + 1}.${d.getDate()} ${DAYS[wk]}요일`;
    head.appendChild(dEl);
    if (moods.length) {
      const mEl = document.createElement('span');
      mEl.className = 'bk-mood';
      mEl.innerHTML = moods.map((m) => `<i>${m.svg}</i>`).join('');
      head.appendChild(mEl);
    }
    paper.appendChild(head);

    const body = (e.text || '').trim();
    const itemsAll = Array.isArray(e.items) ? e.items : [];
    /* 마음만 남긴 날은 '제목 없는 일기' 대신 감정만 보여 줘요 */
    const title = (e.title || '').trim() || (body || itemsAll.length || !moods.length ? '제목 없는 일기' : '');
    if (title) {
      const tEl = document.createElement('div');
      tEl.className = 'bk-title';
      tEl.textContent = title;
      paper.appendChild(tEl);
    }
    if (body) {
      const xEl = document.createElement('div');
      xEl.className = 'bk-text';
      xEl.textContent = body;
      paper.appendChild(xEl);
    }

    /* 속지 위에 붙인 스티커 · 사진 */
    const items = itemsAll;
    if (items.length) {
      const scale = W / (e.pw || 390);
      const layer = document.createElement('div');
      layer.className = 'bk-layer';
      let maxY = 0;
      items.forEach((it) => {
        const el = document.createElement('div');
        el.className = 'bit';
        el.style.left = (it.x * scale) + 'px';
        el.style.top = (it.y * scale) + 'px';
        el.style.width = (it.w * scale) + 'px';
        el.style.height = (it.h * scale) + 'px';
        el.style.transform = `rotate(${it.rot || 0}deg)`;
        if (it.type === 'photo') el.innerHTML = `<div class="photo-frame"><img src="${it.src}" alt=""></div>`;
        else if (it.kind === 'emoji') el.innerHTML = `<span class="emoji" style="--sz:${it.h * scale}px">${it.emoji}</span>`;
        else el.innerHTML = it.svg || '';
        layer.appendChild(el);
        maxY = Math.max(maxY, (it.y + it.h) * scale);
      });
      paper.appendChild(layer);
      paper.style.minHeight = Math.round(maxY + 22) + 'px';
    } else if (!body) {
      const em = document.createElement('div');
      em.className = 'bk-empty';
      em.textContent = '이날은 글 없이 마음만 남겼어요';
      paper.appendChild(em);
    }

    sheet.appendChild(paper);
    sheet.addEventListener('click', () => openDate(date));
    return sheet;
  }

  function renderBook() {
    const host = $('#bookView');
    if (!host) return;
    host.innerHTML = '';
    const dates = Object.keys(db.entries).sort((a, b) => b.localeCompare(a));
    const W = (host.clientWidth || 0) > 40 ? host.clientWidth : 334;
    let lastMonth = '';
    dates.forEach((date) => {
      const e = db.entries[date];
      const d = parseYmd(date);
      const mk = `${d.getFullYear()}-${d.getMonth()}`;
      if (mk !== lastMonth) {
        lastMonth = mk;
        const div = document.createElement('div');
        div.className = 'bk-div';
        div.innerHTML = `<span>${d.getFullYear()} · ${d.getMonth() + 1}월</span>`;
        host.appendChild(div);
      }
      host.appendChild(bookPage(date, e, W));
    });
  }

  function renderCalendar() {
    const y = calMonth.getFullYear();
    const m = calMonth.getMonth();
    $('#calTitle').textContent = `${y}년 ${m + 1}월`;
    const startIdx = new Date(y, m, 1).getDay();
    const daysIn = new Date(y, m + 1, 0).getDate();
    const prevDays = new Date(y, m, 0).getDate();
    const cells = [];
    for (let i = startIdx - 1; i >= 0; i--) {
      const d = new Date(y, m - 1, prevDays - i);
      cells.push({ n: prevDays - i, date: ymd(d), out: true });
    }
    for (let d = 1; d <= daysIn; d++) cells.push({ n: d, date: ymd(new Date(y, m, d)), out: false });
    let next = 1;
    while (cells.length % 7 !== 0) {
      const d = new Date(y, m + 1, next);
      cells.push({ n: next, date: ymd(d), out: true });
      next++;
    }
    const today = todayStr();
    const grid = $('#calGrid');
    grid.innerHTML = '';
    cells.forEach((c) => {
      const e = db.entries[c.date];
      const wk = parseYmd(c.date).getDay();
      const b = document.createElement('button');
      const cls = ['cal-day'];
      if (c.out) cls.push('out');
      if (wk === 0) cls.push('sun');
      if (wk === 6) cls.push('sat');
      if (c.date === today) cls.push('today');
      if (c.date === curDate && tab === 'write') cls.push('sel');
      const mood = moodList(e)[0] ? window.MOOD_BY_ID[moodList(e)[0]] : null;
      if (mood) cls.push('has');
      b.className = cls.join(' ');
      b.dataset.date = c.date;
      b.innerHTML = `<span class="num">${c.n}</span>${mood ? `<span class="md">${mood.svg}</span>` : ''}`;
      b.onclick = () => {
        openDate(c.date);
        if (!db.entries[c.date]) toast('이날 일기를 새로 써 볼까? ✍️');
      };
      grid.appendChild(b);
    });
  }

  function renderCards() {
    const y = calMonth.getFullYear();
    const m = calMonth.getMonth();
    const list = Object.keys(db.entries)
      .filter((k) => {
        const d = parseYmd(k);
        return d.getFullYear() === y && d.getMonth() === m;
      })
      .sort((a, b) => b.localeCompare(a));

    $('#notesMonthLabel').textContent = `${m + 1}월의 기록 · ${list.length}개`;
    $('#notesTotal').textContent = `전체 ${Object.keys(db.entries).length}개`;
    const grid = $('#noteGrid');
    grid.innerHTML = '';
    $('#noteEmpty').hidden = list.length > 0;

    const DAY_EN = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];

    list.forEach((date) => {
      const e = db.entries[date];
      const f = FONT_BY_ID[e.font] || FONTS[0];
      const mood = moodList(e)[0] ? window.MOOD_BY_ID[moodList(e)[0]] : null;
      const d = parseYmd(date);
      const wk = d.getDay();

      const row = document.createElement('button');
      row.className = 'note-row';
      row.setAttribute('role', 'listitem');

      const dateBox = document.createElement('span');
      dateBox.className = 'nr-date' + (wk === 0 ? ' sun' : wk === 6 ? ' sat' : '');
      const dayEl = document.createElement('span');
      dayEl.className = 'nr-day';
      dayEl.textContent = DAY_EN[wk];
      const numEl = document.createElement('span');
      numEl.className = 'nr-num';
      numEl.textContent = d.getDate();
      dateBox.appendChild(dayEl);
      dateBox.appendChild(numEl);

      const bodyBox = document.createElement('span');
      bodyBox.className = 'nr-body';
      const textBox = document.createElement('span');
      textBox.className = 'nr-text';
      const title = (e.title || '').trim() || (e.text || '').trim().split('\n')[0] || (mood ? '마음만 남긴 날' : '제목 없는 일기');
      const snip = (e.text || '').trim().replace(/\n/g, ' ').slice(0, 90);
      const tEl = document.createElement('span');
      tEl.className = 'nr-title';
      tEl.style.fontFamily = `'${f.face}', var(--ui)`;
      tEl.textContent = title;
      textBox.appendChild(tEl);
      if (snip && snip !== title) {
        const sEl = document.createElement('span');
        sEl.className = 'nr-snip';
        sEl.textContent = snip;
        textBox.appendChild(sEl);
      }
      bodyBox.appendChild(textBox);
      if (mood) {
        const mEl = document.createElement('span');
        mEl.className = 'nr-mood';
        mEl.innerHTML = mood.svg;
        bodyBox.appendChild(mEl);
      }
      row.appendChild(dateBox);
      row.appendChild(bodyBox);

      row.onclick = () => openDate(date);
      grid.appendChild(row);
    });
  }

  /* ── 다꾸 & 글꼴 ──────────────────────────── */
  function renderDecorate() {
    /* ☁️ 클라우드 카드 */
    paintCloudCard();

    /* 글꼴 */
    const fl = $('#fontList');
    fl.innerHTML = '';
    FONTS.forEach((f) => {
      const b = document.createElement('button');
      b.className = 'font-item' + (db.settings.font === f.id ? ' on' : '');
      b.innerHTML = `<span class="fi-sample" style="font-family:'${f.face}',var(--ui)">오늘도 수고했어 ♥<span class="fi-name">${f.name} · ${f.note}</span></span><span class="fi-check">✓</span>`;
      b.onclick = () => {
        db.settings.font = f.id;
        persist();
        applyFont(f);
        if (cur) { cur.font = f.id; paintPaper(); }
        renderDecorate();
        toast(f.name + ' 글씨로 앱 전체를 바꿨어!');
      };
      fl.appendChild(b);
    });

    /* 속지 */
    const pg = $('#paperGrid');
    pg.innerHTML = '';
    window.PAPERS.forEach((p) => {
      const b = document.createElement('button');
      b.className = 'paper-sw' + (db.settings.paper === p.id ? ' on' : '');
      b.style.background = p.bg;
      b.innerHTML = `<span>${esc(p.name)}</span>`;
      b.onclick = () => {
        db.settings.paper = p.id;
        persist();
        if (cur) { cur.paper = p.id; paintPaper(); }
        renderDecorate();
        toast(p.name + ' 속지를 좋아하네!');
      };
      pg.appendChild(b);
    });

    /* 스티커 */
    $('#stickerCount').textContent = `(${STICKERS.length}종)`;
    const cats = $('#stickerCats');
    cats.innerHTML = '';
    STICKER_CATS.forEach((c) => {
      const b = document.createElement('button');
      b.textContent = c;
      b.className = c === sheetTab ? 'on' : '';
      b.onclick = () => { sheetTab = c; renderDecorate(); };
      cats.appendChild(b);
    });
    const sg = $('#stickerGrid');
    sg.innerHTML = '';
    STICKERS.filter((s) => sheetTab === '전체' || s.cat === sheetTab).forEach((s) => {
      const cell = document.createElement('div');
      cell.className = 'sticker-cell';
      cell.title = s.name;
      cell.innerHTML = s.emoji ? `<span class="emoji">${s.emoji}</span>` : s.svg;
      sg.appendChild(cell);
    });

    /* 잠금 */
    $('#lockToggle').checked = !!db.settings.lock;

    /* 저장 공간 */
    let raw = '';
    try { raw = localStorage.getItem(KEY) || ''; } catch (e) {}
    const photos = Object.values(db.entries).reduce((n, e) => n + (e.items || []).filter((i) => i.type === 'photo').length, 0);
    $('#storageNote').textContent = `일기 ${Object.keys(db.entries).length}개 · 사진 ${photos}장 · 저장 공간 ${bytes(raw.length * 2)} 사용 중`;

    /* 아이디어 */
    const il = $('#ideaList');
    il.innerHTML = '';
    (db.ideas || []).forEach((idea, idx) => {
      const li = document.createElement('li');
      li.innerHTML = `<span>🌱 ${esc(idea)}</span><button aria-label="지우기">✕</button>`;
      li.querySelector('button').onclick = () => {
        db.ideas.splice(idx, 1);
        persist();
        renderDecorate();
      };
      il.appendChild(li);
    });
  }

  /* ── 준비 중 화면 그림 ────────────────────── */
  function paintSoon() {
    $('#soonArt1').innerHTML = `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
      <rect x="10" y="12" width="80" height="76" rx="8" fill="#fffdf7" stroke="#dcd2bd" stroke-width="4"/>
      <rect x="20" y="22" width="60" height="56" rx="4" fill="#f6f7ee"/>
      <text x="50" y="58" text-anchor="middle" font-size="26" fill="#c2d4a4" font-family="sans-serif">?</text></svg>`;
    $('#soonArt2').innerHTML = `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
      <path d="M28 62h44l-7 30c-1 6-29 6-30 0z" fill="#f9dcd6" stroke="#eebdb2" stroke-width="3"/>
      <path d="M50 62c-16-8-20-24-14-36 14 4 20 22 14 36z" fill="#bfd3a0"/>
      <path d="M50 62c14-6 20-20 16-32-14 2-20 18-16 32z" fill="#a9c085"/>
      <circle cx="50" cy="52" r="4" fill="#f6d79c"/></svg>`;
  }

  /* ── 토스트 ───────────────────────────────── */
  let toastT = null;
  function toast(msg) {
    const t = $('#toast');
    t.textContent = msg;
    t.hidden = false;
    clearTimeout(toastT);
    toastT = setTimeout(() => { t.hidden = true; }, 1700);
  }

  /* ── 백업 ─────────────────────────────────── */
  function exportBackup() {
    const data = { app: 'hayoon-diary', version: 1, exportedAt: new Date().toISOString(), settings: db.settings, ideas: db.ideas, entries: db.entries };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    const d = new Date();
    a.href = URL.createObjectURL(blob);
    a.download = `하윤이의비밀일기-${ymd(d)}.json`;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
    toast('백업 파일을 만들었어! 💾');
  }

  function importBackup(file) {
    const fr = new FileReader();
    fr.onload = () => {
      try {
        const data = JSON.parse(fr.result);
        const inc = data.entries || {};
        const keys = Object.keys(inc).filter((k) => /^\d{4}-\d{2}-\d{2}$/.test(k));
        if (!keys.length) { toast('일기가 들어 있지 않은 파일이에요'); return; }
        if (!confirm(`${keys.length}개의 일기를 가져올까? 지금 있는 일기와 합쳐져.`)) return;
        let added = 0, updated = 0;
        keys.forEach((k) => {
          const ex = db.entries[k];
          if (!ex) { db.entries[k] = inc[k]; added++; }
          else if ((inc[k].updatedAt || 0) > (ex.updatedAt || 0)) { db.entries[k] = inc[k]; updated++; }
        });
        keys.forEach((k) => { if (db.gone[k]) delete db.gone[k]; });
        persist();
        cloudTouched();
        renderNotes();
        renderDecorate();
        toast(`${added}개 추가 · ${updated}개 갱신했어!`);
      } catch (e) {
        toast('파일을 읽을 수 없어요');
      }
    };
    fr.readAsText(file);
  }

  /* ── ☁️ 클라우드 동기화 ─────────────────────────
     · 로그인한 사람만 읽고 쓸 수 있는 Firebase 실시간 DB의 잎 경로 하나에만 일기를 둬요.
     · 이 폰(localStorage)이 늘 기준이고, 클라우드는 두 폰을 이어 주는 다리예요.
     · 날짜마다 updatedAt이 더 새로운 쪽을 남기고, 지운 날짜는 db.gone 에 시각을 남겨
       다른 폰에 있던 옛 일기가 되살아나지 않게 해요.
     · 클라우드에서 받은 내용은 이 폰에만 적고(persist) 다시 올리지 않아요(무한 반복 방지). */
  const CLOUD = {
    config: {
      apiKey: 'AIzaSyDKviQMHHcZiBCHKH_G8YqHWSEZj_NrE2o',
      authDomain: 'family-dashboard-782e7.firebaseapp.com',
      databaseURL: 'https://family-dashboard-782e7-default-rtdb.asia-southeast1.firebasedatabase.app',
      projectId: 'family-dashboard-782e7',
      storageBucket: 'family-dashboard-782e7.firebasestorage.app',
      messagingSenderId: '530235893435',
      appId: '1:530235893435:web:a5f2030bc6310f1933eb9e',
    },
    /* 가족 데이터(homes/<가족 ID>) 아래 일기 전용 잎 — 다른 앱의 잎과 겹치지 않아요 */
    PATH: 'homes/6013b071e038aa90/diary/hayoon_diary_v1',
    ACCOUNT: 'ourhome@family.local',
    SDK: {
      app: 'https://www.gstatic.com/firebasejs/10.14.1/firebase-app-compat.js',
      auth: 'https://www.gstatic.com/firebasejs/10.14.1/firebase-auth-compat.js',
      db: 'https://www.gstatic.com/firebasejs/10.14.1/firebase-database-compat.js',
    },
  };

  const cloud = {
    state: 'off',            /* off · connecting · live · offline · signedout · error */
    msg: '',
    busy: false,
    app: null,
    auth: null,
    ref: null,
    uid: null,
    bound: false,
    initing: null,
    email: CLOUD.ACCOUNT,
    remote: { entries: {}, gone: {} },
    pushT: null,
    lastSync: 0,
  };

  function cloudOn() {
    try { return localStorage.getItem(CLOUD_FLAG) === '1'; } catch (e) { return false; }
  }
  function cloudFlag(on) {
    try { on ? localStorage.setItem(CLOUD_FLAG, '1') : localStorage.removeItem(CLOUD_FLAG); } catch (e) {}
  }
  function cloudLoad(src) {
    return new Promise((res, rej) => {
      if (document.querySelector('script[src="' + src + '"]')) return res();
      const s = document.createElement('script');
      s.src = src;
      s.async = true;
      s.onload = () => res();
      s.onerror = () => rej(new Error('sdk'));
      document.head.appendChild(s);
    });
  }

  function cloudInit() {
    if (cloud.initing) return cloud.initing;
    cloud.state = 'connecting';
    cloud.msg = '';
    paintCloudCard();
    cloud.initing = cloudLoad(CLOUD.SDK.app)
      .then(() => cloudLoad(CLOUD.SDK.auth))
      .then(() => {
        let app = null;
        (firebase.apps || []).forEach((a) => { if (a.name === 'hayoonDiary') app = a; });
        /* 같은 주소(github.io)의 가계부·대시보드와 로그인 자리가 섞이지 않도록
           이 앱만의 이름(hayoonDiary)으로 붙여요. */
        if (!app) app = firebase.initializeApp(CLOUD.config, 'hayoonDiary');
        cloud.app = app;
        cloud.auth = app.auth();
        return cloud.auth.setPersistence(firebase.auth.Auth.Persistence.LOCAL).catch(() => {});
      })
      .then(() => cloudLoad(CLOUD.SDK.db))
      .then(() => new Promise((res) => {
        let first = true;
        cloud.auth.onAuthStateChanged((u) => {
          cloudUser(u);
          if (first) { first = false; res(); }
        });
      }))
      .catch(() => {
        cloud.initing = null;
        cloud.state = 'error';
        cloud.msg = '서버에 연결하지 못했어요 · 인터넷을 확인해 주세요';
        paintCloudCard();
        paintCloudChrome();
      });
    return cloud.initing;
  }

  function cloudUser(u) {
    if (!u) {
      cloudDetach();
      cloud.state = 'signedout';
      paintCloudCard();
      paintCloudChrome();
      return;
    }
    cloud.email = u.email || CLOUD.ACCOUNT;
    cloudFlag(true);
    if (cloud.bound && cloud.uid === u.uid) return;
    cloud.uid = u.uid;
    cloud.state = 'connecting';
    cloud.msg = '';
    cloud.ref = cloud.app.database().ref(CLOUD.PATH);
    paintCloudCard();
    paintCloudChrome();
    /* 로그인한 뒤 처음 한 번 — 클라우드 일기와 이 폰 일기를 날짜별로 견줘 합쳐요 */
    cloud.ref.once('value').then((snap) => {
      cloud.remote = cloudRemote(snap.val());
      const changed = cloudMerge(cloud.remote);
      if (changed) persist();
      cloudBindRealtime();
      cloudPushNow();                 /* 이 폰에만 있던 일기는 클라우드로 */
      refreshAfterCloudSync(changed);
    }).catch(() => {
      cloud.state = 'error';
      cloud.msg = '일기를 불러오지 못했어요 · 잠시 뒤 다시 해 주세요';
      paintCloudCard();
      paintCloudChrome();
    });
  }

  function cloudDetach() {
    if (cloud.ref) { try { cloud.ref.off(); } catch (e) {} }
    cloud.ref = null;
    cloud.uid = null;
    cloud.bound = false;
    cloud.remote = { entries: {}, gone: {} };
    cloud.lastSync = 0;
  }

  function cloudBindRealtime() {
    if (!cloud.ref || cloud.bound) return;
    cloud.bound = true;
    cloud.ref.on('value', (snap) => {
      const rem = cloudRemote(snap.val());
      const changed = cloudMerge(rem);
      cloud.remote = rem;
      cloud.lastSync = Date.now();
      if (cloud.state !== 'live') cloud.state = 'live';
      if (changed) persist();
      refreshAfterCloudSync(changed);
    }, () => {
      cloud.state = 'offline';
      paintCloudCard();
      paintCloudChrome();
    });
  }

  /* 클라우드에 있는 모양 → { entries:{날짜:일기}, gone:{날짜:시각} } */
  function cloudRemote(v) {
    const out = { entries: {}, gone: {} };
    if (!v || typeof v !== 'object') return out;
    if (v.entries && typeof v.entries === 'object') {
      Object.keys(v.entries).forEach((d) => {
        const e = v.entries[d];
        if (/^\d{4}-\d{2}-\d{2}$/.test(d) && e && typeof e === 'object') out.entries[d] = e;
      });
    }
    if (v.gone && typeof v.gone === 'object') {
      Object.keys(v.gone).forEach((d) => {
        if (/^\d{4}-\d{2}-\d{2}$/.test(d)) out.gone[d] = +v.gone[d] || 0;
      });
    }
    return out;
  }

  /* 한 날짜의 상태 — 살아 있는 일기(k:'e') 또는 지운 기록(k:'g')과 그 시각 */
  function cloudRecord(entries, gone, d) {
    const e = entries ? entries[d] : null;
    const g = gone ? +gone[d] || 0 : 0;
    const et = e ? (+e.updatedAt || +e.createdAt || 0) : 0;
    if (!e && !g) return null;
    if (e && et >= g) return { k: 'e', at: et, e };
    return { k: 'g', at: g };
  }

  function cloudWinner(a, b) {
    if (!a && !b) return 'same';
    if (!b) return 'local';
    if (!a) return 'remote';
    if (a.k === 'e' && b.k === 'e' && JSON.stringify(a.e) === JSON.stringify(b.e)) return 'same';
    if (a.at === b.at) return 'remote';   /* 같은 시각이면 클라우드를 따라 둘이 같은 곳으로 모여요 */
    return a.at > b.at ? 'local' : 'remote';
  }

  /* 클라우드 내용을 이 폰에 합쳐요. 바뀐 날짜 배열을 돌려줘요(없으면 null) */
  function cloudMerge(rem) {
    if (!db.gone) db.gone = {};
    const touched = [];
    const dates = new Set(
      Object.keys(db.entries).concat(Object.keys(db.gone), Object.keys(rem.entries), Object.keys(rem.gone))
    );
    dates.forEach((d) => {
      const loc = cloudRecord(db.entries, db.gone, d);
      const r = cloudRecord(rem.entries, rem.gone, d);
      if (cloudWinner(loc, r) !== 'remote') return;
      if (r.k === 'e') {
        if (JSON.stringify(db.entries[d]) !== JSON.stringify(r.e)) touched.push(d);
        db.entries[d] = JSON.parse(JSON.stringify(r.e));
        if (db.gone[d]) delete db.gone[d];
      } else {
        if (db.entries[d]) touched.push(d);
        delete db.entries[d];
        db.gone[d] = r.at;
      }
    });
    return touched.length ? touched : null;
  }

  /* 이 폰에만 있는(더 새로운) 날짜만 클라우드로 올려요 */
  function cloudPushNow() {
    if (!cloud.ref) return Promise.resolve(false);
    if (!db.gone) db.gone = {};
    const dates = new Set(
      Object.keys(db.entries).concat(Object.keys(db.gone), Object.keys(cloud.remote.entries), Object.keys(cloud.remote.gone))
    );
    const paths = {};
    const sent = [];
    dates.forEach((d) => {
      const loc = cloudRecord(db.entries, db.gone, d);
      const r = cloudRecord(cloud.remote.entries, cloud.remote.gone, d);
      if (cloudWinner(loc, r) !== 'local') return;
      if (loc.k === 'e') paths['entries/' + d] = loc.e;
      else { paths['entries/' + d] = null; paths['gone/' + d] = loc.at; }
      sent.push([d, loc]);
    });
    if (!sent.length) return Promise.resolve(true);
    paths['meta'] = { v: 1, updatedAt: Date.now() };
    return cloud.ref.update(paths).then(() => {
      sent.forEach(([d, loc]) => {
        if (loc.k === 'e') { cloud.remote.entries[d] = loc.e; if (cloud.remote.gone[d]) delete cloud.remote.gone[d]; }
        else { delete cloud.remote.entries[d]; cloud.remote.gone[d] = loc.at; }
      });
      cloud.state = 'live';
      cloud.lastSync = Date.now();
      paintCloudCard();
      paintCloudChrome();
      return true;
    }).catch(() => {
      cloud.state = 'offline';
      paintCloudCard();
      paintCloudChrome();
      return false;
    });
  }

  /* 일기를 저장할 때마다 1초 뒤 한 번만 올려요 */
  function cloudTouched() {
    if (!cloud.ref) return;
    clearTimeout(cloud.pushT);
    cloud.pushT = setTimeout(() => { cloudPushNow(); }, 1000);
  }

  async function cloudSyncNow() {
    if (!cloud.ref) return;
    try {
      const snap = await cloud.ref.once('value');
      const rem = cloudRemote(snap.val());
      const changed = cloudMerge(rem);
      cloud.remote = rem;
      if (changed) persist();
      await cloudPushNow();
      cloud.lastSync = Date.now();
      refreshAfterCloudSync(changed);
      toast('☁️ 방금 맞췄어!');
    } catch (e) {
      toast('지금은 맞추지 못했어요 · 연결을 볼까?');
    }
  }

  function cloudErr(e) {
    const c = ((e && e.code) || '') + ' ' + ((e && e.message) || '');
    if (c.indexOf('wrong-password') >= 0 || c.indexOf('invalid-credential') >= 0 || c.indexOf('invalid-login') >= 0) return '비밀번호가 맞지 않아요';
    if (c.indexOf('user-not-found') >= 0) return '등록된 이메일이 아니에요';
    if (c.indexOf('invalid-email') >= 0) return '이메일 모양을 확인해 주세요';
    if (c.indexOf('too-many-requests') >= 0) return '조금 뒤에 다시 해 주세요';
    if (c.indexOf('network') >= 0) return '인터넷 연결을 확인해 주세요';
    if (c.indexOf('sdk') >= 0) return '서버에 연결하지 못했어요 · 잠시 뒤 다시 해 주세요';
    return '로그인하지 못했어요 · 다시 해 보아요';
  }

  function cloudSignIn() {
    if (cloud.busy) return;
    const em = ($('#cloudEmail') && $('#cloudEmail').value.trim()) || CLOUD.ACCOUNT;
    const pw = ($('#cloudPw') && $('#cloudPw').value) || '';
    if (!pw) { cloud.msg = '비밀번호를 넣어 주세요'; paintCloudCard(); return; }
    cloud.busy = true;
    cloud.msg = '';
    paintCloudCard();
    cloudInit().then(() => {
      if (!cloud.auth) throw new Error('sdk');
      return cloud.auth.signInWithEmailAndPassword(em, pw);
    }).then(() => {
      cloud.busy = false;
      const p = $('#cloudPw');
      if (p) p.value = '';
      toast('☁️ 클라우드와 이어졌어!');
    }).catch((e) => {
      cloud.busy = false;
      cloud.msg = cloudErr(e);
      if (cloud.state !== 'live') cloud.state = cloud.state === 'error' ? 'error' : 'signedout';
      paintCloudCard();
    });
  }

  function cloudSignOut() {
    if (!cloud.auth) { cloud.state = 'signedout'; paintCloudCard(); return; }
    if (!confirm('클라우드 연결을 끊을까?\n이 폰에 있는 일기는 그대로 남아 있어.')) return;
    cloud.auth.signOut().then(() => {
      cloudFlag(false);
      cloudDetach();
      cloud.state = 'signedout';
      cloud.msg = '';
      paintCloudCard();
      paintCloudChrome();
      toast('클라우드 연결을 끊었어');
    }).catch(() => toast('지금은 끊지 못했어요'));
  }

  const two = (n) => String(n).padStart(2, '0');
  function cloudTime(ts) {
    const d = new Date(ts);
    return `${two(d.getHours())}:${two(d.getMinutes())}`;
  }

  function paintCloudCard() {
    const box = $('#cloudBody');
    if (!box) return;
    const st = cloud.state;
    const joined = st === 'live' || st === 'connecting' || st === 'offline';
    let html = '';
    if (joined) {
      const badge = st === 'live' ? '동기화 켜짐' : st === 'connecting' ? '연결하는 중…' : '연결이 잠시 끊겼어요';
      const when = cloud.lastSync && st !== 'connecting' ? ` · 마지막 ${cloudTime(cloud.lastSync)}` : '';
      html =
        `<p class="cl-state ${st}"><span class="cl-dot"></span>${badge}${when}</p>` +
        `<p class="card-sub">이 폰과 클라우드 일기를 날짜별로 맞췄어요. 새로 쓴 일기는 저절로 올라가요.</p>` +
        `<p class="cl-acct">${esc(cloud.email)}</p>` +
        `<div class="two-btn"><button class="wide-btn" id="cloudSync">지금 동기화</button>` +
        `<button class="wide-btn ghost" id="cloudOut">로그아웃</button></div>`;
    } else if (st === 'error') {
      html =
        `<p class="cl-state err">${esc(cloud.msg || '연결하지 못했어요')}</p>` +
        `<p class="card-sub">인터넷이 되는 곳에서 다시 해 보아요. 연결하지 않아도 일기는 이 폰에 그대로 저장돼요.</p>` +
        `<button class="wide-btn" id="cloudRetry">다시 해 보기</button>`;
    } else {
      html =
        `<p class="card-sub">한 번만 로그인하면 윤이 폰과 엄마 폰에 같은 일기가 보여요. 로그인하지 않아도 이 폰 일기는 그대로 쓸 수 있어요.</p>` +
        `<div class="cl-form"><input id="cloudEmail" type="email" inputmode="email" autocomplete="username" value="${esc(cloud.email || CLOUD.ACCOUNT)}" placeholder="이메일">` +
        `<input id="cloudPw" type="password" autocomplete="current-password" placeholder="비밀번호"></div>` +
        `<button class="wide-btn" id="cloudIn"${cloud.busy ? ' disabled' : ''}>${cloud.busy ? '로그인하는 중…' : '☁️ 로그인'}</button>` +
        `<p class="card-note">우리 가족 클라우드 계정으로 로그인해요. 비밀번호는 앱에 저장하지 않고, 로그인한 상태만 기억해요.</p>`;
      if (cloud.msg) html += `<p class="cl-msg">${esc(cloud.msg)}</p>`;
    }
    box.innerHTML = html;
    const on = (id, fn) => { const b = $('#' + id); if (b) b.addEventListener('click', fn); };
    on('cloudIn', cloudSignIn);
    on('cloudRetry', () => { cloud.state = 'off'; cloud.msg = ''; cloudInit(); });
    on('cloudSync', cloudSyncNow);
    on('cloudOut', cloudSignOut);
    const pw = $('#cloudPw');
    if (pw) pw.addEventListener('keydown', (e) => { if (e.key === 'Enter') cloudSignIn(); });
  }

  /* 잠금 화면·거실·다꾸 아래 안내 문구와 첫 화면 배너를 지금 상태에 맞춰요 */
  function paintCloudChrome() {
    const joined = cloud.state === 'live' || cloud.state === 'connecting' || cloud.state === 'offline';
    const foot = joined ? '☁️ 클라우드와 이어져 있어요 · 다른 폰에서도 볼 수 있어요' : '일기는 이 폰 안에만 저장돼요 🔒';
    const hf = $('#homeFoot');
    if (hf) hf.textContent = foot;
    const df = $('#decoFoot');
    if (df) df.textContent = '하윤이의 비밀 일기 · ' + foot;
    const ln = $('#lockNote');
    if (ln) ln.textContent = joined ? '일기는 이 폰과 우리 가족 클라우드에만 저장돼요 🔒' : '일기는 이 폰 안에만 저장돼요 🔒';
    const hb = $('#homeCloud');
    if (hb) hb.hidden = joined;
  }

  function refreshAfterCloudSync(touched) {
    if (view === 'home') paintHome();
    else if (view === 'diary') {
      if (tab === 'notes') renderNotes();
      else if (tab === 'decorate') renderDecorate();
      else if (touched && touched.indexOf(curDate) >= 0) cloudRefreshEditor();
    }
    paintCloudCard();
    paintCloudChrome();
  }

  /* 지금 열어 둔 날짜가 다른 폰에서 바뀌었을 때 — 방금까지 쓰고 있었으면 건드리지 않아요 */
  function cloudRefreshEditor() {
    if (!cur) return;
    if (Date.now() - lastEditAt < 2500) return;
    const src = db.entries[curDate];
    cur = src ? JSON.parse(JSON.stringify(src)) : entryTemplate(curDate);
    if (!Array.isArray(cur.items)) cur.items = [];
    cur.moods = moodList(cur);
    if (!cur.mood && cur.moods.length) cur.mood = cur.moods[0];
    paintPaper();
  }

  /* ── 이벤트 연결 ──────────────────────────── */
  function bind() {
    /* 잠금 키패드 */
    $('#keypad').addEventListener('click', (e) => {
      const k = e.target.dataset ? e.target.dataset.k : null;
      if (!k) return;
      if (k === 'del') lockEntered = lockEntered.slice(0, -1);
      else if (k === 'reset') lockEntered = '';
      else if (lockEntered.length < 4) lockEntered += k;
      paintDots();
      if (lockEntered.length === 4) setTimeout(handlePinComplete, 130);
    });

    $('#lockNow').addEventListener('click', () => {
      flushSave();
      resetNavToBase();
      startLock(db.settings.pin ? 'unlock' : 'setup1');
    });

    /* 탭 · 뒤로 · 거실 */
    $$('.tab').forEach((b) =>
      b.addEventListener('click', () => {
        if (b.dataset.tab === 'home') {
          flushSave();
          if (navStack.length > 1) navBack();
          else { navReplace({ v: 'home' }); }
          return;
        }
        openTab(b.dataset.tab);
      })
    );

    /* 거실 카드 · 오늘 일기 · 이번 달 */
    $('#homeCta').addEventListener('click', enterDiary);
    $('#homeLock').addEventListener('click', () => {
      flushSave();
      resetNavToBase();
      startLock(db.settings.pin ? 'unlock' : 'setup1');
    });
    $('#homeMonthGo').addEventListener('click', () => {
      openTab('notes');
    });
    $('#homeCloud').addEventListener('click', () => {
      openTab('decorate');
      const card = $('#cloudCard');
      if (card) setTimeout(() => card.scrollIntoView({ block: 'start', behavior: 'smooth' }), 80);
    });

    /* 카드 보기 ↔ 공책 보기 ↔ 간단 목록 */
    $$('.nb-toggle button').forEach((b) =>
      b.addEventListener('click', () => {
        nbMode = b.dataset.nb || 'card';
        applyNotesMode();
        if (nbMode === 'book') renderBook();
        else if (nbMode === 'card') renderCardView();
      })
    );
    document.addEventListener('click', (e) => {
      const back = e.target.closest('[data-go]');
      if (back && back.dataset.go === 'home') {
        flushSave();
        navBack();
      }
    });

    /* 일기 입력 */
    const titleI = $('#titleInput');
    const textI = $('#diaryText');
    titleI.addEventListener('input', () => { cur.title = titleI.value; scheduleSave(); });
    textI.addEventListener('input', () => { cur.text = textI.value; growText(); scheduleSave(); });
    $('#paperScroll').addEventListener('pointerdown', (e) => {
      if (!e.target.closest('.item')) deselect();
    });

    $('#saveBtn').addEventListener('click', () => { saveCurrent(true); growText(); });
    $('#photoBtn').addEventListener('click', () => {
      const inp = document.createElement('input');
      inp.type = 'file';
      inp.accept = 'image/*';
      inp.onchange = () => { if (inp.files && inp.files[0]) addPhoto(inp.files[0]); };
      inp.click();
    });

    $$('.tool[data-sheet]').forEach((b) => b.addEventListener('click', () => openSheet(b.dataset.sheet)));
    $('#moodChip').addEventListener('click', () => openSheet('mood'));
    $('#sheetClose').addEventListener('click', closeSheet);
    $('#sheetBack').addEventListener('click', closeSheet);

    /* 노트 달력 */
    $('#calPrev').addEventListener('click', () => { calMonth = new Date(calMonth.getFullYear(), calMonth.getMonth() - 1, 1); renderNotes(); });
    $('#calNext').addEventListener('click', () => { calMonth = new Date(calMonth.getFullYear(), calMonth.getMonth() + 1, 1); renderNotes(); });

    /* 다꾸 설정 */
    $('#lockToggle').addEventListener('change', (e) => {
      if (e.target.checked && !db.settings.pin) { startLock('setup1'); return; }
      db.settings.lock = e.target.checked;
      persist();
      toast(db.settings.lock ? '잠금을 켰어 🔒' : '잠금을 껐어');
    });
    $('#changePinBtn').addEventListener('click', () => startLock(db.settings.pin ? 'change1' : 'setup1'));
    $('#exportBtn').addEventListener('click', exportBackup);
    $('#importBtn').addEventListener('click', () => $('#importFile').click());
    $('#importFile').addEventListener('change', (e) => {
      if (e.target.files && e.target.files[0]) importBackup(e.target.files[0]);
      e.target.value = '';
    });
    $('#openSoon').addEventListener('click', goSoon);
    $('#ideaAdd').addEventListener('click', () => {
      const v = $('#ideaInput').value.trim();
      if (!v) return;
      db.ideas.push(v);
      $('#ideaInput').value = '';
      persist();
      renderDecorate();
      toast('적어 뒀어! 🌱');
    });
    $('#ideaInput').addEventListener('keydown', (e) => { if (e.key === 'Enter') $('#ideaAdd').click(); });

    /* 자동 잠금 */
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        flushSave();
        hiddenAt = Date.now();
      } else if (hiddenAt && Date.now() - hiddenAt > 90000 && db.settings.lock) {
        startLock('unlock');
      }
    });

    window.addEventListener('resize', growText);
  }

  /* ── 시작 ─────────────────────────────────── */
  function boot() {
    db = loadDB();
    applyFont(FONT_BY_ID[db.settings.font] || FONTS[0]);
    $('#roomWrap').innerHTML = window.renderRoom();

    /* 뒤로가기 스택의 바닥: 거실(1칸) + 한 번 더 막이 */
    history.replaceState({ d: 1 }, '');
    history.pushState({ d: 1, guard: true }, '');

    $('#roomWrap').addEventListener('click', (e) => {
      const tap = e.target.closest('.tap');
      if (!tap) return;
      if (tap.dataset.go === 'diary') {
        enterDiary();
      } else {
        showBubble(tap.dataset.bub || 'bub1');
      }
    });

    paintHome();
    paintSoon();
    paintCloudCard();
    paintCloudChrome();
    bind();
    bindItems();

    if (!db.settings.pin) startLock('setup1');
    else if (db.settings.lock) startLock('unlock');
    else unlockApp();

    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('sw.js').catch(() => {});
    }

    /* 지난번에 클라우드를 켜 둔 폰이면, 화면을 먼저 띄운 뒤 조용히 이어 붙어요 */
    if (cloudOn()) setTimeout(() => { if (!cloud.initing && !cloud.ref) cloudInit(); }, 900);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();

/* ============================================================
   오늘의 감정 캐릭터 9종 — 몽글몽글 크레용 파스텔 느낌의 자체 제작 SVG
   감정 선택기 · 다꾸 스티커 · 달력 도장에 모두 같은 그림을 써요.
   그라데이션은 한 곳(숨은 defs)에만 두어 여러 번 그려도 똑같이 보여요.
   ============================================================ */
(function () {
  const FACE = '#4b4136';

  /* ── 그라데이션 정의 (한 번만 문서에 붙임) ── */
  const GRADS = {
    joy: ['#FFE79B', '#F9C544'],
    happy: ['#FFC9DD', '#F58FB4'],
    proud: ['#FFD3A8', '#F79B52'],
    tired: ['#EEECE5', '#CFCBC1'],
    sad: ['#B9E1F6', '#79BDE5'],
    angry: ['#FF9A88', '#EE5A44'],
    anxious: ['#D9CEF2', '#B9A6E2'],
    gloomy: ['#D2CEC7', '#A29E95'],
    calm: ['#DCEDC3', '#B5D08F'],
  };
  const DEFS = Object.keys(GRADS)
    .map(
      (k) =>
        `<linearGradient id="mg-${k}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${GRADS[k][0]}"/><stop offset="1" stop-color="${GRADS[k][1]}"/></linearGradient>`
    )
    .join('');

  if (typeof document !== 'undefined') {
    const holder = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    holder.setAttribute('id', 'moodDefs');
    holder.setAttribute('width', '0');
    holder.setAttribute('height', '0');
    holder.setAttribute('aria-hidden', 'true');
    holder.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
    holder.innerHTML = '<defs>' + DEFS + '</defs>';
    document.body.appendChild(holder);
  }

  /* 구름 몽글 몸통 (가로 12~108, 세로 34~90) */
  const cloud = (fill) => `
    <g fill="url(#mg-${fill})">
      <ellipse cx="34" cy="70" rx="24" ry="19"/>
      <ellipse cx="60" cy="61" rx="27" ry="25"/>
      <ellipse cx="87" cy="70" rx="23" ry="19"/>
      <rect x="13" y="66" width="95" height="21" rx="10.5"/>
    </g>`;
  const blob = (fill) =>
    `<path d="M60 24c22 0 38 14 38 33s-16 35-38 35S22 76 22 57s16-33 38-33z" fill="url(#mg-${fill})"/>`;
  const cheeks = `
    <ellipse cx="34" cy="68" rx="7" ry="4.4" fill="#e98a76" opacity=".38"/>
    <ellipse cx="86" cy="68" rx="7" ry="4.4" fill="#e98a76" opacity=".38"/>`;

  const svg = (body) => `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" class="mood-svg">${body}</svg>`;

  const MOODS = [
    {
      id: 'joy', name: '기쁨', word: '>‿<', color: '#FBCB4F', soft: '#FDF0C8',
      svg: svg(blob('joy') + `
        <path d="M38 51l9 7-9 7" stroke="${FACE}" stroke-width="4.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M82 51l-9 7 9 7" stroke="${FACE}" stroke-width="4.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M50 71c3 9 17 9 20 0" stroke="${FACE}" stroke-width="4.6" fill="none" stroke-linecap="round"/>
        ${cheeks}`),
    },
    {
      id: 'happy', name: '행복', word: '♥', color: '#F8A7C4', soft: '#FDE3EE',
      svg: svg(cloud('happy') + `
        <path d="M41 58c3-6 9-6 12 0" stroke="${FACE}" stroke-width="4.4" fill="none" stroke-linecap="round"/>
        <path d="M67 58c3-6 9-6 12 0" stroke="${FACE}" stroke-width="4.4" fill="none" stroke-linecap="round"/>
        <path d="M52 70c4 6 12 6 16 0" stroke="${FACE}" stroke-width="4.4" fill="none" stroke-linecap="round"/>
        ${cheeks}
        <path d="M96 22c3-4 9-2 9 3 0 5-6 9-9 11-3-2-9-6-9-11 0-5 6-7 9-3z" fill="#F27E9F" opacity=".92"/>`),
    },
    {
      id: 'proud', name: '뿌듯', word: '✧', color: '#FBB271', soft: '#FDE6CE',
      svg: svg(cloud('proud') + `
        <path d="M41 59c4-4 10-4 13 0" stroke="${FACE}" stroke-width="4.2" fill="none" stroke-linecap="round"/>
        <path d="M66 59c4-4 10-4 13 0" stroke="${FACE}" stroke-width="4.2" fill="none" stroke-linecap="round"/>
        <path d="M53 71c4 5 10 5 14 0" stroke="${FACE}" stroke-width="4.2" fill="none" stroke-linecap="round"/>
        ${cheeks}
        <path d="M22 28l2 6 6 2-6 2-2 6-2-6-6-2 6-2z" fill="#FFF3D8"/>
        <path d="M100 50l1.5 4.5 4.5 1.5-4.5 1.5-1.5 4.5-1.5-4.5-4.5-1.5 4.5-1.5z" fill="#FFF3D8"/>`),
    },
    {
      id: 'tired', name: '피곤', word: 'zZ', color: '#DCD8CF', soft: '#EFEDE7',
      svg: svg(`
        <g fill="url(#mg-tired)">
          <ellipse cx="40" cy="66" rx="26" ry="17"/>
          <ellipse cx="78" cy="66" rx="26" ry="17"/>
          <rect x="16" y="62" width="88" height="20" rx="10"/>
        </g>
        <path d="M38 60h12" stroke="${FACE}" stroke-width="4.2" stroke-linecap="round"/>
        <path d="M70 60h12" stroke="${FACE}" stroke-width="4.2" stroke-linecap="round"/>
        <ellipse cx="60" cy="74" rx="5" ry="4" fill="${FACE}" opacity=".85"/>
        <text x="92" y="36" font-size="17" font-family="sans-serif" fill="#a9a498" font-weight="700">z</text>
        <text x="104" y="24" font-size="12" font-family="sans-serif" fill="#bdb8ac">z</text>`),
    },
    {
      id: 'sad', name: '슬픔', word: 'ㅠ', color: '#87C6EA', soft: '#D9EEFA',
      svg: svg(cloud('sad') + `
        <path d="M41 55c3 4 9 4 12 0" stroke="${FACE}" stroke-width="4.2" fill="none" stroke-linecap="round"/>
        <path d="M67 55c3 4 9 4 12 0" stroke="${FACE}" stroke-width="4.2" fill="none" stroke-linecap="round"/>
        <path d="M52 76c4-6 12-6 16 0" stroke="${FACE}" stroke-width="4.2" fill="none" stroke-linecap="round"/>
        <path d="M80 64c4 0 6 3 6 6s-3 6-6 6-6-3-6-6 2-6 6-6z" fill="#5FA9D6" opacity=".9"/>`),
    },
    {
      id: 'angry', name: '화남', word: '>︵<', color: '#F1654F', soft: '#FCD6CF',
      svg: svg(`
        <path d="M22 74c-6-2-8-8-4-12 2-14 14-22 26-22 8-6 24-6 32 0 12 0 24 8 26 22 4 4 2 10-4 12l-8 2c-4 8-14 12-23 12h-16c-9 0-19-4-23-12z" fill="url(#mg-angry)"/>
        <path d="M38 50l14 7" stroke="${FACE}" stroke-width="4.4" stroke-linecap="round"/>
        <path d="M82 50l-14 7" stroke="${FACE}" stroke-width="4.4" stroke-linecap="round"/>
        <path d="M44 58c2 3 6 4 9 2" stroke="${FACE}" stroke-width="4" fill="none" stroke-linecap="round"/>
        <path d="M76 58c-2 3-6 4-9 2" stroke="${FACE}" stroke-width="4" fill="none" stroke-linecap="round"/>
        <path d="M50 74c4-5 8-5 10 0 2 5 6 5 10 0" stroke="${FACE}" stroke-width="4.2" fill="none" stroke-linecap="round"/>`),
    },
    {
      id: 'anxious', name: '불안', word: '…', color: '#C0ADE6', soft: '#E9E2F7',
      svg: svg(`
        <path d="M30 52c2-10 10-16 20-17 5-6 16-7 22-2 8-1 16 4 19 12 6 3 9 9 7 15 3 6 1 12-4 15-3 7-11 11-19 10-6 4-16 4-22 0-8 1-16-3-19-10-5-3-8-9-6-15-2-3-2-6 2-8z" fill="url(#mg-anxious)"/>
        <ellipse cx="47" cy="58" rx="4" ry="5" fill="${FACE}"/>
        <ellipse cx="73" cy="58" rx="4" ry="5" fill="${FACE}"/>
        <path d="M54 72c4-3 8-3 12 0" stroke="${FACE}" stroke-width="4" fill="none" stroke-linecap="round"/>
        <path d="M96 42c3 1 5 4 4 7-1 3-4 4-6 2-2-2-1-5 2-9z" fill="#8FA8DD" opacity=".9"/>`),
    },
    {
      id: 'gloomy', name: '우울', word: '· ·', color: '#B4B0A8', soft: '#E4E2DD',
      svg: svg(`
        <path d="M60 30c20 0 34 12 34 28 0 18-15 30-34 30S26 76 26 58c0-16 14-28 34-28z" fill="url(#mg-gloomy)"/>
        <path d="M42 56c2 3 5 3 7 0" stroke="${FACE}" stroke-width="4" fill="none" stroke-linecap="round"/>
        <path d="M71 56c2 3 5 3 7 0" stroke="${FACE}" stroke-width="4" fill="none" stroke-linecap="round"/>
        <path d="M52 72h16" stroke="${FACE}" stroke-width="4" stroke-linecap="round"/>
        <path d="M40 82c1 4 3 6 6 7" stroke="#8b8880" stroke-width="3" fill="none"/>
        <ellipse cx="60" cy="94" rx="24" ry="4" fill="#8b8880" opacity=".22"/>`),
    },
    {
      id: 'calm', name: '평온', word: '-ㅡ-', color: '#BDD69A', soft: '#E6F0D6',
      svg: svg(cloud('calm') + `
        <path d="M40 58h12" stroke="${FACE}" stroke-width="4.2" stroke-linecap="round"/>
        <path d="M68 58h12" stroke="${FACE}" stroke-width="4.2" stroke-linecap="round"/>
        <path d="M53 71c3 4 11 4 14 0" stroke="${FACE}" stroke-width="4.2" fill="none" stroke-linecap="round"/>
        ${cheeks}
        <path d="M96 40c3 0 5 2 5 5" stroke="#9dbb77" stroke-width="3" fill="none" stroke-linecap="round"/>`),
    },
  ];

  window.MOODS = MOODS;
  window.MOOD_BY_ID = MOODS.reduce((m, x) => ((m[x.id] = x), m), {});
})();

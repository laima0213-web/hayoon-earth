/* ============================================================
   다꾸 스티커 — 보송보송 무광 크레용 파스텔
   그라데이션/광택 없이 매트한 단색 + 동글동글한 손그림 윤곽선
   테이프 · 하트 · 별 · 꽃 · 체리 · 리본 · 동물 · 음식 · 날씨 · 무드
   ============================================================ */
(function () {
  const S = (body, vb = '0 0 100 100') =>
    `<svg viewBox="${vb}" xmlns="http://www.w3.org/2000/svg">${body}</svg>`;

  /* ── 매트 파스텔 팔레트 ── */
  const C = {
    white: '#FFFDF8',
    sage: '#C9DCAE', sageD: '#B2C990', sageL: '#E6F0D6',
    mint: '#CFE7D9', mintD: '#AFD3C1',
    pink: '#F9C6D2', pinkD: '#EFACBD', pinkL: '#FCE3E9',
    coral: '#F8AB92', coralD: '#EE9277',
    butter: '#FBE1A4', butterD: '#F2CC79',
    sky: '#C0DCF0', skyD: '#9EC4E0',
    lilac: '#D8CBEF', lilacD: '#BCA8DE',
    kraft: '#E8D8BA', kraftD: '#D4BF9C',
    brown: '#D8B79A', brownD: '#C09C7C',
    ink: '#5A5043', inkS: '#7A6E5C',
  };

  const HEART = 'M50 86C26 69 10 55 10 37 10 23 21 13 34 13c7 0 13 4 16 9 3-5 9-9 16-9 13 0 24 10 24 24 0 18-16 32-40 49z';
  const STAR = 'M50 12l11.8 24.4L88 40.6 68.6 59l4.8 25.4L50 72.2 26.6 84.4 31.4 59 12 40.6l26.2-4.2z';

  /* 얼굴: 점 눈 + 웃는 입 */
  const eyes = (cx, cy, gap = 12, r = 3.1) =>
    `<circle cx="${cx - gap / 2}" cy="${cy}" r="${r}" fill="${C.ink}"/><circle cx="${cx + gap / 2}" cy="${cy}" r="${r}" fill="${C.ink}"/>`;
  const arcEyes = (cx, cy, gap = 13) =>
    `<path d="M${cx - gap / 2 - 3} ${cy + 1}q3-4 6 0M${cx + gap / 2 - 3} ${cy + 1}q3-4 6 0" stroke="${C.ink}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`;
  const mouth = (cx, cy, w = 9) =>
    `<path d="M${cx - w / 2} ${cy}c${w * 0.3} 3.4 ${w * 0.7} 3.4 ${w} 0" stroke="${C.ink}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`;
  const cheeks = (cx, cy, gap = 20, col = '#EE9E92') =>
    `<ellipse cx="${cx - gap}" cy="${cy}" rx="5.4" ry="3.2" fill="${col}" opacity=".4"/><ellipse cx="${cx + gap}" cy="${cy}" rx="5.4" ry="3.2" fill="${col}" opacity=".4"/>`;

  /* 테이프: 살짝 구겨진 마스킹테이프 */
  const TAPE = (fill, deco = '') =>
    S(`<g transform="rotate(-6 50 50)">
      <path d="M3 33q9 2.6 18 0t18 0 18 0 18 0 15 0v34q-9-2.6-18 0t-18 0-18 0-18 0-15 0z" fill="${fill}"/>
      ${deco}
    </g>`);

  /* 미니멀 손그림 얼굴(작은 점 눈) */
  const miniFace = (cx, cy, gap = 11, col = C.ink) =>
    `<circle cx="${cx - gap / 2}" cy="${cy}" r="2.5" fill="${col}"/><circle cx="${cx + gap / 2}" cy="${cy}" r="2.5" fill="${col}"/>`;

  const STICKERS = [
    /* ── 손그림 (미니멀) ── */
    {
      id: 'mini-bear', cat: '손그림', name: '곰돌이', size: 46,
      svg: S(`<circle cx="28" cy="34" r="12" fill="#C39A73"/><circle cx="72" cy="34" r="12" fill="#C39A73"/>
        <path d="M50 24c17 0 28 12 28 26 0 15-13 24-28 24S22 65 22 50c0-14 11-26 28-26z" fill="#C39A73"/>
        <ellipse cx="50" cy="63" rx="14" ry="10" fill="#E1C3A3"/>${miniFace(50, 50, 13)}` +
        `<ellipse cx="50" cy="58" rx="4" ry="3" fill="${C.ink}"/>`),
    },
    {
      id: 'mini-cat', cat: '손그림', name: '치즈 고양이', size: 46,
      svg: S(`<path d="M24 40 22 18c0-2 2-3 4-2l16 10h16l16-10c2-1 4 0 4 2l-2 22" fill="#E9A94E"/>
        <path d="M50 26c17 0 29 12 29 25 0 14-13 23-29 23S21 65 21 51c0-13 12-25 29-25z" fill="#EDB264"/>
        <g stroke="#D99433" stroke-width="3" stroke-linecap="round"><path d="M36 30l2 8M50 27v9M64 30l-2 8"/></g>
        <ellipse cx="50" cy="62" rx="13" ry="9" fill="#F7DDB6"/>${miniFace(50, 50, 13)}`),
    },
    {
      id: 'mini-bichon', cat: '손그림', name: '하얀 비숑', size: 46,
      svg: S(`<g fill="#FFFDF8" stroke="#E6DFD2" stroke-width="2">
        <circle cx="27" cy="36" r="13"/><circle cx="73" cy="36" r="13"/>
        <circle cx="50" cy="28" r="14"/><circle cx="34" cy="30" r="12"/><circle cx="66" cy="30" r="12"/></g>
        <path d="M50 30c15 0 25 12 25 24s-11 22-25 22-25-10-25-22 10-24 25-24z" fill="#FFFDF8"/>
        ${miniFace(50, 52, 12)}` +
        `<ellipse cx="50" cy="61" rx="3.6" ry="2.8" fill="${C.ink}"/>`),
    },
    {
      id: 'mini-koala', cat: '손그림', name: '코알라', size: 46,
      svg: S(`<g fill="#9DA6AD"><circle cx="24" cy="42" r="16"/><circle cx="76" cy="42" r="16"/></g>
        <g fill="#C9D0D5"><circle cx="24" cy="42" r="9"/><circle cx="76" cy="42" r="9"/></g>
        <path d="M50 22c17 0 28 11 28 26 0 16-13 26-28 26S22 64 22 48c0-15 11-26 28-26z" fill="#8F989F"/>
        ${miniFace(50, 48, 13)}
        <ellipse cx="50" cy="58" rx="5.4" ry="4.4" fill="#3F464C"/>`),
    },
    {
      id: 'mini-sparkle', cat: '손그림', name: '노란 반짝이', size: 42,
      svg: S(`<path d="M38 22c3 15 10 22 25 25-15 3-22 10-25 25-3-15-10-22-25-25 15-3 22-10 25-25z" fill="#FBD463"/>
        <path d="M72 52c2 10 7 15 17 17-10 2-15 7-17 17-2-10-7-15-17-17 10-2 15-7 17-17z" fill="#F7C13D"/>`),
    },
    {
      id: 'mini-sun', cat: '손그림', name: '웃는 해', size: 46,
      svg: S(`<g stroke="#EF7A5E" stroke-width="4" stroke-linecap="round">
        <path d="M50 8v8M50 84v8M8 50h8M84 50h8M20 20l6 6M74 74l6 6M80 20l-6 6M26 74l-6 6"/></g>
        <circle cx="50" cy="50" r="23" fill="#EE7C5C"/>${miniFace(50, 46, 12)}` +
        `<path d="M44 56c2 3 10 3 12 0" stroke="${C.ink}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`),
    },
    {
      id: 'mini-moon', cat: '손그림', name: '조는 초승달', size: 44,
      svg: S(`<path d="M62 12a38 38 0 1 0 24 62A31 31 0 0 1 62 12z" fill="#F7D463"/>
        <path d="M44 48q4-4 8 0M62 44q4-4 8 0" stroke="${C.ink}" stroke-width="2.4" fill="none" stroke-linecap="round"/>
        <path d="M52 60q5 3 10-1" stroke="${C.ink}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`),
    },
    {
      id: 'mini-drops', cat: '손그림', name: '빗방울 친구들', size: 46,
      svg: S(`<g fill="#3F72C4"><path d="M34 22c6 0 11 7 11 13s-5 10-11 10-11-4-11-10 5-13 11-13z"/>
        <path d="M66 22c6 0 11 7 11 13s-5 10-11 10-11-4-11-10 5-13 11-13z"/>
        <path d="M40 52c6 0 11 7 11 13s-5 10-11 10-11-4-11-10 5-13 11-13z"/>
        <path d="M62 54c6 0 11 7 11 13s-5 10-11 10-11-4-11-10 5-13 11-13z"/></g>
        <g fill="#FFFDF8"><circle cx="31" cy="34" r="1.8"/><circle cx="37" cy="34" r="1.8"/>
          <circle cx="63" cy="34" r="1.8"/><circle cx="69" cy="34" r="1.8"/>
          <circle cx="37" cy="64" r="1.8"/><circle cx="43" cy="64" r="1.8"/></g>`),
    },
    {
      id: 'mini-cloud', cat: '손그림', name: '회색 구름', size: 46,
      svg: S(`<g fill="#B9BEC2"><circle cx="32" cy="52" r="14"/><circle cx="50" cy="42" r="17"/><circle cx="68" cy="52" r="13"/>
        <rect x="18" y="50" width="64" height="16" rx="8"/></g>
        ${miniFace(50, 52, 11, '#5C6165')}`),
    },
    {
      id: 'mini-umbrella', cat: '손그림', name: '초록 우산', size: 46,
      svg: S(`<path d="M50 16c18 0 32 14 32 30H18c0-16 14-30 32-30z" fill="#5C9B72"/>
        <path d="M50 16c-9 0-16 14-16 30M50 16c9 0 16 14 16 30" stroke="#3F7B57" stroke-width="2" fill="none"/>
        <path d="M50 16v-6" stroke="#3F7B57" stroke-width="2.6" stroke-linecap="round"/>
        <path d="M50 46v30c0 6-10 6-10 0" stroke="#3F3327" stroke-width="3" fill="none" stroke-linecap="round"/>
        <path d="M18 84h64" stroke="#3F3327" stroke-width="3" stroke-linecap="round"/>
        ${miniFace(50, 34, 10, '#F4FBF6')}`),
    },
    {
      id: 'mini-snowman', cat: '손그림', name: '눈사람', size: 46,
      svg: S(`<circle cx="50" cy="68" r="20" fill="#FFFDF8" stroke="#E3DDD2" stroke-width="2"/>
        <circle cx="50" cy="40" r="15" fill="#FFFDF8" stroke="#E3DDD2" stroke-width="2"/>
        <path d="M36 30h28l-3-10H39z" fill="#EF8B74"/>
        <path d="M42 37l-3 3M58 37l3 3" stroke="${C.ink}" stroke-width="2.4" stroke-linecap="round"/>
        <path d="M50 42l7 3-7 2z" fill="#EE8C5C"/>
        <circle cx="50" cy="62" r="2.6" fill="#D8D2C6"/><circle cx="50" cy="72" r="2.6" fill="#D8D2C6"/>
        <path d="M31 46l-10-8M69 46l10-8" stroke="#C0A98A" stroke-width="2.6" stroke-linecap="round"/>`),
    },
    {
      id: 'mini-heart', cat: '손그림', name: '웃는 하트', size: 44,
      svg: S(`<path d="M50 84C26 67 10 53 10 35 10 21 21 11 34 11c7 0 13 4 16 9 3-5 9-9 16-9 13 0 24 10 24 24 0 18-16 32-40 49z" fill="#E4644F"/>
        ${miniFace(50, 40, 12, '#FDF3EC')}` +
        `<path d="M44 50c2 3 10 3 12 0" stroke="#FDF3EC" stroke-width="2.4" fill="none" stroke-linecap="round"/>`),
    },

    /* ── 마스킹테이프 ── */
    {
      id: 'tape-sage', cat: '테이프', name: '세이지 테이프', size: 96,
      svg: TAPE(C.sage, `<g stroke="${C.sageD}" stroke-width="7" opacity=".5">
        <path d="M16 33v34M36 33v34M56 33v34M76 33v34M94 33v34"/></g>`),
    },
    {
      id: 'tape-cherry', cat: '테이프', name: '체리 테이프', size: 96,
      svg: TAPE(C.pinkL, `<g fill="${C.coral}">
        <circle cx="17" cy="50" r="4.4"/><circle cx="38" cy="45" r="3.4"/><circle cx="58" cy="54" r="4.4"/>
        <circle cx="78" cy="46" r="3.4"/><circle cx="92" cy="55" r="3.8"/>
        <path d="M17 46c-2-5 1-8 5-8" stroke="${C.sageD}" stroke-width="2.4" fill="none" stroke-linecap="round"/></g>`),
    },
    {
      id: 'tape-grid', cat: '테이프', name: '모눈 테이프', size: 96,
      svg: TAPE(C.white, `<g stroke="${C.sageD}" stroke-width="1.8" opacity=".7">
        <path d="M3 42h94M3 50h94M3 58h94M19 33v34M39 33v34M59 33v34M79 33v34"/></g>`),
    },
    {
      id: 'tape-kraft', cat: '테이프', name: '크라프트 테이프', size: 96,
      svg: TAPE(C.kraft, `<g stroke="${C.kraftD}" stroke-width="2" stroke-dasharray="6 6" stroke-linecap="round">
        <path d="M8 50h84"/></g>`),
    },
    {
      id: 'tape-heart', cat: '테이프', name: '하트 테이프', size: 96,
      svg: TAPE(C.pinkL, `<g fill="${C.pinkD}">
        <path d="M20 45c2-3 6-1 6 2 0 3-4 5-6 6-2-1-6-3-6-6 0-3 4-5 6-2z"/>
        <path d="M52 45c2-3 6-1 6 2 0 3-4 5-6 6-2-1-6-3-6-6 0-3 4-5 6-2z"/>
        <path d="M82 45c2-3 6-1 6 2 0 3-4 5-6 6-2-1-6-3-6-6 0-3 4-5 6-2z"/></g>`),
    },
    {
      id: 'tape-mint', cat: '테이프', name: '민트 테이프', size: 96,
      svg: TAPE(C.mint, `<g stroke="${C.mintD}" stroke-width="7" opacity=".55">
        <path d="M16 33v34M36 33v34M56 33v34M76 33v34M94 33v34"/></g>`),
    },

    /* ── 하트 ── */
    {
      id: 'heart-coral', cat: '하트', name: '코랄 하트', size: 58,
      svg: S(`<path d="${HEART}" fill="${C.coral}" stroke="${C.coral}" stroke-width="6" stroke-linejoin="round"/>
        ${eyes(50, 42, 11, 2.9)}${mouth(50, 51, 8)}${cheeks(50, 48, 17, '#D9765E')}`),
    },
    {
      id: 'heart-line', cat: '하트', name: '하트 라인', size: 58,
      svg: S(`<path d="${HEART}" fill="${C.pinkL}" stroke="${C.pinkD}" stroke-width="4.6" stroke-linejoin="round"/>`),
    },
    {
      id: 'heart-double', cat: '하트', name: '두 하트', size: 66,
      svg: S(`<g transform="translate(-12 6) scale(.7)"><path d="${HEART}" fill="${C.pink}" stroke="${C.pink}" stroke-width="7" stroke-linejoin="round"/></g>
        <g transform="translate(30 24) scale(.7)"><path d="${HEART}" fill="${C.coral}" stroke="${C.coral}" stroke-width="7" stroke-linejoin="round"/></g>
        <path d="M84 20l2.6 6.2 6.2 2.6-6.2 2.6L84 37.6l-2.6-6.2-6.2-2.6 6.2-2.6z" fill="${C.butter}"/>`),
    },
    {
      id: 'heart-sparkle', cat: '하트', name: '반짝 하트', size: 62,
      svg: S(`<path d="${HEART}" fill="${C.pink}" stroke="${C.pink}" stroke-width="6" stroke-linejoin="round"/>
        <path d="M82 14l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill="${C.butter}"/>
        <circle cx="22" cy="24" r="3.4" fill="${C.butter}"/>
        <circle cx="88" cy="52" r="2.4" fill="${C.pinkD}"/>`),
    },
    {
      id: 'heart-dot', cat: '하트', name: '물방울 하트', size: 62,
      svg: S(`<path d="${HEART}" fill="none" stroke="${C.pinkD}" stroke-width="4.4" stroke-dasharray="7 6.5" stroke-linejoin="round" stroke-linecap="round"/>`),
    },
    {
      id: 'heart-small', cat: '하트', name: '꼬마 하트', size: 38,
      svg: S(`<path d="${HEART}" fill="${C.pinkD}" stroke="${C.pinkD}" stroke-width="7" stroke-linejoin="round"/>`),
    },

    /* ── 별 · 반짝이 ── */
    {
      id: 'star-gold', cat: '별·반짝', name: '별', size: 56,
      svg: S(`<path d="${STAR}" fill="${C.butter}" stroke="${C.butter}" stroke-width="9" stroke-linejoin="round"/>
        ${eyes(50, 44, 12, 2.9)}${mouth(50, 53, 8)}${cheeks(50, 51, 17, '#E0A75E')}`),
    },
    {
      id: 'star-line', cat: '별·반짝', name: '별 라인', size: 56,
      svg: S(`<path d="${STAR}" fill="${C.butterL || '#FDF3D6'}" stroke="${C.butterD}" stroke-width="4.6" stroke-linejoin="round"/>`),
    },
    {
      id: 'sparkle-4', cat: '별·반짝', name: '반짝', size: 54,
      svg: S(`<path d="M50 8c4 24 18 38 42 42-24 4-38 18-42 42-4-24-18-38-42-42 24-4 38-18 42-42z" fill="${C.butter}" stroke="${C.butter}" stroke-width="4"/>`),
    },
    {
      id: 'sparkle-mini', cat: '별·반짝', name: '꼬마 반짝', size: 30,
      svg: S(`<path d="M50 14c3 18 15 30 33 33-18 3-30 15-33 33-3-18-15-30-33-33 18-3 30-15 33-33z" fill="${C.pinkL}"/>`),
    },
    {
      id: 'shooting', cat: '별·반짝', name: '별똥별', size: 74,
      svg: S(`<g transform="translate(34 22) scale(.66)"><path d="${STAR}" fill="${C.butter}" stroke="${C.butter}" stroke-width="9" stroke-linejoin="round"/></g>
        <path d="M10 84L38 56M20 90L40 70M4 70L24 50" stroke="${C.pinkD}" stroke-width="4.4" stroke-linecap="round" opacity=".8"/>`),
    },
    {
      id: 'moon', cat: '별·반짝', name: '달', size: 52,
      svg: S(`<path d="M62 12a38 38 0 1 0 24 62A31 31 0 0 1 62 12z" fill="${C.butter}" stroke="${C.butter}" stroke-width="4"/>
        ${eyes(44, 44, 10, 2.7)}${mouth(44, 53, 7)}${cheeks(46, 51, 14, '#E0A75E')}`),
    },
    {
      id: 'sun', cat: '별·반짝', name: '해', size: 56,
      svg: S(`<g stroke="${C.butterD}" stroke-width="4.6" stroke-linecap="round">
        <path d="M50 8v9M50 83v9M8 50h9M83 50h9M20 20l6.4 6.4M73.6 73.6L80 80M80 20l-6.4 6.4M26.4 73.6L20 80"/></g>
        <circle cx="50" cy="50" r="21" fill="${C.butter}" stroke="${C.butter}" stroke-width="4"/>
        ${eyes(50, 47, 11, 2.8)}${mouth(50, 56, 7)}`),
    },
    {
      id: 'rainbow', cat: '별·반짝', name: '무지개', size: 76,
      svg: S(`<g fill="none" stroke-width="7" stroke-linecap="round">
        <path d="M12 74a38 38 0 0 1 76 0" stroke="${C.pink}"/>
        <path d="M21 74a29 29 0 0 1 58 0" stroke="${C.butter}"/>
        <path d="M30 74a20 20 0 0 1 40 0" stroke="${C.sage}"/>
        <path d="M39 74a11 11 0 0 1 22 0" stroke="${C.sky}"/></g>
        <ellipse cx="16" cy="76" rx="12" ry="8" fill="${C.white}" stroke="${C.skyD}" stroke-width="2"/>
        <ellipse cx="84" cy="76" rx="12" ry="8" fill="${C.white}" stroke="${C.skyD}" stroke-width="2"/>`),
    },

    /* ── 꽃 · 클로버 ── */
    {
      id: 'clover', cat: '꽃·클로버', name: '네잎클로버', size: 54,
      svg: S(`<path d="M50 56c1 16-1 26-6 34" stroke="${C.sageD}" stroke-width="3.6" fill="none" stroke-linecap="round"/>
        <g fill="${C.sage}" stroke="${C.sage}" stroke-width="5">
          <circle cx="38" cy="34" r="13"/><circle cx="62" cy="38" r="13"/><circle cx="60" cy="62" r="13"/><circle cx="36" cy="58" r="13"/></g>
        <circle cx="49" cy="48" r="5" fill="${C.sageD}" opacity=".55"/>`),
    },
    {
      id: 'daisy', cat: '꽃·클로버', name: '데이지', size: 50,
      svg: S(`<g fill="${C.white}" stroke="${C.kraftD}" stroke-width="2.2">
        <ellipse cx="50" cy="24" rx="9" ry="14"/><ellipse cx="50" cy="76" rx="9" ry="14"/>
        <ellipse cx="24" cy="50" rx="14" ry="9"/><ellipse cx="76" cy="50" rx="14" ry="9"/>
        <ellipse cx="32" cy="32" rx="9" ry="13" transform="rotate(-45 32 32)"/>
        <ellipse cx="68" cy="32" rx="9" ry="13" transform="rotate(45 68 32)"/>
        <ellipse cx="32" cy="68" rx="9" ry="13" transform="rotate(45 32 68)"/>
        <ellipse cx="68" cy="68" rx="9" ry="13" transform="rotate(-45 68 68)"/></g>
        <circle cx="50" cy="50" r="12" fill="${C.butter}"/>
        ${eyes(50, 48, 9, 2.4)}${mouth(50, 55, 6)}`),
    },
    {
      id: 'tulip', cat: '꽃·클로버', name: '튤립', size: 50,
      svg: S(`<path d="M50 62c0 14 1 22 5 28" stroke="${C.sageD}" stroke-width="4" fill="none" stroke-linecap="round"/>
        <path d="M50 70c-9-3-13-10-13-17 9 0 13 7 13 17z" fill="${C.sage}"/>
        <path d="M50 62c-9 0-16-9-16-19 0-8 7-13 16-13s16 5 16 13c0 10-7 19-16 19z" fill="${C.coral}" stroke="${C.coral}" stroke-width="3"/>
        <path d="M42 34c0-4 3-6 8-6s8 2 8 6" stroke="#E88A70" stroke-width="2.4" fill="none" stroke-linecap="round"/>`),
    },
    {
      id: 'blossom', cat: '꽃·클로버', name: '벚꽃', size: 48,
      svg: S(`<g fill="${C.pink}"><g transform="translate(50 50)">
        <ellipse cx="0" cy="-18" rx="9.5" ry="14"/><ellipse cx="17" cy="-6" rx="9.5" ry="14" transform="rotate(72 17 -6)"/>
        <ellipse cx="11" cy="15" rx="9.5" ry="14" transform="rotate(144 11 15)"/><ellipse cx="-11" cy="15" rx="9.5" ry="14" transform="rotate(216 -11 15)"/>
        <ellipse cx="-17" cy="-6" rx="9.5" ry="14" transform="rotate(288 -17 -6)"/></g></g>
        <circle cx="50" cy="50" r="7" fill="${C.butter}"/>`),
    },
    {
      id: 'leaf', cat: '꽃·클로버', name: '잎사귀', size: 52,
      svg: S(`<path d="M28 84C18 58 32 26 76 14c7 26-4 56-27 66-8 4-17 5-21 4z" fill="${C.sage}" stroke="${C.sageD}" stroke-width="2.6" stroke-linejoin="round"/>
        <path d="M31 79C43 61 56 44 72 24" stroke="${C.sageD}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`),
    },
    {
      id: 'flower-soft', cat: '꽃·클로버', name: '꽃 한 송이', size: 48,
      svg: S(`<g fill="${C.pinkD}"><circle cx="50" cy="29" r="11"/><circle cx="71" cy="44" r="11"/>
        <circle cx="63" cy="68" r="11"/><circle cx="37" cy="68" r="11"/><circle cx="29" cy="44" r="11"/></g>
        <circle cx="50" cy="50" r="9" fill="${C.butter}"/>${eyes(50, 48, 8, 2.2)}${mouth(50, 55, 5)}`),
    },
    {
      id: 'branch', cat: '꽃·클로버', name: '꽃가지', size: 62,
      svg: S(`<path d="M18 88C34 70 46 50 52 22" stroke="${C.sageD}" stroke-width="3.2" fill="none" stroke-linecap="round"/>
        <g fill="${C.pink}"><circle cx="53" cy="21" r="8"/><circle cx="38" cy="42" r="6.6"/><circle cx="62" cy="46" r="6.6"/><circle cx="30" cy="63" r="5.4"/></g>
        <g fill="${C.sage}"><ellipse cx="44" cy="33" rx="7.5" ry="4.4" transform="rotate(-30 44 33)"/>
        <ellipse cx="66" cy="63" rx="7.5" ry="4.4" transform="rotate(-40 66 63)"/></g>`),
    },

    /* ── 체리 ── */
    {
      id: 'cherry-pair', cat: '체리', name: '체리', size: 56,
      svg: S(`<path d="M50 16c-4 12-14 18-23 24M50 16c4 10 13 15 21 22" stroke="${C.sageD}" stroke-width="3.4" fill="none" stroke-linecap="round"/>
        <path d="M50 16c-2-8 3-12 11-10" stroke="${C.sageD}" stroke-width="3.4" fill="none" stroke-linecap="round"/>
        <circle cx="24" cy="50" r="14" fill="${C.coral}" stroke="${C.coral}" stroke-width="4"/>
        <circle cx="68" cy="47" r="14" fill="${C.coral}" stroke="${C.coral}" stroke-width="4"/>
        ${eyes(24, 47, 8, 2.2)}${eyes(68, 44, 8, 2.2)}
        <path d="M46 84c4 0 8 1 11 3" stroke="${C.sage}" stroke-width="0"/>`),
    },
    {
      id: 'cherry-one', cat: '체리', name: '체리 한 알', size: 44,
      svg: S(`<circle cx="48" cy="62" r="22" fill="${C.coral}" stroke="${C.coral}" stroke-width="5"/>
        <path d="M48 40c0-13 8-20 20-19" stroke="${C.sageD}" stroke-width="3.6" fill="none" stroke-linecap="round"/>
        <path d="M62 21c8-1 12-7 12-7" stroke="${C.sageD}" stroke-width="3.2" fill="none" stroke-linecap="round"/>
        ${eyes(48, 58, 10, 2.6)}${mouth(48, 68, 7)}${cheeks(48, 65, 14, '#D9765E')}`),
    },
    {
      id: 'cherry-jar', cat: '체리', name: '체리 통조림', size: 58,
      svg: S(`<rect x="26" y="26" width="48" height="58" rx="9" fill="${C.pinkL}" stroke="${C.pinkD}" stroke-width="2.6"/>
        <rect x="22" y="17" width="56" height="13" rx="5" fill="${C.coral}"/>
        <g fill="${C.coral}"><circle cx="42" cy="54" r="9"/><circle cx="61" cy="60" r="9"/><circle cx="47" cy="73" r="9"/></g>
        <g stroke="${C.sageD}" stroke-width="2.6" fill="none" stroke-linecap="round">
          <path d="M42 46c-3-7 2-11 8-10"/><path d="M61 52c-2-6 2-9 7-8"/></g>`),
    },
    {
      id: 'cherry-branch', cat: '체리', name: '체리 가지', size: 66,
      svg: S(`<path d="M12 84C32 66 54 46 86 28" stroke="${C.sageD}" stroke-width="3.4" fill="none" stroke-linecap="round"/>
        <g fill="${C.coral}" stroke="${C.coral}" stroke-width="3">
          <circle cx="62" cy="48" r="12"/><circle cx="80" cy="60" r="12"/><circle cx="41" cy="63" r="10"/></g>
        <g fill="${C.sage}"><ellipse cx="46" cy="37" rx="10" ry="5.4" transform="rotate(-35 46 37)"/>
        <ellipse cx="73" cy="33" rx="10" ry="5.4" transform="rotate(-20 73 33)"/></g>`),
    },

    /* ── 리본 · 프레임 ── */
    {
      id: 'bow', cat: '리본·프레임', name: '리본', size: 56,
      svg: S(`<path d="M50 46 19 32c-7-3-12 4-8 11 4 8 14 12 23 10l16-7z" fill="${C.pink}" stroke="${C.pinkD}" stroke-width="2.4" stroke-linejoin="round"/>
        <path d="M50 46 81 32c7-3 12 4 8 11-4 8-14 12-23 10l-16-7z" fill="${C.pink}" stroke="${C.pinkD}" stroke-width="2.4" stroke-linejoin="round"/>
        <path d="M45 53c-3 12-5 20-11 27M55 53c3 12 5 20 11 27" stroke="${C.pinkD}" stroke-width="6" fill="none" stroke-linecap="round"/>
        <circle cx="50" cy="49" r="9.5" fill="${C.coral}"/>`),
    },
    {
      id: 'bow-ribbon', cat: '리본·프레임', name: '긴 리본', size: 70,
      svg: S(`<path d="M50 50c-15 0-31-4-37-12-7 6-7 15 0 21 9 7 25 9 37 7z" fill="${C.pink}" stroke="${C.pinkD}" stroke-width="2.2" stroke-linejoin="round"/>
        <path d="M50 50c15 0 31-4 37-12 7 6 7 15 0 21-9 7-25 9-37 7z" fill="${C.pink}" stroke="${C.pinkD}" stroke-width="2.2" stroke-linejoin="round"/>
        <path d="M43 59c-4 11-10 21-19 27M57 59c4 11 10 21 19 27" stroke="${C.pink}" stroke-width="8" fill="none" stroke-linecap="round"/>
        <path d="M43 59c-4 11-10 21-19 27M57 59c4 11 10 21 19 27" stroke="${C.pinkD}" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-dasharray="0"/>
        <circle cx="50" cy="53" r="10" fill="${C.coral}"/>`),
    },
    {
      id: 'polaroid', cat: '리본·프레임', name: '폴라로이드', size: 74,
      svg: S(`<rect x="10" y="12" width="80" height="80" rx="5" fill="${C.white}" stroke="${C.kraftD}" stroke-width="2.4"/>
        <rect x="18" y="20" width="64" height="48" rx="3" fill="${C.skyL || '#E4F1FA'}"/>
        <circle cx="35" cy="35" r="7.5" fill="${C.butter}"/>
        <g fill="${C.white}" opacity=".95"><ellipse cx="60" cy="33" rx="12" ry="6"/><ellipse cx="48" cy="30" rx="7" ry="4"/></g>
        <path d="M18 62c9-11 18-11 27 0 8-8 15-8 22 0v6H18z" fill="${C.sage}"/>
        <path d="M52 74c2-3 4-5 7-5s4 2 3 4-5 3-5 5 3 2 5 1" stroke="${C.coral}" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".8"/>
        <path d="M22 80h34" stroke="${C.pinkD}" stroke-width="2.4" stroke-linecap="round" opacity=".7"/>`),
    },
    {
      id: 'tag', cat: '리본·프레임', name: '라벨 태그', size: 64,
      svg: S(`<path d="M54 16l32 32-24 24-32-32V16z" fill="${C.butterL || '#FDF2D9'}" stroke="${C.kraftD}" stroke-width="2.4" stroke-linejoin="round"/>
        <circle cx="40" cy="28" r="4.4" fill="${C.white}" stroke="${C.kraftD}" stroke-width="2.2"/>
        <path d="M24 24C16 22 10 16 10 8" stroke="${C.kraftD}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`),
    },
    {
      id: 'bubble', cat: '리본·프레임', name: '말풍선', size: 66,
      svg: S(`<path d="M20 22h60c6 0 10 4 10 10v26c0 6-4 10-10 10H44l-14 12 2-12H20c-6 0-10-4-10-10V32c0-6 4-10 10-10z" fill="${C.white}" stroke="${C.kraftD}" stroke-width="2.6" stroke-linejoin="round"/>
        ${eyes(50, 42, 12, 2.8)}${mouth(50, 52, 8)}`),
    },
    {
      id: 'film', cat: '리본·프레임', name: '필름', size: 78,
      svg: S(`<rect x="6" y="26" width="88" height="48" rx="5" fill="${C.kraft}" stroke="${C.kraftD}" stroke-width="2.4"/>
        <g fill="${C.white}"><rect x="12" y="31" width="6" height="6" rx="1.4"/><rect x="12" y="43" width="6" height="6" rx="1.4"/>
        <rect x="12" y="55" width="6" height="6" rx="1.4"/><rect x="12" y="66" width="6" height="6" rx="1.4"/>
        <rect x="82" y="31" width="6" height="6" rx="1.4"/><rect x="82" y="43" width="6" height="6" rx="1.4"/>
        <rect x="82" y="55" width="6" height="6" rx="1.4"/><rect x="82" y="66" width="6" height="6" rx="1.4"/></g>
        <rect x="24" y="32" width="52" height="36" rx="3" fill="${C.white}"/>
        <circle cx="38" cy="44" r="6" fill="${C.pink}"/>
        <path d="M24 62c8-8 16-8 24 0" fill="${C.sage}" opacity=".8"/>`),
    },
    {
      id: 'tape-photo', cat: '리본·프레임', name: '사진 테이프', size: 70,
      svg: TAPE(C.butter, `<g stroke="${C.butterD}" stroke-width="2" stroke-dasharray="5 5">
        <path d="M8 42h84M8 58h84"/></g>`),
    },

    /* ── 동물 ── */
    {
      id: 'e-rabbit', cat: '동물', name: '토끼', size: 46,
      svg: S(`<g stroke="${C.kraftD}" stroke-width="2.2">
        <path d="M36 47c-6-11-8-22-4-27 3-4 8-3 10 3 3 8 3 17 2 24z" fill="${C.white}"/>
        <path d="M64 47c6-11 8-22 4-27-3-4-8-3-10 3-3 8-3 17-2 24z" fill="${C.white}"/></g>
        <path d="M38 45c-3-8-4-16-2-19 2-2 4 1 5 5 2 6 1 11 0 15z" fill="${C.pink}"/>
        <path d="M62 45c3-8 4-16 2-19-2-2-4 1-5 5-2 6-1 11 0 15z" fill="${C.pink}"/>
        <ellipse cx="50" cy="66" rx="26" ry="23" fill="${C.white}" stroke="${C.kraftD}" stroke-width="2.4"/>
        ${eyes(50, 63, 15, 3)}
        <path d="M50 70l-3.4 3.4h6.8z" fill="${C.pinkD}"/>
        <path d="M50 73.6c0 3 4 3 5.4 1M50 73.6c0 3-4 3-5.4 1" stroke="${C.ink}" stroke-width="1.8" fill="none" stroke-linecap="round"/>
        ${cheeks(50, 70, 19, '#EE9E92')}`),
    },
    {
      id: 'e-cat', cat: '동물', name: '고양이', size: 46,
      svg: S(`<path d="M25 44 22 22c0-2 2-3 4-2l14 8h20l14-8c2-1 4 0 4 2l-3 22" fill="${C.white}" stroke="${C.kraftD}" stroke-width="2.4" stroke-linejoin="round"/>
        <ellipse cx="50" cy="64" rx="27" ry="23" fill="${C.white}" stroke="${C.kraftD}" stroke-width="2.4"/>
        <path d="M32 30l3 10M68 30l-3 10" stroke="${C.pink}" stroke-width="3.4" stroke-linecap="round"/>
        ${eyes(50, 61, 15, 3)}
        <path d="M50 68l-3 3h6z" fill="${C.pinkD}"/>
        <path d="M50 71c0 2.6 3 3 4.6 1.2M50 71c0 2.6-3 3-4.6 1.2" stroke="${C.ink}" stroke-width="1.8" fill="none" stroke-linecap="round"/>
        <g stroke="${C.inkS}" stroke-width="1.6" stroke-linecap="round" opacity=".7">
          <path d="M24 62h8M24 68h8M68 62h8M68 68h8"/></g>
        ${cheeks(50, 68, 19, '#EE9E92')}`),
    },
    {
      id: 'e-dog', cat: '동물', name: '강아지', size: 46,
      svg: S(`<ellipse cx="50" cy="63" rx="26" ry="24" fill="#F7E3C8" stroke="${C.brownD}" stroke-width="2.4"/>
        <path d="M27 46c-8-3-13 3-12 11 1 9 6 14 12 15 4-6 3-18 0-26z" fill="${C.brown}" stroke="${C.brownD}" stroke-width="2.2"/>
        <path d="M73 46c8-3 13 3 12 11-1 9-6 14-12 15-4-6-3-18 0-26z" fill="${C.brown}" stroke="${C.brownD}" stroke-width="2.2"/>
        ${eyes(50, 60, 14, 2.9)}
        <ellipse cx="50" cy="70" rx="5.4" ry="4" fill="${C.ink}"/>
        <path d="M50 74c0 3 4 3.4 5.6 1.4M50 74c0 3-4 3.4-5.6 1.4" stroke="${C.ink}" stroke-width="1.8" fill="none" stroke-linecap="round"/>
        ${cheeks(50, 68, 18, '#E0A08C')}`),
    },
    {
      id: 'e-bear', cat: '동물', name: '곰', size: 46,
      svg: S(`<circle cx="29" cy="40" r="11" fill="${C.brown}" stroke="${C.brownD}" stroke-width="2.2"/>
        <circle cx="71" cy="40" r="11" fill="${C.brown}" stroke="${C.brownD}" stroke-width="2.2"/>
        <ellipse cx="50" cy="62" rx="26" ry="24" fill="${C.brown}" stroke="${C.brownD}" stroke-width="2.4"/>
        <ellipse cx="50" cy="72" rx="12" ry="9" fill="#F7E3C8"/>
        ${eyes(50, 58, 14, 2.9)}
        <ellipse cx="50" cy="68" rx="5" ry="3.8" fill="${C.ink}"/>
        <path d="M50 72c0 3 4 3.2 5.4 1.2M50 72c0 3-4 3.2-5.4 1.2" stroke="${C.ink}" stroke-width="1.8" fill="none" stroke-linecap="round"/>`),
    },
    {
      id: 'e-chick', cat: '동물', name: '병아리', size: 44,
      svg: S(`<path d="M50 24c-3-6 0-10 4-10" stroke="${C.butterD}" stroke-width="3" fill="none" stroke-linecap="round"/>
        <circle cx="50" cy="60" r="26" fill="${C.butter}" stroke="${C.butterD}" stroke-width="2.4"/>
        <path d="M30 46c-6 0-10 4-10 8" stroke="${C.butterD}" stroke-width="3" fill="none" stroke-linecap="round"/>
        ${eyes(50, 56, 13, 2.8)}
        <path d="M50 63l-6 4 6 4 6-4z" fill="${C.coral}"/>
        ${cheeks(50, 64, 17, '#E0A75E')}`),
    },
    {
      id: 'e-butterfly', cat: '동물', name: '나비', size: 44,
      svg: S(`<g fill="${C.pink}" stroke="${C.pinkD}" stroke-width="2">
        <path d="M46 50C32 30 16 30 14 42c-2 12 14 16 30 12z"/>
        <path d="M46 52C30 56 22 72 30 80c8 7 16-6 18-24z"/></g>
        <g fill="${C.lilac}" stroke="${C.lilacD}" stroke-width="2">
        <path d="M54 50c14-20 30-20 32-8 2 12-14 16-30 12z"/>
        <path d="M54 52c16 4 24 20 16 28-8 7-16-6-18-24z"/></g>
        <ellipse cx="50" cy="52" rx="4" ry="16" fill="${C.inkS}"/>
        <path d="M50 36c-3-5-6-7-9-7M50 36c3-5 6-7 9-7" stroke="${C.inkS}" stroke-width="2" fill="none" stroke-linecap="round"/>`),
    },

    /* ── 음식 ── */
    {
      id: 'e-strawberry', cat: '음식', name: '딸기', size: 44,
      svg: S(`<path d="M50 88c-16-6-26-22-26-36 0-10 8-16 26-16s26 6 26 16c0 14-10 30-26 36z" fill="${C.coral}" stroke="${C.coralD}" stroke-width="2.6" stroke-linejoin="round"/>
        <path d="M34 38c6-4 26-4 32 0" stroke="${C.sageD}" stroke-width="0"/>
        <g fill="${C.sage}"><ellipse cx="40" cy="36" rx="9" ry="5" transform="rotate(-20 40 36)"/>
        <ellipse cx="60" cy="36" rx="9" ry="5" transform="rotate(20 60 36)"/>
        <ellipse cx="50" cy="30" rx="6" ry="4"/></g>
        <path d="M50 32V22" stroke="${C.sageD}" stroke-width="2.6" stroke-linecap="round"/>
        <g fill="#FBE1A4" opacity=".85">
          <circle cx="40" cy="54" r="1.8"/><circle cx="56" cy="50" r="1.8"/><circle cx="62" cy="62" r="1.8"/>
          <circle cx="44" cy="68" r="1.8"/><circle cx="52" cy="78" r="1.8"/></g>
        ${eyes(50, 58, 13, 2.8)}${mouth(50, 67, 7)}`),
    },
    {
      id: 'e-cake', cat: '음식', name: '케이크', size: 44,
      svg: S(`<path d="M22 56h56v22c0 4-4 6-8 6H30c-4 0-8-2-8-6z" fill="${C.pinkL}" stroke="${C.pinkD}" stroke-width="2.4"/>
        <path d="M20 44c6 0 8 6 14 6s8-6 14-6 8 6 14 6 8-6 14-6v12H20z" fill="${C.white}" stroke="${C.pinkD}" stroke-width="2.2" stroke-linejoin="round"/>
        <path d="M20 56h56" stroke="${C.pinkD}" stroke-width="2"/>
        <circle cx="50" cy="30" r="6" fill="${C.coral}"/>
        <path d="M50 24V16" stroke="${C.sageD}" stroke-width="2.4" stroke-linecap="round"/>
        ${eyes(50, 66, 12, 2.6)}${mouth(50, 74, 6)}`),
    },
    {
      id: 'e-cupcake', cat: '음식', name: '컵케이크', size: 44,
      svg: S(`<path d="M28 54h44l-5 30c-1 5-33 5-34 0z" fill="${C.butter}" stroke="${C.butterD}" stroke-width="2.4" stroke-linejoin="round"/>
        <g stroke="${C.butterD}" stroke-width="1.8"><path d="M38 56l-2 28M50 56v29M62 56l2 28"/></g>
        <path d="M26 52c0-8 8-12 12-12 2-8 22-8 24 0 4 0 12 4 12 12 0 3-2 4-4 4H30c-2 0-4-1-4-4z" fill="${C.pink}" stroke="${C.pinkD}" stroke-width="2.4" stroke-linejoin="round"/>
        <circle cx="50" cy="24" r="6" fill="${C.coral}"/>${eyes(50, 70, 11, 2.4)}`),
    },
    {
      id: 'e-cookie', cat: '음식', name: '쿠키', size: 42,
      svg: S(`<circle cx="50" cy="52" r="30" fill="${C.kraft}" stroke="${C.kraftD}" stroke-width="2.6"/>
        <g fill="#B99A72"><circle cx="38" cy="38" r="4.4"/><circle cx="62" cy="42" r="4"/>
        <circle cx="46" cy="66" r="4.6"/><circle cx="66" cy="66" r="3.6"/><circle cx="30" cy="56" r="3.4"/></g>
        <path d="M50 52c-6 0-6-8 0-8s6 8 0 8" fill="#B99A72" opacity="0"/>`),
    },
    {
      id: 'e-icecream', cat: '음식', name: '아이스크림', size: 42,
      svg: S(`<path d="M34 46h32l-16 42z" fill="${C.kraft}" stroke="${C.kraftD}" stroke-width="2.4" stroke-linejoin="round"/>
        <g stroke="${C.kraftD}" stroke-width="1.6"><path d="M40 52l14 22M58 52L44 74M36 62h28"/></g>
        <circle cx="50" cy="34" r="17" fill="${C.pink}" stroke="${C.pinkD}" stroke-width="2.4"/>
        <circle cx="38" cy="42" r="10" fill="${C.white}" stroke="${C.pinkD}" stroke-width="2.2"/>
        <circle cx="62" cy="42" r="10" fill="${C.mint}" stroke="${C.mintD}" stroke-width="2.2"/>`),
    },
    {
      id: 'e-candy', cat: '음식', name: '사탕', size: 42,
      svg: S(`<circle cx="50" cy="50" r="20" fill="${C.pink}" stroke="${C.pinkD}" stroke-width="2.4"/>
        <path d="M50 32c-8 6-8 30 0 36M50 32c8 6 8 30 0 36" fill="none" stroke="${C.white}" stroke-width="4" opacity=".85"/>
        <path d="M31 41 14 32l4 18-4 18 17-9z" fill="${C.lilac}" stroke="${C.lilacD}" stroke-width="2.2" stroke-linejoin="round"/>
        <path d="M69 41 86 32l-4 18 4 18-17-9z" fill="${C.lilac}" stroke="${C.lilacD}" stroke-width="2.2" stroke-linejoin="round"/>`),
    },

    /* ── 날씨 ── */
    {
      id: 'e-cloudsun', cat: '날씨', name: '구름해', size: 44,
      svg: S(`<circle cx="64" cy="36" r="14" fill="${C.butter}"/>
        <g stroke="${C.butterD}" stroke-width="3" stroke-linecap="round">
          <path d="M64 14v-5M86 36h5M79 20l4-4M49 20l-4-4"/></g>
        <path d="M36 70c-10 0-16-6-16-13s6-13 14-13c2-9 10-14 18-12 8 2 13 9 13 16 8 1 12 6 12 12s-6 10-13 10z" fill="${C.white}" stroke="${C.skyD}" stroke-width="2.4" stroke-linejoin="round"/>
        ${eyes(50, 58, 12, 2.6)}${mouth(50, 66, 6)}`),
    },
    {
      id: 'e-rain', cat: '날씨', name: '비', size: 42,
      svg: S(`<path d="M34 56c-10 0-16-6-16-13s6-13 14-13c2-9 10-14 18-12 8 2 13 9 13 16 8 1 12 6 12 12s-6 10-13 10z" fill="${C.sky}" stroke="${C.skyD}" stroke-width="2.2" stroke-linejoin="round"/>
        <g stroke="${C.skyD}" stroke-width="3.4" stroke-linecap="round">
          <path d="M32 68l-4 10M50 68l-4 10M68 68l-4 10"/></g>
        ${eyes(50, 42, 12, 2.4)}${mouth(50, 49, 6)}`),
    },
    {
      id: 'e-snow', cat: '날씨', name: '눈', size: 40,
      svg: S(`<g stroke="${C.skyD}" stroke-width="3.4" stroke-linecap="round">
        <path d="M50 12v76M18 31l64 38M82 31L18 69"/>
        <path d="M50 24l-6-6M50 24l6-6M50 76l-6 6M50 76l6 6"/>
        <path d="M26 36l-8-1M35 50l-8-1M74 64l8 1M65 50l8 1"/>
        <path d="M74 36l8-1M26 64l-8 1"/></g>`),
    },
    {
      id: 'e-moon', cat: '날씨', name: '초승달', size: 40,
      svg: S(`<path d="M60 14a36 36 0 1 0 22 58A30 30 0 0 1 60 14z" fill="${C.butter}" stroke="${C.butterD}" stroke-width="0"/>
        <path d="M76 18l2.4 5.6 5.6 2.4-5.6 2.4L76 34l-2.4-5.6L68 26l5.6-2.4z" fill="${C.butterD}"/>
        <circle cx="86" cy="52" r="2.6" fill="${C.butterD}"/>`),
    },

    /* ── 무드 ── */
    {
      id: 'e-sparkles', cat: '무드', name: '반짝이', size: 40,
      svg: S(`<path d="M38 20c2 12 8 18 20 20-12 2-18 8-20 20-2-12-8-18-20-20 12-2 18-8 20-20z" fill="${C.butter}"/>
        <path d="M70 48c1.4 8 5.6 12 14 14-8.4 2-12.6 6-14 14-1.4-8-5.6-12-14-14 8.4-2 12.6-6 14-14z" fill="${C.pink}"/>`),
    },
    {
      id: 'e-heartpink', cat: '무드', name: '핑크하트', size: 40,
      svg: S(`<path d="${HEART}" fill="${C.pink}" stroke="${C.pink}" stroke-width="7" stroke-linejoin="round"/>`),
    },
    {
      id: 'e-dizzy', cat: '무드', name: '뱅글', size: 40,
      svg: S(`<g fill="none" stroke="${C.butter}" stroke-width="4" stroke-linecap="round">
        <path d="M50 50c0-6 8-8 12-3s-6 13-13 9-8-15 0-20 20 2 20 14"/>
        <path d="M50 50c1 4-3 6-6 4"/></g>
        <path d="M78 24l2 4.6 4.6 2-4.6 2-2 4.6-2-4.6-4.6-2 4.6-2z" fill="${C.pink}"/>`),
    },
    {
      id: 'e-bubbles', cat: '무드', name: '비누방울', size: 40,
      svg: S(`<g fill="${C.white}" stroke="${C.skyD}" stroke-width="2.2">
        <circle cx="38" cy="60" r="16"/><circle cx="66" cy="42" r="11"/><circle cx="66" cy="72" r="8"/></g>
        <g fill="${C.skyL || '#E4F1FA'}"><circle cx="38" cy="60" r="11"/><circle cx="66" cy="42" r="7"/></g>`),
    },
    {
      id: 'e-ribbonpink', cat: '무드', name: '핑크 리본', size: 40,
      svg: S(`<path d="M50 46 19 32c-7-3-12 4-8 11 4 8 14 12 23 10l16-7z" fill="${C.pink}" stroke="${C.pinkD}" stroke-width="2.2" stroke-linejoin="round"/>
        <path d="M50 46 81 32c7-3 12 4 8 11-4 8-14 12-23 10l-16-7z" fill="${C.pink}" stroke="${C.pinkD}" stroke-width="2.2" stroke-linejoin="round"/>
        <circle cx="50" cy="49" r="8.4" fill="${C.coral}"/>`),
    },
    {
      id: 'e-book', cat: '무드', name: '일기장', size: 40,
      svg: S(`<rect x="24" y="16" width="52" height="68" rx="6" fill="${C.sage}" stroke="${C.sageD}" stroke-width="2.4"/>
        <rect x="24" y="16" width="14" height="68" rx="6" fill="${C.sageD}"/>
        <path d="M44 44h24M44 54h24M44 64h16" stroke="${C.white}" stroke-width="3" stroke-linecap="round"/>
        <path d="M70 16v20l-6-5-6 5V16z" fill="${C.coral}"/>`),
    },
    {
      id: 'e-pencil', cat: '무드', name: '연필', size: 38,
      svg: S(`<g transform="rotate(-35 50 50)">
        <rect x="42" y="10" width="16" height="52" rx="2" fill="${C.butter}" stroke="${C.butterD}" stroke-width="2"/>
        <path d="M42 62h16l-8 16z" fill="${C.kraft}" stroke="${C.kraftD}" stroke-width="2" stroke-linejoin="round"/>
        <path d="M46 72l4 6 4-6z" fill="${C.ink}"/>
        <rect x="42" y="10" width="16" height="10" rx="2" fill="${C.pinkD}"/></g>`),
    },
    {
      id: 'e-note', cat: '무드', name: '음표', size: 38,
      svg: S(`<path d="M44 68V26l26-8v40" stroke="${C.lilacD}" stroke-width="3.4" fill="none" stroke-linecap="round"/>
        <ellipse cx="38" cy="70" rx="8" ry="6.4" fill="${C.lilac}" stroke="${C.lilacD}" stroke-width="2"/>
        <ellipse cx="64" cy="60" rx="8" ry="6.4" fill="${C.lilac}" stroke="${C.lilacD}" stroke-width="2"/>`),
    },
    {
      id: 'e-music', cat: '무드', name: '헤드폰', size: 38,
      svg: S(`<path d="M22 58V46a28 28 0 0 1 56 0v12" stroke="${C.skyD}" stroke-width="4.4" fill="none" stroke-linecap="round"/>
        <rect x="14" y="52" width="14" height="24" rx="6" fill="${C.sky}" stroke="${C.skyD}" stroke-width="2.2"/>
        <rect x="72" y="52" width="14" height="24" rx="6" fill="${C.sky}" stroke="${C.skyD}" stroke-width="2.2"/>`),
    },
    {
      id: 'e-letter', cat: '무드', name: '편지', size: 40,
      svg: S(`<rect x="14" y="26" width="72" height="50" rx="5" fill="${C.pinkL}" stroke="${C.pinkD}" stroke-width="2.4"/>
        <path d="M16 30l34 26 34-26" fill="none" stroke="${C.pinkD}" stroke-width="2.4" stroke-linejoin="round"/>
        <path d="M50 60c2-3 6-1 6 2 0 3-4 5-6 6-2-1-6-3-6-6 0-3 4-5 6-2z" fill="${C.pinkD}"/>`),
    },
  ];

  window.BASE_STICKERS = STICKERS;
})();

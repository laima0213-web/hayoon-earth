/* ============================================================
   예쁜 속지 26종 — 모두 CSS/SVG로 그려서 용량이 가볍고
   어떤 화면 크기에서도 또렷하게 보여요.
   ============================================================ */
(function () {
  const enc = (s) => encodeURIComponent(s.replace(/\s+/g, ' ').trim());
  const svg = (body, w, h) =>
    `url("data:image/svg+xml,${enc(
      `<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}' viewBox='0 0 ${w} ${h}'>${body}</svg>`
    )}")`;

  /* ── 자잘한 그림들 ───────────────────────────── */
  const CLOVER = svg(
    `<g fill='#a9c17d' opacity='.85'><circle cx='40' cy='34' r='12'/><circle cx='58' cy='40' r='12'/><circle cx='60' cy='58' r='12'/><circle cx='40' cy='64' r='12'/></g><path d='M48 52c1 16-1 28-6 38' stroke='#94ad6a' stroke-width='4' fill='none' stroke-linecap='round'/>`,
    100, 100
  );
  const CLOUD = svg(
    `<g fill='#ffffff' opacity='.92'><ellipse cx='46' cy='70' rx='30' ry='17'/><ellipse cx='76' cy='62' rx='24' ry='20'/><ellipse cx='104' cy='73' rx='22' ry='15'/><rect x='20' y='68' width='98' height='16' rx='8'/></g>`,
    160, 100
  );
  const BOW = svg(
    `<path d='M50 44 22 32c-6-3-11 2-9 9 3 10 13 14 22 12l15-5z' fill='#f3b7a5'/><path d='M50 44 78 32c6-3 11 2 9 9-3 10-13 14-22 12l-15-5z' fill='#f3b7a5'/><circle cx='50' cy='46' r='8' fill='#ef9c86'/><path d='M46 52c-2 12-4 20-9 26M54 52c2 12 4 20 9 26' stroke='#ef9c86' stroke-width='5' fill='none' stroke-linecap='round'/>`,
    100, 100
  );
  const HEARTS = svg(
    `<g fill='#f0a99a'><path d='M14 12c3-4 9-2 9 3 0 5-6 9-9 11-3-2-9-6-9-11 0-5 6-7 9-3z'/><path d='M86 86c3-4 9-2 9 3 0 5-6 9-9 11-3-2-9-6-9-11 0-5 6-7 9-3z'/></g>`,
    100, 100
  );
  const STAMP = svg(
    `<rect x='6' y='6' width='88' height='72' rx='4' fill='none' stroke='#dcc8b6' stroke-width='2' stroke-dasharray='5 4'/><g fill='#cbb49f' opacity='.55'><circle cx='32' cy='38' r='9'/><circle cx='50' cy='30' r='7'/><circle cx='62' cy='42' r='6'/></g>`,
    100, 90
  );
  const FLOWERS = svg(
    `<g><g fill='#f3b7b0'><circle cx='10' cy='6' r='5'/><circle cx='20' cy='4' r='4'/><circle cx='26' cy='11' r='5'/><circle cx='14' cy='14' r='4'/></g><circle cx='17' cy='9' r='3' fill='#f7e2b8'/><g fill='#f6d3a0'><circle cx='56' cy='8' r='5'/><circle cx='66' cy='5' r='4'/><circle cx='72' cy='12' r='5'/><circle cx='60' cy='16' r='4'/></g><circle cx='63' cy='10' r='3' fill='#fff5e0'/><g fill='#c9dba4'><circle cx='96' cy='7' r='5'/><circle cx='106' cy='4' r='4'/><circle cx='112' cy='11' r='5'/><circle cx='100' cy='15' r='4'/></g><circle cx='103' cy='9' r='3' fill='#fff8e6'/><path d='M0 22c18-6 34 6 52 0s34-8 52-2' stroke='#c9dba4' stroke-width='3' fill='none' opacity='.8'/></g>`,
    120, 32
  );
  const NOTES = svg(
    `<g fill='#d8cdb9' opacity='.5'><path d='M22 10v18a5 5 0 1 1-4-5V13l14-4v16a5 5 0 1 1-4-5'/><circle cx='66' cy='58' r='4'/><path d='M70 58V44l12-4v14' stroke='#d8cdb9' stroke-width='2.5' fill='none'/></g>`,
    100, 100
  );
  const PAW = svg(
    `<g fill='#e2cdb9' opacity='.45'><ellipse cx='50' cy='58' rx='13' ry='11'/><circle cx='38' cy='42' r='5'/><circle cx='50' cy='37' r='5'/><circle cx='62' cy='42' r='5'/></g>`,
    100, 100
  );
  const STRAWBERRY = svg(
    `<g opacity='.4'><path d='M50 30c8-8 20-2 18 8-2 14-12 22-18 26-6-4-16-12-18-26-2-10 10-16 18-8z' fill='#f19a94'/><path d='M42 30l4-6 4 4 4-4 4 6' fill='#a9c17d'/><g fill='#fff8f1'><circle cx='46' cy='42' r='1.6'/><circle cx='56' cy='44' r='1.6'/><circle cx='50' cy='50' r='1.6'/></g></g>`,
    100, 100
  );
  const CHERRY = svg(
    `<g><path d='M50 18c-4 10-14 16-22 22M50 18c4 8 12 14 20 20' stroke='#9fb573' stroke-width='3' fill='none' stroke-linecap='round'/><circle cx='26' cy='46' r='12' fill='#ec7f6f'/><circle cx='66' cy='44' r='12' fill='#ec7f6f'/><circle cx='22' cy='42' r='3.5' fill='#fff' opacity='.65'/><circle cx='62' cy='40' r='3.5' fill='#fff' opacity='.65'/><path d='M50 18c-2-5 2-9 8-8' stroke='#9fb573' stroke-width='3' fill='none' stroke-linecap='round'/></g>`,
    100, 100
  );
  const TAPE = svg(
    `<g><rect x='0' y='0' width='100' height='26' fill='#e9eedb' opacity='.9'/><path d='M0 0v26M10 0v26M20 0v26M30 0v26M40 0v26M50 0v26M60 0v26M70 0v26M80 0v26M90 0v26' stroke='#d6dfc0' stroke-width='6' opacity='.55'/></g>`,
    100, 26
  );

  const PAPERS = [
    {
      id: 'sage-grid',
      name: '세이지 모눈',
      bg: `linear-gradient(rgba(146,170,116,.24) 1px, transparent 1px) 0 0/22px 22px,
           linear-gradient(90deg, rgba(146,170,116,.24) 1px, transparent 1px) 0 0/22px 22px, #fdfcf6`,
      ink: '#544c40',
    },
    {
      id: 'sage-ruled',
      name: '세이지 줄노트',
      bg: `linear-gradient(90deg, transparent 0 24px, rgba(226,89,63,.14) 24px 25px, transparent 25px) left top/100% 100% no-repeat,
           repeating-linear-gradient(180deg, transparent 0 27px, rgba(146,170,116,.30) 27px 28px), #fdfcf6`,
      ink: '#544c40',
    },
    {
      id: 'cherry-edge',
      name: '체리 라인',
      bg: `radial-gradient(140% 90% at 100% 100%, rgba(248,220,212,.55), transparent 55%), #fffdfa`,
      frame: 'inset 0 0 0 1.5px rgba(226,89,63,.30), inset 0 0 0 9px #fffdfa, inset 0 0 0 10px rgba(226,89,63,.14)',
      ink: '#544c40',
    },
    {
      id: 'clover-dot',
      name: '클로버 도트',
      bg: `radial-gradient(rgba(139,163,104,.38) 1.4px, transparent 1.6px) 0 0/18px 18px,
           ${CLOVER} right 16px bottom 16px/76px 76px no-repeat, #fcfdf7`,
      ink: '#544c40',
    },
    {
      id: 'blush-check',
      name: '파스텔 체크',
      bg: `linear-gradient(45deg, rgba(247,201,190,.55) 25%, transparent 25% 75%, rgba(247,201,190,.55) 75%) 0 0/26px 26px,
           linear-gradient(45deg, rgba(247,201,190,.55) 25%, transparent 25% 75%, rgba(247,201,190,.55) 75%) 13px 13px/26px 26px, #fffaf7`,
      ink: '#5c5048',
    },
    {
      id: 'sky-cloud',
      name: '하늘 구름',
      bg: `linear-gradient(180deg, #f3f9fd 0%, #eaf4fb 60%, #e3eff9 100%),
           ${CLOUD} left bottom/170px 106px no-repeat, ${CLOUD} right bottom/150px 94px no-repeat`,
      ink: '#4f5b63',
    },
    {
      id: 'ribbon-min',
      name: '미니멀 리본',
      bg: `${BOW} left 14px top 12px/58px 58px no-repeat,
           linear-gradient(180deg, #fffdf6, #fbf8ee)`,
      ink: '#544c40',
    },
    {
      id: 'polaroid',
      name: '폴라로이드',
      bg: `linear-gradient(180deg,#ffffff,#fdfbf6)`,
      frame: 'inset 0 0 0 14px #ffffff, inset 0 0 0 15px #efe9dc',
      ink: '#5b5348',
    },
    {
      id: 'kraft',
      name: '크라프트 빈티지',
      bg: `repeating-linear-gradient(92deg, rgba(120,95,60,.05) 0 1px, transparent 1px 4px),
           radial-gradient(80% 60% at 20% 10%, rgba(255,255,255,.35), transparent 60%), #e9dcc4`,
      ink: '#6b5942',
    },
    {
      id: 'lime-grad',
      name: '라임 그라데이션',
      bg: `linear-gradient(165deg, #f8fcef 0%, #eef6da 55%, #e6f0cd 100%)`,
      ink: '#5a6440',
    },
    {
      id: 'heart-border',
      name: '하트 테두리',
      bg: `${HEARTS} 0 0/100% 100% no-repeat, linear-gradient(180deg,#fffdfa,#fdf7f4)`,
      frame: 'inset 0 0 0 1.5px rgba(240,153,134,.28)',
      ink: '#5c5048',
    },
    {
      id: 'starry',
      name: '별빛 밤하늘',
      bg: `radial-gradient(circle at 18% 12%, rgba(255,255,255,.9) 1.2px, transparent 1.4px) 0 0/46px 46px,
           radial-gradient(circle at 68% 34%, rgba(255,255,255,.75) 1px, transparent 1.2px) 0 0/62px 62px,
           radial-gradient(circle at 40% 70%, rgba(255,255,255,.7) .9px, transparent 1.1px) 0 0/38px 38px,
           linear-gradient(180deg, #eef0fa, #e3e6f6 70%, #dde0f2)`,
      ink: '#54537a',
    },
    {
      id: 'flower-field',
      name: '꽃밭',
      bg: `${FLOWERS} left bottom/180px 48px repeat-x, linear-gradient(180deg,#fdf9f7,#f7f4e9)`,
      ink: '#5c5142',
    },
    {
      id: 'music',
      name: '음표',
      bg: `${NOTES} 0 0/110px 110px repeat, linear-gradient(180deg,#fffdf8,#faf6ee)`,
      ink: '#5b5347',
    },
    {
      id: 'cat-paw',
      name: '고양이',
      bg: `${PAW} 0 0/90px 90px repeat, linear-gradient(180deg,#fffdf8,#fbf7f0)`,
      ink: '#5b5347',
    },
    {
      id: 'mint-stripe',
      name: '민트 스트라이프',
      bg: `repeating-linear-gradient(90deg, #eef7ef 0 13px, #e3f0e6 13px 26px)`,
      ink: '#4c5b50',
    },
    {
      id: 'strawberry',
      name: '딸기우유',
      bg: `${STRAWBERRY} 0 0/110px 110px repeat, linear-gradient(180deg,#fdf1f2,#fbe9ec)`,
      ink: '#6a4a4e',
    },
    {
      id: 'letter',
      name: '편지봉투',
      bg: `${STAMP} right 16px bottom 16px/72px 64px no-repeat, linear-gradient(180deg,#fffdf6,#fbf7ec)`,
      frame: 'inset 0 0 0 1px rgba(200,175,150,.55)',
      ink: '#5f5344',
    },
    {
      id: 'lavender',
      name: '소프트 라벤더',
      bg: `radial-gradient(rgba(168,150,196,.3) 1.2px, transparent 1.4px) 0 0/20px 20px,
           linear-gradient(180deg, #f8f5fc, #eee9f7)`,
      ink: '#544b66',
    },
    {
      id: 'butter',
      name: '버터크림',
      bg: `radial-gradient(120% 60% at 50% 0%, #fffdf2, transparent 60%), linear-gradient(180deg,#fdf7e5,#fbf0d3)`,
      ink: '#6a5a3c',
    },
    {
      id: 'memo',
      name: '감성 메모',
      bg: `${TAPE} 50% 0/132px 26px no-repeat,
           repeating-linear-gradient(180deg, transparent 0 27px, rgba(198,176,140,.30) 27px 28px),
           linear-gradient(180deg,#fffdf2,#fdf8e6)`,
      ink: '#5f5643',
    },
    {
      id: 'coral-dot',
      name: '코랄 도트',
      bg: `radial-gradient(rgba(226,89,63,.22) 1.5px, transparent 1.7px) 0 0/18px 18px, #fffdfb`,
      ink: '#5c5048',
    },
    {
      id: 'sage-wave',
      name: '세이지 물결',
      bg: `repeating-linear-gradient(180deg, rgba(146,170,116,.14) 0 3px, transparent 3px 22px),
           linear-gradient(180deg,#fcfdf7,#f7faef)`,
      ink: '#544c40',
    },
    {
      id: 'cherry-tile',
      name: '체리 타일',
      bg: `${CHERRY} 0 0/96px 96px repeat, linear-gradient(180deg,#fffdfb,#fdf6f4)`,
      ink: '#5c5048',
    },
    {
      id: 'daily',
      name: '데일리 플래너',
      bg: `${TAPE} 50% 0/120px 24px no-repeat,
           repeating-linear-gradient(180deg, transparent 0 27px, rgba(146,170,116,.28) 27px 28px),
           linear-gradient(180deg,#fefcf6,#fbf8ef)`,
      frame: 'inset 0 0 0 1px rgba(146,170,116,.35)',
      ink: '#544c40',
    },
    {
      id: 'sunset',
      name: '코랄 노을',
      bg: `radial-gradient(90% 55% at 80% 10%, rgba(255,255,255,.75), transparent 60%),
           linear-gradient(180deg,#fff6ef 0%,#fde4da 50%,#f9cfc9 100%)`,
      ink: '#6b4a44',
    },
  ];

  window.PAPERS = PAPERS;
  window.PAPER_BY_ID = PAPERS.reduce((m, p) => ((m[p.id] = p), m), {});
})();

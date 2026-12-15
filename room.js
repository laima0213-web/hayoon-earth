/* ============================================================
   윤이의 거실 — 세이지 벽지 · 체리 핑크 커튼 · 원목 책상/책장
   2.5D 아이소메트릭 파스텔 룸 + 몽글 캐릭터 4명
   ============================================================ */
(function () {
  /* ── 아이소메트릭 좌표 ─────────────────────────────
     O = 두 벽이 만나는 바닥 모서리
     a = 오른쪽 벽 방향, b = 왼쪽 벽 방향, h = 높이  */
  const O = { x: 195, y: 300 };
  const U = { x: 0.866, y: 0.5 };
  const V = { x: -0.866, y: 0.5 };
  const P = (a, b, h = 0) => ({
    x: O.x + U.x * a + V.x * b,
    y: O.y + U.y * a + V.y * b - h,
  });
  const pt = (a, b, h = 0) => {
    const p = P(a, b, h);
    return `${p.x.toFixed(1)} ${p.y.toFixed(1)}`;
  };
  const poly = (pts, fill, extra = '') =>
    `<polygon points="${pts.map((p) => pt(p[0], p[1], p[2] || 0)).join(' ')}" fill="${fill}" ${extra}/>`;

  const C = {
    wallL: '#eef4de', wallL2: '#e3ecd0', wallR: '#f2f7e5', wallR2: '#e8efd8',
    stripe: '#dae6c3', floorL: '#faf1dd', floor: '#f4e7cf', floorD: '#e8d6b6',
    wood: '#e6cca3', woodD: '#d5b688', woodL: '#f3e1c2',
    sage: '#c2d4a4', sageD: '#a2b87c', sageL: '#dde8c8',
    pink: '#f7c3cc', pinkD: '#eaa4b0', cherry: '#e2593f',
  };

  /* ── 캐릭터들 (120x120) ─────────────────────────── */
  const CH_DIARY = `
    <ellipse cx="60" cy="112" rx="36" ry="7" fill="#8a7b5f" opacity=".13"/>
    <path d="M60 24c23 0 40 14 40 34 0 21-18 38-40 38S20 79 20 58c0-20 17-34 40-34z" fill="url(#gY)"/>
    <ellipse cx="19" cy="70" rx="8" ry="6" fill="#f9d489"/>
    <ellipse cx="101" cy="70" rx="8" ry="6" fill="#f9d489"/>
    <path d="M38 50l9 6-9 6" stroke="#4b4136" stroke-width="4.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M82 50l-9 6 9 6" stroke="#4b4136" stroke-width="4.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M52 64c3 7 13 7 16 0" stroke="#4b4136" stroke-width="4.2" fill="none" stroke-linecap="round"/>
    <ellipse cx="33" cy="62" rx="6.5" ry="4" fill="#e9926f" opacity=".38"/>
    <ellipse cx="87" cy="62" rx="6.5" ry="4" fill="#e9926f" opacity=".38"/>
    <g transform="translate(37 72) rotate(-5)">
      <rect x="0" y="0" width="46" height="32" rx="5" fill="#f9dcd6" stroke="#dfa296" stroke-width="2.4"/>
      <path d="M23 3v26" stroke="#dfa296" stroke-width="2.2"/>
      <path d="M12 13c2-2 5-1 5 2 0 3-3 5-5 6-2-1-5-3-5-6 0-3 3-4 5-2z" fill="#e2593f"/>
      <circle cx="34" cy="17" r="2.4" fill="#a8bf80"/>
    </g>`;

  const CH_SAGE = `
    <ellipse cx="60" cy="111" rx="33" ry="6" fill="#8a7b5f" opacity=".12"/>
    <g fill="url(#gS)">
      <ellipse cx="36" cy="82" rx="22" ry="17"/><ellipse cx="62" cy="74" rx="25" ry="23"/>
      <ellipse cx="86" cy="82" rx="21" ry="17"/><rect x="16" y="78" width="88" height="19" rx="9.5"/>
    </g>
    <path d="M42 72h11M68 72h11" stroke="#4b4136" stroke-width="4" stroke-linecap="round"/>
    <path d="M54 84c3 3 9 3 12 0" stroke="#4b4136" stroke-width="3.8" fill="none" stroke-linecap="round"/>
    <ellipse cx="32" cy="82" rx="6" ry="3.6" fill="#e9926f" opacity=".32"/>
    <ellipse cx="88" cy="82" rx="6" ry="3.6" fill="#e9926f" opacity=".32"/>
    <path d="M62 52c0-11 6-17 15-17 0 11-6 17-15 17z" fill="#b7cb8f"/>
    <path d="M62 52c-2 8-4 12-8 15" stroke="#a3b97c" stroke-width="2.6" fill="none" stroke-linecap="round"/>`;

  const CH_PINK = `
    <ellipse cx="60" cy="108" rx="30" ry="6" fill="#8a7b5f" opacity=".12"/>
    <path d="M60 30c20 0 35 12 35 30 0 19-15 32-35 32S25 79 25 60c0-18 15-30 35-30z" fill="url(#gP)"/>
    <path d="M42 58c3-5 8-5 11 0" stroke="#4b4136" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M67 58c3-5 8-5 11 0" stroke="#4b4136" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M54 70c3 5 9 5 12 0" stroke="#4b4136" stroke-width="4" fill="none" stroke-linecap="round"/>
    <ellipse cx="33" cy="68" rx="6" ry="3.8" fill="#e78fa9" opacity=".42"/>
    <ellipse cx="87" cy="68" rx="6" ry="3.8" fill="#e78fa9" opacity=".42"/>
    <path d="M92 32c3-4 9-2 9 3 0 5-6 9-9 11-3-2-9-6-9-11 0-5 6-7 9-3z" fill="#f27e9f"/>`;

  const CH_LAV = `
    <ellipse cx="60" cy="110" rx="30" ry="6" fill="#8a7b5f" opacity=".12"/>
    <path d="M60 26c20 0 34 13 34 32v34c0 6-6 9-11 6l-6-4c-4-3-9-2-11 2l-2 4c-2 4-8 4-10 0l-2-4c-2-4-7-5-11-2l-6 4c-5 3-11 0-11-6V58c0-19 14-32 36-32z" fill="url(#gL)"/>
    <circle cx="47" cy="58" r="4.6" fill="#4b4136"/><circle cx="73" cy="58" r="4.6" fill="#4b4136"/>
    <path d="M55 70c3 3 8 3 11 0" stroke="#4b4136" stroke-width="3.8" fill="none" stroke-linecap="round"/>
    <ellipse cx="34" cy="66" rx="6" ry="3.6" fill="#8d7cc0" opacity=".28"/>
    <ellipse cx="86" cy="66" rx="6" ry="3.6" fill="#8d7cc0" opacity=".28"/>`;

  /* ── 선반 위 책 ──────────────────────────────────── */
  const bookRow = (a, bStart, bEnd, hBase, heights, colors) => {
    let out = '';
    const n = heights.length;
    const step = (bEnd - bStart) / n;
    for (let i = 0; i < n; i++) {
      const b1 = bStart + step * i + 2;
      const b2 = b1 + step - 4;
      const h = hBase + heights[i];
      out += poly(
        [[a, b1, hBase], [a, b2, hBase], [a, b2, h], [a, b1, h]],
        colors[i % colors.length],
        'stroke="rgba(120,95,60,.10)" stroke-width="1"'
      );
    }
    return out;
  };

  function room() {
    const H = 300; // 벽 높이

    const floorPts = [[0, 0], [520, 0], [520, 520], [0, 520]];
    const leftWall = [[0, 0, 0], [0, 300, 0], [0, 300, H], [0, 0, H]];
    const rightWall = [[0, 0, 0], [300, 0, 0], [300, 0, H], [0, 0, H]];

    /* 벽지 세로 줄 */
    let stripesL = '', stripesR = '';
    for (let b = 0; b <= 300; b += 26) {
      stripesL += `<path d="M${pt(0, b, 0)} L${pt(0, b, H)}" stroke="${C.stripe}" stroke-width="8" opacity=".45"/>`;
    }
    for (let a = 0; a <= 300; a += 26) {
      stripesR += `<path d="M${pt(a, 0, 0)} L${pt(a, 0, H)}" stroke="${C.stripe}" stroke-width="8" opacity=".3"/>`;
    }
    /* 바닥 나무결 */
    let planks = '';
    for (let b = 0; b <= 520; b += 38) {
      planks += `<path d="M${pt(520, b, 0)} L${pt(0, b, 0)}" stroke="${C.floorD}" stroke-width="1.6" opacity=".55"/>`;
    }
    for (let a = 0; a <= 520; a += 46) {
      planks += `<path d="M${pt(a, 0, 0)} L${pt(a, 520, 0)}" stroke="${C.floorD}" stroke-width="1" opacity=".16"/>`;
    }

    /* ── 창문 ── */
    const wa1 = 30, wa2 = 158, wh1 = 74, wh2 = 212;
    const windowShape = `
      <polygon points="${pt(wa1, 0, wh1)} ${pt(wa2, 0, wh1)} ${pt(wa2, 0, wh2)} ${pt(wa1, 0, wh2)}" fill="#fffdf7" stroke="#e8dcc6" stroke-width="2.4"/>
      <polygon points="${pt(wa1 + 7, 0, wh1 + 7)} ${pt(wa2 - 7, 0, wh1 + 7)} ${pt(wa2 - 7, 0, wh2 - 7)} ${pt(wa1 + 7, 0, wh2 - 7)}" fill="url(#gSky)"/>
      <clipPath id="winClip"><polygon points="${pt(wa1 + 7, 0, wh1 + 7)} ${pt(wa2 - 7, 0, wh1 + 7)} ${pt(wa2 - 7, 0, wh2 - 7)} ${pt(wa1 + 7, 0, wh2 - 7)}"/></clipPath>
      <g clip-path="url(#winClip)">
        <circle cx="${P(wa1 + 34, 0, wh2 - 34).x}" cy="${P(wa1 + 34, 0, wh2 - 34).y}" r="13" fill="#fbe08d"/>
        <path d="M${pt(wa1, 0, wh1 + 26)} L${pt(wa2, 0, wh1 + 26)} L${pt(wa2, 0, wh1)} L${pt(wa1, 0, wh1)}" fill="#cfe2b4"/>
        <path d="M${pt(wa1, 0, wh1 + 12)} Q${pt((wa1 + wa2) / 2, 0, wh1 + 30)} ${pt(wa2, 0, wh1 + 10)} L${pt(wa2, 0, wh1)} L${pt(wa1, 0, wh1)}" fill="#bcd79c"/>
        <g fill="#ffffff" opacity=".95">
          <ellipse cx="${P(wa1 + 60, 0, wh2 - 40).x}" cy="${P(wa1 + 60, 0, wh2 - 40).y}" rx="22" ry="9"/>
          <ellipse cx="${P(wa1 + 44, 0, wh2 - 34).x}" cy="${P(wa1 + 44, 0, wh2 - 34).y}" rx="13" ry="6.5"/>
        </g>
      </g>
      <path d="M${pt(wa1 + 7, 0, wh1 + 7)} L${pt(wa1 + 7, 0, wh2 - 7)}" stroke="#ffffff" stroke-width="4" opacity=".45"/>
      <path d="M${pt((wa1 + wa2) / 2, 0, wh1 + 7)} L${pt((wa1 + wa2) / 2, 0, wh2 - 7)}" stroke="#f4ebda" stroke-width="3.5"/>
      <path d="M${pt(wa1 + 7, 0, wh1 + 7)} L${pt(wa2 - 7, 0, wh1 + 7)}" stroke="#f4ebda" stroke-width="3"/>
      <path d="M${pt(wa1 - 6, 0, wh1 - 2)} L${pt(wa2 + 6, 0, wh1 - 2)}" stroke="#f0e4cd" stroke-width="7" stroke-linecap="round"/>`;

    /* ── 커튼 ── */
    const curtain = (aOut, dir) => {
      const aIn = aOut + dir * 30;
      const top = wh2 + 16, bot = wh1 - 20;
      const p = (x, h) => pt(x, 0, h);
      return `
        <path d="M${p(aOut, top)} L${p(aOut, bot)}
                 Q${p(aOut + dir * 15, bot - 26)} ${p(aIn, bot)}
                 L${p(aIn, top)} Z" fill="url(#gCurtain)"/>
        <path d="M${p(aOut + dir * 9, top - 2)} L${p(aOut + dir * 7, bot + 8)}" stroke="${C.pinkD}" stroke-width="1.6" opacity=".4" fill="none"/>
        <path d="M${p(aOut + dir * 20, top - 2)} L${p(aOut + dir * 18, bot + 12)}" stroke="${C.pinkD}" stroke-width="1.4" opacity=".3" fill="none"/>
        <path d="M${p(aOut, bot)} Q${p(aOut + dir * 8, bot + 10)} ${p(aOut + dir * 16, bot + 4)} Q${p(aOut + dir * 24, bot - 2)} ${p(aIn, bot)}" fill="none" stroke="${C.pinkD}" stroke-width="2" opacity=".5"/>`;
    };

    /* ── 책장 ── */
    const shelfA = 50, b1 = 44, b2 = 212, sH = 172;
    const palette = [C.pink, C.sage, '#f6d79c', '#c3d5e8', '#d8cdea', '#efb9a6'];
    let shelfBooks = '';
    [
      { h0: 16, hs: [44, 34, 50, 28, 42, 34] },
      { h0: 64, hs: [36, 44, 30, 40, 34, 38] },
      { h0: 112, hs: [28, 24, 32, 22, 26, 20] },
    ].forEach((r) => {
      shelfBooks += bookRow(shelfA, b1 + 5, b2 - 5, r.h0 + 4, r.hs, palette);
      shelfBooks += poly([[shelfA, b1, r.h0], [shelfA, b2, r.h0], [shelfA, b2, r.h0 + 4], [shelfA, b1, r.h0 + 4]], C.woodD);
    });

    /* ── 책상 ── */
    const dA1 = 166, dA2 = 296, dB1 = 166, dB2 = 296, dH = 78, dT = 11;
    const leg = (a, b) =>
      `<path d="M${pt(a, b, dH - dT)} L${pt(a, b, 0)}" stroke="#dcbf95" stroke-width="9" stroke-linecap="round"/>`;

    return `
<svg viewBox="0 0 390 760" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" id="roomSvg">
  <defs>
    <linearGradient id="gWallL" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="${C.wallL2}"/><stop offset="1" stop-color="${C.wallL}"/>
    </linearGradient>
    <linearGradient id="gWallR" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="${C.wallR}"/><stop offset="1" stop-color="${C.wallR2}"/>
    </linearGradient>
    <linearGradient id="gFloor" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${C.floorL}"/><stop offset="1" stop-color="${C.floor}"/>
    </linearGradient>
    <linearGradient id="gSky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#cfe9fb"/><stop offset="1" stop-color="#f0faff"/>
    </linearGradient>
    <linearGradient id="gCurtain" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#fad0d7"/><stop offset=".45" stop-color="#f2aeb9"/><stop offset="1" stop-color="#fbd4da"/>
    </linearGradient>
    <linearGradient id="gRug" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#fbd9d6"/><stop offset="1" stop-color="#f6c6c4"/>
    </linearGradient>
    <linearGradient id="gY" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe89f"/><stop offset="1" stop-color="#f8c545"/></linearGradient>
    <linearGradient id="gS" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e2edcc"/><stop offset="1" stop-color="#bcd396"/></linearGradient>
    <linearGradient id="gP" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd0e0"/><stop offset="1" stop-color="#f49cbb"/></linearGradient>
    <linearGradient id="gL" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ded4f4"/><stop offset="1" stop-color="#b6a4e0"/></linearGradient>
    <radialGradient id="gGlow" cx=".5" cy=".15" r=".85">
      <stop offset="0" stop-color="#ffffff" stop-opacity=".5"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="gCorner" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#c9d7ae" stop-opacity=".35"/><stop offset="1" stop-color="#c9d7ae" stop-opacity="0"/>
    </linearGradient>
  </defs>

  <!-- 바닥 -->
  ${poly(floorPts, 'url(#gFloor)')}
  ${planks}
  <!-- 벽 -->
  ${poly(leftWall, 'url(#gWallL)')}
  ${stripesL}
  ${poly(rightWall, 'url(#gWallR)')}
  ${stripesR}
  <!-- 벽·바닥 경계 -->
  <path d="M${pt(0, 0, 0)} L${pt(300, 0, 0)}" stroke="#e8ddc7" stroke-width="7" opacity=".85"/>
  <path d="M${pt(0, 0, 0)} L${pt(0, 300, 0)}" stroke="#e8ddc7" stroke-width="7" opacity=".85"/>
  <path d="M${pt(0, 0, 0)} L${pt(0, 0, 300)}" stroke="#dfd3bb" stroke-width="2.5" opacity=".7"/>
  <rect width="390" height="760" fill="url(#gGlow)" pointer-events="none"/>


  <!-- 창문 + 커튼 -->
  ${windowShape}
  <path d="M${pt(wa1 - 14, 0, wh2 + 20)} L${pt(wa2 + 14, 0, wh2 + 20)}" stroke="#d9c9ac" stroke-width="3" stroke-linecap="round"/>
  <circle cx="${P(wa1 - 15, 0, wh2 + 20).x}" cy="${P(wa1 - 15, 0, wh2 + 20).y}" r="3.4" fill="#cdbb9c"/>
  <circle cx="${P(wa2 + 15, 0, wh2 + 20).x}" cy="${P(wa2 + 15, 0, wh2 + 20).y}" r="3.4" fill="#cdbb9c"/>
  ${curtain(wa1 - 4, 1)}
  ${curtain(wa2 + 4, -1)}

  <!-- 벽시계 -->
  <g transform="translate(${P(0, 96, 224).x.toFixed(1)} ${P(0, 96, 224).y.toFixed(1)})">
    <ellipse rx="25" ry="28" fill="#fffdf7" stroke="#e5d9c2" stroke-width="2"/>
    <ellipse rx="19.5" ry="22" fill="#fdf8ee"/>
    <path d="M0 -14v3M0 4v2M-9 -1h-3M12 -1h3M-6 -10l-2 2M8 -10l2 2" stroke="#cbbfa8" stroke-width="1.8" stroke-linecap="round"/>
    <path d="M0 0V-10M0 0l7 4.5" stroke="${C.cherry}" stroke-width="2.4" stroke-linecap="round"/>
    <circle r="2.2" fill="${C.cherry}"/>
  </g>

  <!-- 행잉 플랜트 -->
  <g>
    <path d="M232 14c1 24 5 36 10 46M268 14c-1 20-5 32-10 44" stroke="#d3c3a6" stroke-width="1.6" fill="none"/>
    <circle cx="232" cy="13" r="2.6" fill="#cdbb9c"/><circle cx="268" cy="13" r="2.6" fill="#cdbb9c"/>
    <ellipse cx="250" cy="60" rx="17" ry="5" fill="#efe0c7" opacity=".9"/>
    <path d="M236 58h28l-4 22c-1 6-19 6-20 0z" fill="#f2e2c9" stroke="#e3d0b1" stroke-width="1.4"/>
    <g fill="#bfd3a0">
      <ellipse cx="234" cy="52" rx="9" ry="5.5" transform="rotate(-22 234 52)"/>
      <ellipse cx="250" cy="44" rx="9" ry="5.5" transform="rotate(4 250 44)"/>
      <ellipse cx="265" cy="53" rx="9" ry="5.5" transform="rotate(22 265 53)"/>
      <path d="M240 74c-5 10-5 18-1 25" stroke="#a9c085" stroke-width="2.2" fill="none"/>
      <path d="M258 74c4 9 4 16 0 22" stroke="#a9c085" stroke-width="2.2" fill="none"/>
    </g>
  </g>

  <!-- 책장 -->
  <g>
    ${poly([[shelfA, b1, sH], [shelfA, b2, sH], [0, b2, sH], [0, b1, sH]], C.woodL)}
    ${poly([[0, b2, 0], [shelfA, b2, 0], [shelfA, b2, sH], [0, b2, sH]], C.wood)}
    ${poly([[shelfA, b1, 0], [shelfA, b2, 0], [shelfA, b2, sH], [shelfA, b1, sH]], C.woodL, 'stroke="#ddc59f" stroke-width="1.4"')}
    ${shelfBooks}
    <path d="M${pt(shelfA, b1, sH)} L${pt(shelfA, b2, sH)}" stroke="#ddc59f" stroke-width="2"/>
    <g>
      <ellipse cx="${P(shelfA, 72, sH).x}" cy="${P(shelfA, 72, sH).y}" rx="11" ry="5.5" fill="#f7e8cf"/>
      <path d="M${P(shelfA, 72, sH).x - 9} ${P(shelfA, 72, sH).y - 1} c0-13 5-21 9-21s9 8 9 21z" fill="#bcd396"/>
      <ellipse cx="${P(shelfA, 152, sH).x}" cy="${P(shelfA, 152, sH).y}" rx="9" ry="4.5" fill="#f9dcd6"/>
      <path d="M${P(shelfA, 152, sH).x - 7} ${P(shelfA, 152, sH).y - 1} c0-9 4-15 7-15s7 6 7 15z" fill="#f3b2bd"/>
      <ellipse cx="${P(shelfA, 192, sH).x}" cy="${P(shelfA, 192, sH).y}" rx="7" ry="4" fill="#fffdf7" stroke="#e7dccb"/>
    </g>
  </g>

  <!-- 러그 -->
  <ellipse cx="195" cy="642" rx="154" ry="88" fill="url(#gRug)" opacity=".95"/>
  <ellipse cx="195" cy="642" rx="131" ry="73" fill="none" stroke="#fff4ef" stroke-width="4" stroke-dasharray="10 9" opacity=".9"/>
  <ellipse cx="195" cy="642" rx="104" ry="57" fill="#fbe3e0" opacity=".65"/>

  <!-- 책상 -->
  <g>
    <ellipse cx="196" cy="566" rx="92" ry="18" fill="#8a7b5f" opacity=".07"/>
    ${leg(dA1, dB1)}${leg(dA2, dB1)}${leg(dA1, dB2)}${leg(dA2, dB2)}
    ${poly([[dA1, dB1, dH], [dA2, dB1, dH], [dA2, dB2, dH], [dA1, dB2, dH]], C.woodL, 'stroke="#dcc19a" stroke-width="1.2"')}
    ${poly([[dA2, dB1, dH - dT], [dA2, dB2, dH - dT], [dA2, dB2, dH], [dA2, dB1, dH]], C.wood, 'stroke="#d3b485" stroke-width="1"')}
    ${poly([[dA1, dB2, dH - dT], [dA2, dB2, dH - dT], [dA2, dB2, dH], [dA1, dB2, dH]], C.woodD, 'stroke="#c9a878" stroke-width="1"')}
    <!-- 책상 위 소품 -->
    <g>
      <ellipse cx="${P(206, 188, dH).x}" cy="${P(206, 188, dH).y}" rx="10" ry="4.5" fill="#f9dcd6"/>
      <path d="M${P(206, 188, dH).x - 8} ${P(206, 188, dH).y - 1} v-13 h16 v13 z" fill="#f8cfc7" stroke="#eab3a8" stroke-width="1.1"/>
      <path d="M${P(206, 188, dH).x + 8} ${P(206, 188, dH).y - 11} c5 0 5 7 0 7" stroke="#eab3a8" stroke-width="1.8" fill="none"/>
      ${poly([[200, 244, dH], [236, 244, dH], [236, 244, dH + 13], [200, 244, dH + 13]], '#f6d79c', 'stroke="#e3c187" stroke-width=".9"')}
      ${poly([[202, 256, dH], [234, 256, dH], [234, 256, dH + 11], [202, 256, dH + 11]], '#c9dba4', 'stroke="#b0c78a" stroke-width=".9"')}
      <g>
        <ellipse cx="${P(272, 268, dH).x}" cy="${P(272, 268, dH).y}" rx="11" ry="5.5" fill="#f4e4cc" stroke="#e2d0b1" stroke-width="1.1"/>
        <path d="M${P(272, 268, dH).x} ${P(272, 268, dH).y - 5} c-11-7-13-18-7-26 9 4 13 15 7 26z" fill="#a9c085"/>
        <path d="M${P(272, 268, dH).x} ${P(272, 268, dH).y - 5} c9-5 13-16 9-24-9 2-15 13-9 24z" fill="#bfd3a0"/>
      </g>
      <g>
        <rect x="${P(180, 216, dH).x - 4}" y="${P(180, 216, dH).y - 15}" width="8" height="16" rx="2" fill="#f8d0c8"/>
        <path d="M${P(180, 216, dH).x} ${P(180, 216, dH).y - 15}v-9" stroke="#d9b48f" stroke-width="2.2" stroke-linecap="round"/>
      </g>
    </g>
  </g>

  <!-- 화분 (왼쪽 앞) -->
  <g>
    <ellipse cx="44" cy="700" rx="27" ry="9" fill="#8a7b5f" opacity=".09"/>
    <path d="M24 666h40l-6 34c-1 7-27 7-28 0z" fill="#f7e6cf" stroke="#e7d2b4" stroke-width="1.5"/>
    <path d="M44 666c-21-10-27-28-19-45 17 4 25 24 19 45z" fill="#a9c085"/>
    <path d="M44 666c19-8 27-24 21-41-17 2-27 21-21 41z" fill="#bfd3a0"/>
    <path d="M44 666c-6-17-2-32 8-40 8 12 6 28-8 40z" fill="#cfe0b2"/>
  </g>
  <!-- 화분 (오른쪽 앞) -->
  <g>
    <ellipse cx="350" cy="700" rx="27" ry="9" fill="#8a7b5f" opacity=".09"/>
    <path d="M332 668h38l-6 32c-1 7-25 7-26 0z" fill="#f9dcd6" stroke="#eebdb2" stroke-width="1.5"/>
    <path d="M351 668c-18-8-23-23-17-38 15 2 23 21 17 38z" fill="#bfd3a0"/>
    <path d="M351 668c16-6 23-20 19-35-15 0-23 17-19 35z" fill="#a9c085"/>
    <circle cx="351" cy="662" r="3" fill="#f6d79c"/>
  </g>

  <!-- 캐릭터 4 : 라벤더 (책상 위 · 확장 자리) -->
  <g class="tap" data-soon="1" data-bub="bub3" transform="translate(238 384) scale(.42)">
    ${CH_LAV}
  </g>
  <g class="room-bubble" id="bub3">
    <rect x="196" y="344" width="150" height="24" rx="12" fill="#fffdf7" stroke="#e9dcc6" stroke-width="1.3"/>
    <path d="M262 368l6 8 6-8z" fill="#fffdf7" stroke="#e9dcc6" stroke-width="1.3"/>
    <text class="bub-text" x="271" y="360" text-anchor="middle">다음에 채울 공간이에요 ✨</text>
  </g>

  <!-- 캐릭터 2 : 세이지 (확장 자리) -->
  <g class="tap" data-soon="1" data-bub="bub1" transform="translate(30 512) scale(.84)">
    ${CH_SAGE}
  </g>
  <g class="room-bubble" id="bub1">
    <rect x="24" y="456" width="150" height="24" rx="12" fill="#fffdf7" stroke="#e9dcc6" stroke-width="1.3"/>
    <path d="M90 480l6 8 6-8z" fill="#fffdf7" stroke="#e9dcc6" stroke-width="1.3"/>
    <text class="bub-text" x="99" y="472" text-anchor="middle">윤이가 채울 공간이에요 ✨</text>
  </g>

  <!-- 캐릭터 3 : 핑크 (확장 자리) -->
  <g class="tap" data-soon="1" data-bub="bub2" transform="translate(290 518) scale(.8)">
    ${CH_PINK}
  </g>
  <g class="room-bubble" id="bub2">
    <rect x="238" y="462" width="150" height="24" rx="12" fill="#fffdf7" stroke="#e9dcc6" stroke-width="1.3"/>
    <path d="M304 486l6 8 6-8z" fill="#fffdf7" stroke="#e9dcc6" stroke-width="1.3"/>
    <text class="bub-text" x="313" y="478" text-anchor="middle">윤이가 채울 공간이에요 ✨</text>
  </g>

  <!-- 캐릭터 1 : 다이어리 (유일한 입구) -->
  <ellipse cx="196" cy="668" rx="48" ry="13" fill="#8a7b5f" opacity=".10"/>
  <g class="tap" id="charDiary" data-go="diary" transform="translate(144 542) scale(1.06)">
    ${CH_DIARY}
  </g>
  <g class="room-bubble show" id="bubDiary">
    <rect x="146" y="512" width="110" height="30" rx="15" fill="#fffdf7" stroke="#e2d2b6" stroke-width="1.6"/>
    <path d="M195 542l6 9 6-9z" fill="#fffdf7" stroke="#e2d2b6" stroke-width="1.6"/>
    <text class="bub-text" x="201" y="532" text-anchor="middle" font-size="14">📔 다이어리</text>
  </g>
</svg>`;
  }

  window.renderRoom = room;
})();

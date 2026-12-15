/* ============================================================
   오늘의 감정 캐릭터 10종 (기쁨·행복·뿌듯·피곤·슬픔·화남·불안·우울·평온·그냥)
   보송보송 무광 크레용 파스텔 · 손그림처럼 울퉁불퉁한 윤곽선
   그라데이션/광택 없음 · 작고 앙증맞은 눈코입
   감정 선택기 · 다꾸 스티커 · 달력 도장에 모두 같은 그림을 써요.
   ============================================================ */
(function () {
  const FACE = '#4b4136';

  /* ── 결정적 난수(같은 그림이 늘 똑같이 나오게) ── */
  function seeded(seed) {
    let s = (seed * 9301 + 49297) % 233280;
    return function () {
      s = (s * 9301 + 49297) % 233280;
      return s / 233280;
    };
  }
  const n1 = (v) => Math.round(v * 10) / 10;

  /* ── 점들을 지나는 부드러운 닫힌 곡선 ── */
  function smooth(pts) {
    const n = pts.length;
    let d = `M${n1(pts[0][0])} ${n1(pts[0][1])}`;
    for (let i = 0; i < n; i++) {
      const p0 = pts[(i - 1 + n) % n];
      const p1 = pts[i];
      const p2 = pts[(i + 1) % n];
      const p3 = pts[(i + 2) % n];
      const c1x = p1[0] + (p2[0] - p0[0]) / 6;
      const c1y = p1[1] + (p2[1] - p0[1]) / 6;
      const c2x = p2[0] - (p3[0] - p1[0]) / 6;
      const c2y = p2[1] - (p3[1] - p1[1]) / 6;
      d += `C${n1(c1x)} ${n1(c1y)} ${n1(c2x)} ${n1(c2y)} ${n1(p2[0])} ${n1(p2[1])}`;
    }
    return d + 'Z';
  }

  /* ── 울퉁불퉁 몽글 몸통 ──
     n = 굴곡 수, amp = 굴곡 깊이, jit = 손그림 흔들림 */
  function blob(o) {
    const cx = o.cx, cy = o.cy, rx = o.rx, ry = o.ry;
    const n = o.n == null ? 4 : o.n;
    const amp = o.amp == null ? 0.06 : o.amp;
    const jit = o.jit == null ? 0.022 : o.jit;
    const samples = o.samples || 30;
    const rnd = seeded(o.seed || 5);
    const off = rnd() * 6.283;
    const pts = [];
    for (let i = 0; i < samples; i++) {
      const t = (i / samples) * Math.PI * 2;
      const r =
        1 +
        amp * Math.cos(n * t + off) +
        jit * Math.sin(3.3 * t + off * 2) +
        jit * 0.7 * Math.sin(5.9 * t + off * 3);
      pts.push([cx + Math.cos(t) * rx * r, cy + Math.sin(t) * ry * r]);
    }
    return smooth(pts);
  }

  const svg = (body) =>
    `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" class="mood-svg">${body}</svg>`;

  /* ── 얼굴 부품 ── */
  const dots = (y = 62, gap = 20, r = 3.4) =>
    `<circle cx="${60 - gap / 2}" cy="${y}" r="${r}" fill="${FACE}"/><circle cx="${60 + gap / 2}" cy="${y}" r="${r}" fill="${FACE}"/>`;

  const arcEye = (x, y, dir, w = 8) =>
    `<path d="M${x - w / 2} ${y}q${(w / 2) * dir} ${-5} ${w * dir} 0" stroke="${FACE}" stroke-width="3.2" fill="none" stroke-linecap="round"/>`;

  const smile = (y = 72, w = 13, d = 4.5) =>
    `<path d="M${60 - w / 2} ${y}c${w * 0.28} ${d} ${w * 0.72} ${d} ${w} 0" stroke="${FACE}" stroke-width="3.4" fill="none" stroke-linecap="round"/>`;

  const flatMouth = (y = 72, w = 9) =>
    `<path d="M${60 - w / 2} ${y}h${w}" stroke="${FACE}" stroke-width="3.2" stroke-linecap="round"/>`;

  const blush = (y = 70, dx = 24, op = 0.42) =>
    `<ellipse cx="${60 - dx}" cy="${y}" rx="6.4" ry="3.6" fill="#ee8f84" opacity="${op}"/>` +
    `<ellipse cx="${60 + dx}" cy="${y}" rx="6.4" ry="3.6" fill="#ee8f84" opacity="${op}"/>`;

  const heart = (x, y, s, fill) =>
    `<path d="M${x} ${y + s * 0.62}c${-s * 0.9} ${-s * 0.62} ${-s * 1.15} ${-s * 1.5} ${-s * 0.4} ${-s * 1.75} ${s * 0.3} ${-s * 0.2} ${s * 0.4} ${s * 0.05} ${s * 0.4} ${s * 0.28} 0 ${-s * 0.23} ${s * 0.1} ${-s * 0.48} ${s * 0.4} ${-s * 0.28} ${s * 0.75} ${s * 0.25} ${s * 0.5} ${s * 1.13} ${-s * 0.4} ${s * 1.75}z" fill="${fill}"/>`;

  const sparkle = (x, y, s, fill) =>
    `<path d="M${x} ${y - s}c${s * 0.18} ${s * 0.62} ${s * 0.38} ${s * 0.82} ${s} ${s} ${-s * 0.62} ${s * 0.18} ${-s * 0.82} ${s * 0.38} ${-s} ${s} ${-s * 0.18} ${-s * 0.62} ${-s * 0.38} ${-s * 0.82} ${-s} ${-s} ${s * 0.62} ${-s * 0.18} ${s * 0.82} ${-s * 0.38} ${s} ${-s}z" fill="${fill}"/>`;

  /* ── 9종 ───────────────────────────────────────── */
  const MOODS = [
    {
      id: 'joy', name: '기쁨', word: '>‿<', color: '#FBDC72', soft: '#FDF2C9',
      svg: svg(
        `<path d="${blob({ cx: 60, cy: 63, rx: 39, ry: 36, n: 3, amp: 0.07, seed: 7, jit: 0.02 })}" fill="#FBDC72"/>` +
        arcEye(51, 60, 1, 9) + arcEye(69, 60, -1, 9) +
        smile(71, 12, 5) +
        blush(70, 26, 0.34) +
        sparkle(99, 28, 6, '#FCEFB4')
      ),
    },
    {
      id: 'happy', name: '행복', word: '♥', color: '#FBB2C4', soft: '#FDE4EA',
      svg: svg(
        `<path d="${blob({ cx: 60, cy: 66, rx: 40, ry: 34, n: 2, amp: 0.05, seed: 12, jit: 0.018 })}" fill="#FBB2C4"/>` +
        heart(60, 22, 11, '#F58FA9') + heart(46, 16, 7, '#F9AFC2') + heart(74, 15, 6, '#F9AFC2') +
        dots(62, 21, 3.3) + smile(72, 15, 5.4) +
        blush(71, 25, 0.4)
      ),
    },
    {
      id: 'proud', name: '뿌듯', word: '✧', color: '#FBB888', soft: '#FDE7D2',
      svg: svg(
        `<path d="${blob({ cx: 60, cy: 63, rx: 39, ry: 34, n: 4, amp: 0.075, seed: 21, jit: 0.014 })}" fill="#FBB888"/>` +
        dots(61, 19, 3.2) +
        `<path d="M45 52q5-3.4 10-.6M65 51.4q5-2.8 10 .6" stroke="${FACE}" stroke-width="2.8" fill="none" stroke-linecap="round"/>` +
        smile(70, 11, 4) + blush(69, 25, 0.36)
      ),
    },
    {
      id: 'tired', name: '피곤', word: 'zZ', color: '#D9D6CE', soft: '#EFEDE7',
      svg: svg(
        `<ellipse cx="60" cy="84" rx="33" ry="5" fill="#c9c5bc" opacity=".22"/>` +
        `<path d="${blob({ cx: 60, cy: 72, rx: 40, ry: 23, n: 3, amp: 0.06, seed: 33, jit: 0.016 })}" fill="#D9D6CE"/>` +
        arcEye(50, 70, -1, 10) + arcEye(70, 70, 1, 10) +
        `<ellipse cx="60" cy="79" rx="4.2" ry="3.4" fill="${FACE}" opacity=".8"/>` +
        `<ellipse cx="60" cy="32" rx="8" ry="6.4" fill="none" stroke="#cfcbc2" stroke-width="2.6"/>`
      ),
    },
    {
      id: 'sad', name: '슬픔', word: 'ㅠ', color: '#94C2EC', soft: '#DCEEFB',
      svg: svg(
        `<path d="${blob({ cx: 60, cy: 62, rx: 39, ry: 37, n: 2, amp: 0.05, seed: 44, jit: 0.017 })}" fill="#94C2EC"/>` +
        dots(57, 21, 3.8) +
        smile(74, 14, -4.6) +
        `<path d="M50 64c-3 7-4 11-2.4 13.4 2.2 1.7 4.6-.4 4.2-3.6-.3-2.6-1-6.2-1.8-9.8z" fill="#5FA9DE"/>` +
        `<path d="M71 64c-3 7-4 11-2.4 13.4 2.2 1.7 4.6-.4 4.2-3.6-.3-2.6-1-6.2-1.8-9.8z" fill="#5FA9DE"/>`
      ),
    },
    {
      id: 'angry', name: '화남', word: '>︵<', color: '#F4768A', soft: '#FCD8DD',
      svg: svg(
        `<path d="${blob({ cx: 60, cy: 63, rx: 39, ry: 35, n: 4, amp: 0.085, seed: 55, jit: 0.02 })}" fill="#F4768A"/>` +
        dots(61, 19, 3.2) +
        `<path d="M44 50l11 5.4M76 50l-11 5.4" stroke="${FACE}" stroke-width="3.2" stroke-linecap="round"/>` +
        `<path d="M52 73q4-4 8 0 4 4 8 0" stroke="${FACE}" stroke-width="3.2" fill="none" stroke-linecap="round"/>`
      ),
    },
    {
      id: 'anxious', name: '불안', word: '…', color: '#B8A5E3', soft: '#E9E1F9',
      svg: svg(
        `<path d="${blob({ cx: 60, cy: 62, rx: 39, ry: 35, n: 5, amp: 0.085, seed: 66, jit: 0.016 })}" fill="#B8A5E3"/>` +
        dots(61, 22, 3.6) +
        `<path d="M54 74h12" stroke="${FACE}" stroke-width="3" stroke-linecap="round"/>` +
        `<path d="M92 40c3.6 1.6 5.8 4.8 4.6 7.8-1.2 3.2-4.6 4.6-7 2.2-2.2-2.4-1.2-6 2.4-10z" fill="#9F8DD3" opacity=".95"/>`
      ),
    },
    {
      id: 'gloomy', name: '우울', word: '· ·', color: '#B9B6B0', soft: '#E6E4DF',
      svg: svg(
        `<ellipse cx="60" cy="98" rx="26" ry="4.4" fill="#a9a69f" opacity=".2"/>` +
        `<path d="${blob({ cx: 60, cy: 66, rx: 38, ry: 32, n: 3, amp: 0.055, seed: 77, jit: 0.02 })}" fill="#B9B6B0"/>` +
        dots(62, 19, 3.1) +
        `<path d="M52 76q8-5.4 16 0" stroke="${FACE}" stroke-width="3.2" fill="none" stroke-linecap="round"/>`
      ),
    },
    {
      id: 'calm', name: '평온', word: '-ㅡ-', color: '#A8D2AE', soft: '#E2F0E3',
      svg: svg(
        `<path d="${blob({ cx: 60, cy: 62, rx: 39, ry: 34, n: 4, amp: 0.08, seed: 88, jit: 0.016 })}" fill="#A8D2AE"/>` +
        arcEye(50, 62, 1, 9) + arcEye(70, 62, -1, 9) +
        smile(73, 11, 3.4) + blush(72, 25, 0.3)
      ),
    },
  ];

  /* 10번째 — 그냥 (하늘민트 멍한 유령) */
  MOODS.push({
    id: 'blank', name: '그냥', word: '• _ •', color: '#C4E1DE', soft: '#E7F4F2',
    svg: svg(
      `<path d="${blob({ cx: 60, cy: 64, rx: 39, ry: 34, n: 3, amp: 0.05, seed: 101, jit: 0.018 })}" fill="#C4E1DE"/>` +
      `<circle cx="49" cy="64" r="3.6" fill="${FACE}"/><circle cx="71" cy="64" r="3.6" fill="${FACE}"/>` +
      `<path d="M53 76h14" stroke="${FACE}" stroke-width="3" stroke-linecap="round"/>`
    ),
  });

  /* ============================================================
     날씨 · 컨디션 · 활동/간식 · 일상 (2번·1번 사진 스타일)
     테두리·광택 없는 무광 파스텔 + 점 눈코입 손그림
     ============================================================ */
  MOODS.forEach((m) => { m.group = '감정'; });

  /* 노란 해 살 */
  const sunRays = (() => {
    let s = '';
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 - Math.PI / 2;
      const x1 = 60 + Math.cos(a) * 37.5, y1 = 60 + Math.sin(a) * 37.5;
      const x2 = 60 + Math.cos(a) * 46, y2 = 60 + Math.sin(a) * 46;
      s += `<path d="M${n1(x1)} ${n1(y1)}L${n1(x2)} ${n1(y2)}" stroke="#F6CB58" stroke-width="5.4" stroke-linecap="round"/>`;
    }
    return s;
  })();

  /* ── 날씨 3종 ── */
  const WEATHER = [
    {
      id: 'sunny', name: '맑음', word: '☀', color: '#FBDC72', soft: '#FDF2C9', group: '날씨',
      svg: svg(
        sunRays +
        `<path d="${blob({ cx: 60, cy: 61, rx: 32, ry: 32, n: 3, amp: 0.05, seed: 141, jit: 0.016 })}" fill="#FBDC72"/>` +
        dots(58, 18, 3.3) + smile(67, 12, 4.4) + blush(67, 21, 0.32)
      ),
    },
    {
      id: 'cloudy', name: '흐림', word: '☁', color: '#CBC8C1', soft: '#EFEDE8', group: '날씨',
      svg: svg(
        `<g fill="#CBC8C1">
          <circle cx="41" cy="58" r="17"/><circle cx="62" cy="48" r="21"/><circle cx="82" cy="59" r="15"/>
          <rect x="26" y="55" width="64" height="23" rx="11.5"/>
        </g>` +
        dots(63, 16, 3.1) + smile(72, 11, 3.4)
      ),
    },
    {
      id: 'rainy', name: '비', word: '☂', color: '#A6DFCE', soft: '#DEF3EC', group: '날씨',
      svg: svg(
        `<path d="M22 62a38 33 0 0 1 76 0c-6.5-5-12.7-5-19 0-6.3-6-12.7-6-19 0-6.3-6-12.7-6-19 0-6.3-5-12.5-5-19 0z" fill="#A6DFCE"/>` +
        `<path d="M60 62v21c0 6.2 4.6 9.6 9.8 8.2" stroke="#7FC9B6" stroke-width="6" fill="none" stroke-linecap="round"/>` +
        `<path d="M37 82l-1.4 6M84 80l-1.4 6" stroke="#BFE3F2" stroke-width="3.6" stroke-linecap="round"/>` +
        `<circle cx="60" cy="26" r="3" fill="#8FD2C0"/>`
      ),
    },
  ];

  /* ── 감정·컨디션 6종 ── */
  const FEELING = [
    {
      id: 'excited', name: '신남', word: '><', color: '#FBB0C9', soft: '#FDE3EC', group: '감정',
      svg: svg(
        `<path d="${blob({ cx: 60, cy: 63, rx: 38, ry: 35, n: 3, amp: 0.06, seed: 151, jit: 0.018 })}" fill="#FBB0C9"/>` +
        `<path d="M46 54l7.5 6.6-7.5 6.6M74 54l-7.5 6.6 7.5 6.6" stroke="${FACE}" stroke-width="3.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>` +
        `<ellipse cx="60" cy="75" rx="6.6" ry="5.2" fill="${FACE}" opacity=".82"/>` +
        blush(67, 24, 0.34) + sparkle(98, 28, 5.6, '#FCE7B0')
      ),
    },
    {
      id: 'surprised', name: '놀람', word: 'O!', color: '#FBAC6C', soft: '#FDE2C9', group: '감정',
      svg: svg(
        `<path d="${blob({ cx: 60, cy: 63, rx: 38, ry: 36, n: 4, amp: 0.05, seed: 161, jit: 0.016 })}" fill="#FBAC6C"/>` +
        dots(60, 21, 3.7) +
        `<ellipse cx="60" cy="74" rx="5.2" ry="6.2" fill="${FACE}"/>` +
        `<path d="M92 32l4.6-4.6M94 42h5.4" stroke="#F6D08C" stroke-width="3.4" stroke-linecap="round"/>`
      ),
    },
    {
      id: 'sick', name: '아픔', word: '', color: '#E9DDC9', soft: '#F6F0E4', group: '감정',
      svg: svg(
        `<path d="${blob({ cx: 60, cy: 62, rx: 38, ry: 36, n: 3, amp: 0.05, seed: 171, jit: 0.016 })}" fill="#E9DDC9"/>` +
        `<path d="M44 50q5 4.8 10 0M66 50q5 4.8 10 0" stroke="${FACE}" stroke-width="3.1" fill="none" stroke-linecap="round"/>` +
        `<path d="M35 68H23M85 68h12" stroke="#DBD3C2" stroke-width="3.6" stroke-linecap="round"/>` +
        `<rect x="35" y="57" width="50" height="31" rx="14" fill="#FFFDF8" stroke="#E7E1D3" stroke-width="1.6"/>` +
        `<path d="M43 67h34M43 76h34" stroke="#E7E1D3" stroke-width="2.4" stroke-linecap="round"/>` + blush(56, 25, 0.3)
      ),
    },
    {
      id: 'awkward', name: '당황', word: ';;', color: '#C9B9E8', soft: '#EBE4F8', group: '감정',
      svg: svg(
        `<path d="${blob({ cx: 60, cy: 63, rx: 38, ry: 35, n: 4, amp: 0.055, seed: 181, jit: 0.016 })}" fill="#C9B9E8"/>` +
        dots(60, 20, 3.4) + flatMouth(74, 11) +
        `<path d="M94 38c4 6.4 5.4 9.6 3.6 12.2-1.8 2.7-5.8 2.4-7.2-.5-1.4-2.8-.2-5.8 3.6-11.7z" fill="#8FC6EA"/>`
      ),
    },
    {
      id: 'sleepy', name: '졸림', word: 'zZ', color: '#A7CBEE', soft: '#DFEDFB', group: '감정',
      svg: svg(
        `<path d="${blob({ cx: 60, cy: 64, rx: 38, ry: 34, n: 3, amp: 0.05, seed: 191, jit: 0.016 })}" fill="#A7CBEE"/>` +
        `<path d="M45 58q5 5.4 10 0M65 58q5 5.4 10 0" stroke="${FACE}" stroke-width="3.1" fill="none" stroke-linecap="round"/>` +
        `<ellipse cx="60" cy="73" rx="4.4" ry="3.4" fill="${FACE}" opacity=".78"/>` +
        `<text x="84" y="42" font-family="sans-serif" font-size="17" font-weight="700" fill="#8FB3D8">z</text>` +
        `<text x="95" y="31" font-family="sans-serif" font-size="12" font-weight="700" fill="#B2CDE8">z</text>`
      ),
    },
    {
      id: 'lovely', name: '사랑', word: '♥', color: '#F9AFC0', soft: '#FDE1E8', group: '감정',
      svg: svg(
        `<path d="${blob({ cx: 60, cy: 66, rx: 38, ry: 33, n: 3, amp: 0.05, seed: 201, jit: 0.016 })}" fill="#F9AFC0"/>` +
        heart(60, 24, 9.6, '#F27D97') + heart(44, 30, 5.4, '#F8A6BC') + heart(78, 27, 4.6, '#F8A6BC') +
        heart(51, 60, 6, FACE) + heart(69, 60, 6, FACE) +
        smile(75, 12, 3.6) + blush(72, 25, 0.42)
      ),
    },
  ];

  /* ── 활동·간식 3종 ── */
  const ACTIVITY = [
    {
      id: 'coffee', name: '커피', word: '☕', color: '#F7B7C4', soft: '#FCE6EB', group: '활동',
      svg: svg(
        `<path d="M80 56c9.6 0 12.6 6 12.6 11.6S89.6 79 80 79" stroke="#F2A7B6" stroke-width="7" fill="none" stroke-linecap="round"/>` +
        `<path d="M45 34c3-5 0-8 3-12M62 34c3-5 0-8 3-12" stroke="#E4DACA" stroke-width="3.4" fill="none" stroke-linecap="round"/>` +
        `<rect x="28" y="44" width="54" height="39" rx="10" fill="#F7B7C4"/>` +
        `<ellipse cx="55" cy="45" rx="27" ry="6.4" fill="#8D6A52"/>` +
        heart(55, 60, 5.6, '#FFFDF8')
      ),
    },
    {
      id: 'dessert', name: '디저트', word: '🍮', color: '#FBE1A4', soft: '#FDF3D8', group: '활동',
      svg: svg(
        `<path d="M60 31c.6-8 5.6-11.6 12-11.6" stroke="#A9793F" stroke-width="3" fill="none" stroke-linecap="round"/>` +
        `<circle cx="60" cy="38" r="7.4" fill="#E8674F"/>` +
        `<path d="M34 58c0-7 11-11 26-11s26 4 26 11z" fill="#E9A24E"/>` +
        `<path d="M34 58h52l-6.4 30c-.8 4.2-4.2 6.2-8.2 6.2H48.6c-4 0-7.4-2-8.2-6.2z" fill="#FBE1A4"/>` +
        `<path d="M47 74h26" stroke="#F3CE86" stroke-width="3.4" stroke-linecap="round"/>`
      ),
    },
    {
      id: 'movie', name: '영화', word: '🍿', color: '#CFE4F6', soft: '#E6F1FB', group: '활동',
      svg: svg(
        `<defs><clipPath id="hcPopClip"><path d="M34 54h52l-6 34c-.7 4.2-4 6.4-8 6.4H48c-4 0-7.3-2.2-8-6.4z"/></clipPath></defs>` +
        `<g fill="#FDF0C8"><circle cx="40" cy="48" r="10"/><circle cx="53" cy="38" r="11"/><circle cx="67" cy="39" r="11"/><circle cx="79" cy="48" r="9"/></g>` +
        `<g fill="#FFFDF8"><circle cx="46" cy="49" r="5.6"/><circle cx="72" cy="48" r="5"/></g>` +
        `<path d="M34 54h52l-6 34c-.7 4.2-4 6.4-8 6.4H48c-4 0-7.3-2.2-8-6.4z" fill="#CFE4F6"/>` +
        `<g clip-path="url(#hcPopClip)"><path d="M50 50v46M66 50v46" stroke="#FFFDF8" stroke-width="8" opacity=".9"/></g>`
      ),
    },
  ];

  /* ── 일상 6종 ── */
  const DAILY = [
    {
      id: 'video', name: '영상', word: '▶', color: '#403A35', soft: '#E9E5E0', group: '일상',
      svg: svg(
        `<rect x="22" y="28" width="76" height="64" rx="18" fill="#403A35"/>` +
        `<path d="M48 76V44l24 32V44" stroke="#EE5A46" stroke-width="9.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>` +
        sparkle(103, 24, 5.2, '#F7D06B')
      ),
    },
    {
      id: 'youtube', name: '유튜브', word: '▶', color: '#F2706F', soft: '#FBE0DF', group: '일상',
      svg: svg(
        `<rect x="24" y="38" width="72" height="48" rx="16" fill="#F2706F"/>` +
        `<path d="M53 50.4c-3.2-1.8-5.4-.2-5.4 3.4v12.4c0 3.6 2.2 5.2 5.4 3.4l13.6-6.2c3.2-1.5 3.2-5.3 0-6.8z" fill="#FFFDF8"/>` +
        sparkle(102, 28, 4.4, '#FAD7A0')
      ),
    },
    {
      id: 'reading', name: '독서', word: '📖', color: '#CFE0B4', soft: '#EAF1DC', group: '일상',
      svg: svg(
        `<path d="M60 42c-8-6-17.6-8.4-27.6-8.4-3 0-4.4 1.4-4.4 4v34c0 2.6 1.4 4 4.4 4 10 0 19.6 2.4 27.6 8.4z" fill="#CFE0B4"/>` +
        `<path d="M60 42c8-6 17.6-8.4 27.6-8.4 3 0 4.4 1.4 4.4 4v34c0 2.6-1.4 4-4.4 4-10 0-19.6 2.4-27.6 8.4z" fill="#F9C6D2"/>` +
        `<path d="M60 42v42" stroke="#EFE7D6" stroke-width="3" stroke-linecap="round"/>` +
        `<path d="M36 52h14M36 61h14M70 52h14M70 61h14" stroke="#FFFDF8" stroke-width="3.2" opacity=".92" stroke-linecap="round"/>`
      ),
    },
    {
      id: 'game', name: '게임', word: '🎮', color: '#CDBEEA', soft: '#EBE4F8', group: '일상',
      svg: svg(
        `<rect x="20" y="40" width="80" height="46" rx="17" fill="#CDBEEA"/>` +
        `<rect x="32" y="48" width="36" height="29" rx="8" fill="#F6F3FB"/>` +
        `<circle cx="45" cy="60" r="2.7" fill="#8A7BB5"/><circle cx="55" cy="60" r="2.7" fill="#8A7BB5"/>` +
        `<path d="M46 68q4 3.4 8 0" stroke="#8A7BB5" stroke-width="2.4" fill="none" stroke-linecap="round"/>` +
        `<path d="M77 62v12M71 68h12" stroke="#9E8FC9" stroke-width="4.4" stroke-linecap="round"/>` +
        `<circle cx="90" cy="62" r="3.4" fill="#F7B7C4"/><circle cx="90" cy="71" r="3.4" fill="#FFF3C9"/>`
      ),
    },
    {
      id: 'study', name: '공부', word: '✎', color: '#F7CE7B', soft: '#FCEFD2', group: '일상',
      svg: svg(
        `<rect x="24" y="26" width="50" height="66" rx="9" fill="#FFFDF8" stroke="#E7E0D0" stroke-width="2.6"/>` +
        `<path d="M35 44h28M35 55h28M35 66h19" stroke="#DFEBCB" stroke-width="4" stroke-linecap="round"/>` +
        `<g transform="rotate(38 82 62)"><rect x="76" y="22" width="13" height="48" rx="3.4" fill="#F7CE7B"/><path d="M76 70h13l-6.5 11z" fill="#F3D6AE"/><path d="M79.4 79l3.1-5.4 3.1 5.4z" fill="#5A5043"/></g>`
      ),
    },
    {
      id: 'outing', name: '외출', word: '🧺', color: '#F6CB9C', soft: '#FCEBD8', group: '일상',
      svg: svg(
        `<path d="M47 54c0-11 5.4-17.4 13-17.4S73 43 73 54" stroke="#E9B47C" stroke-width="6.4" fill="none" stroke-linecap="round"/>` +
        `<path d="M32 54h56l-4.6 30.4c-.6 4-3.6 6-7.4 6H44c-3.8 0-6.8-2-7.4-6z" fill="#F6CB9C"/>` +
        `<path d="M42 66h36" stroke="#E9B47C" stroke-width="3.4" stroke-linecap="round"/>` +
        `<circle cx="60" cy="73" r="3.4" fill="#E9B47C"/>`
      ),
    },
  ];

  const ALL = MOODS.concat(WEATHER, FEELING, ACTIVITY, DAILY);
  window.MOODS = ALL;
  window.MOOD_BY_ID = ALL.reduce((m, x) => ((m[x.id] = x), m), {});
  window.MOOD_GROUPS = ['날씨', '감정', '활동', '일상'];
})();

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

  window.MOODS = MOODS;
  window.MOOD_BY_ID = MOODS.reduce((m, x) => ((m[x.id] = x), m), {});
})();

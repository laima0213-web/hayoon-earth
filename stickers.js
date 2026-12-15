/* ============================================================
   다꾸 스티커 70종 — 직접 그린 SVG + 이모지
   테이프 · 하트 · 별 · 꽃 · 체리 · 리본 · 감정 · 동물 · 음식 · 날씨
   ============================================================ */
(function () {
  const S = (body, vb = '0 0 100 100') =>
    `<svg viewBox="${vb}" xmlns="http://www.w3.org/2000/svg">${body}</svg>`;

  const HEART = 'M50 84C28 69 12 56 12 39 12 26 22 17 34 17c7 0 13 4 16 9 3-5 9-9 16-9 12 0 22 9 22 22 0 17-16 30-38 45z';
  const STAR = 'M50 11l11.5 25.5L89 39.5 68.5 58l5.2 27.2L50 72l-23.7 13.2L31.5 58 11 39.5l27.5-3z';

  const TAPE = (fill, stripe) => `
    <g transform="rotate(-7 50 50)">
      <rect x="2" y="33" width="96" height="34" rx="2" fill="${fill}"/>
      <g stroke="${stripe}" stroke-width="8" opacity=".55">
        <path d="M14 33v34M34 33v34M54 33v34M74 33v34M94 33v34"/>
      </g>
    </g>`;

  const STICKERS = [
    /* ── 마스킹테이프 ── */
    { id: 'tape-sage', cat: '테이프', name: '세이지 테이프', size: 96, svg: S(TAPE('#e9eedb', '#cddbab')) },
    { id: 'tape-cherry', cat: '테이프', name: '체리 테이프', size: 96, svg: S(`
      <g transform="rotate(-7 50 50)">
        <rect x="2" y="33" width="96" height="34" rx="2" fill="#fbe2dc"/>
        <g fill="#ef9f92"><circle cx="16" cy="50" r="4"/><circle cx="36" cy="44" r="3"/><circle cx="56" cy="54" r="4"/><circle cx="76" cy="46" r="3"/><circle cx="92" cy="55" r="3.5"/></g>
      </g>`) },
    { id: 'tape-grid', cat: '테이프', name: '모눈 테이프', size: 96, svg: S(`
      <g transform="rotate(-7 50 50)">
        <rect x="2" y="33" width="96" height="34" rx="2" fill="#fdfcf6" opacity=".95"/>
        <g stroke="#b9caa1" stroke-width="1.6" opacity=".8">
          <path d="M2 42h96M2 50h96M2 58h96M18 33v34M38 33v34M58 33v34M78 33v34"/>
        </g>
      </g>`) },
    { id: 'tape-kraft', cat: '테이프', name: '크라프트 테이프', size: 96, svg: S(`
      <g transform="rotate(6 50 50)">
        <rect x="2" y="33" width="96" height="34" rx="2" fill="#e2d2b4"/>
        <g stroke="#c9b48d" stroke-width="2" stroke-dasharray="5 5"><path d="M8 50h84"/></g>
      </g>`) },
    { id: 'tape-heart', cat: '테이프', name: '하트 테이프', size: 96, svg: S(`
      <g transform="rotate(-7 50 50)">
        <rect x="2" y="33" width="96" height="34" rx="2" fill="#fdeef0"/>
        <g fill="#f6b6bd">
          <path d="M18 44c2-3 7-1 7 3 0 4-5 7-7 8-2-1-7-4-7-8 0-4 5-6 7-3z"/>
          <path d="M48 44c2-3 7-1 7 3 0 4-5 7-7 8-2-1-7-4-7-8 0-4 5-6 7-3z"/>
          <path d="M78 44c2-3 7-1 7 3 0 4-5 7-7 8-2-1-7-4-7-8 0-4 5-6 7-3z"/>
        </g>
      </g>`) },
    { id: 'tape-mint', cat: '테이프', name: '민트 테이프', size: 96, svg: S(TAPE('#e2f1e9', '#bfdccc')) },

    /* ── 하트 ── */
    { id: 'heart-coral', cat: '하트', name: '코랄 하트', size: 58, svg: S(`<path d="${HEART}" fill="#ef8a76"/>`) },
    { id: 'heart-line', cat: '하트', name: '하트 라인', size: 58, svg: S(`<path d="${HEART}" fill="none" stroke="#e2593f" stroke-width="5" stroke-linejoin="round"/>`) },
    { id: 'heart-double', cat: '하트', name: '두 하트', size: 66, svg: S(`
      <g transform="translate(-8 4) scale(.72)"><path d="${HEART}" fill="#f9c3b8"/></g>
      <g transform="translate(26 22) scale(.72)"><path d="${HEART}" fill="#ef8a76"/></g>`) },
    { id: 'heart-sparkle', cat: '하트', name: '반짝 하트', size: 62, svg: S(`
      <path d="${HEART}" fill="#f5a68f"/>
      <path d="M84 16l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill="#fff3cf"/>
      <circle cx="20" cy="24" r="3" fill="#fff3cf"/>`) },
    { id: 'heart-dot', cat: '하트', name: '물방울 하트', size: 62, svg: S(`
      <path d="${HEART}" fill="none" stroke="#ef9f92" stroke-width="4" stroke-dasharray="7 6" stroke-linejoin="round"/>`) },
    { id: 'heart-small', cat: '하트', name: '꼬마 하트', size: 38, svg: S(`<path d="${HEART}" fill="#f7b8ad"/>`) },

    /* ── 별 · 반짝이 ── */
    { id: 'star-gold', cat: '별·반짝', name: '별', size: 56, svg: S(`<path d="${STAR}" fill="#f7d27a"/>`) },
    { id: 'star-line', cat: '별·반짝', name: '별 라인', size: 56, svg: S(`<path d="${STAR}" fill="none" stroke="#e9b95d" stroke-width="4.5" stroke-linejoin="round"/>`) },
    { id: 'sparkle-4', cat: '별·반짝', name: '반짝', size: 54, svg: S(`<path d="M50 6c3 22 15 34 37 37-22 3-34 15-37 37-3-22-15-34-37-37 22-3 34-15 37-37z" fill="#f8d98d"/>`) },
    { id: 'sparkle-mini', cat: '별·반짝', name: '꼬마 반짝', size: 30, svg: S(`<path d="M50 10c3 18 12 27 30 30-18 3-27 12-30 30-3-18-12-27-30-30 18-3 27-12 30-30z" fill="#fff0c4"/>`) },
    { id: 'shooting', cat: '별·반짝', name: '별똥별', size: 74, svg: S(`
      <path d="${STAR}" fill="#f6cf72" transform="translate(34 26) scale(.6)"/>
      <path d="M8 80L34 54M16 88L30 74M2 66L22 46" stroke="#f3c9a8" stroke-width="4" stroke-linecap="round" opacity=".85"/>`) },
    { id: 'moon', cat: '별·반짝', name: '달', size: 52, svg: S(`<path d="M64 14a38 38 0 1 0 20 64A30 30 0 0 1 64 14z" fill="#f9e6b0"/>`) },
    { id: 'sun', cat: '별·반짝', name: '해', size: 56, svg: S(`
      <circle cx="50" cy="50" r="20" fill="#fbd479"/>
      <g stroke="#f5c25a" stroke-width="4.5" stroke-linecap="round">
        <path d="M50 14v10M50 76v10M14 50h10M76 50h10M25 25l7 7M68 68l7 7M75 25l-7 7M32 68l-7 7"/>
      </g>`) },
    { id: 'rainbow', cat: '별·반짝', name: '무지개', size: 76, svg: S(`
      <g fill="none" stroke-width="7" stroke-linecap="round">
        <path d="M14 74a36 36 0 0 1 72 0" stroke="#f4a7a0"/>
        <path d="M22 74a28 28 0 0 1 56 0" stroke="#f8d18a"/>
        <path d="M30 74a20 20 0 0 1 40 0" stroke="#bcd9a0"/>
        <path d="M38 74a12 12 0 0 1 24 0" stroke="#b3cfe8"/>
      </g>`) },

    /* ── 꽃 · 클로버 ── */
    { id: 'clover', cat: '꽃·클로버', name: '네잎클로버', size: 54, svg: S(`
      <g fill="#a6c078"><circle cx="40" cy="34" r="13"/><circle cx="60" cy="40" r="13"/><circle cx="60" cy="60" r="13"/><circle cx="40" cy="66" r="13"/></g>
      <path d="M50 54c1 16-1 26-6 34" stroke="#8dab63" stroke-width="4" fill="none" stroke-linecap="round"/>`) },
    { id: 'daisy', cat: '꽃·클로버', name: '데이지', size: 50, svg: S(`
      <g fill="#fdfdf8" stroke="#eadcc8" stroke-width="1.5">
        <ellipse cx="50" cy="26" rx="9" ry="15"/><ellipse cx="50" cy="74" rx="9" ry="15"/>
        <ellipse cx="26" cy="50" rx="15" ry="9"/><ellipse cx="74" cy="50" rx="15" ry="9"/>
        <ellipse cx="33" cy="33" rx="9" ry="14" transform="rotate(-45 33 33)"/>
        <ellipse cx="67" cy="33" rx="9" ry="14" transform="rotate(45 67 33)"/>
        <ellipse cx="33" cy="67" rx="9" ry="14" transform="rotate(45 33 67)"/>
        <ellipse cx="67" cy="67" rx="9" ry="14" transform="rotate(-45 67 67)"/>
      </g>
      <circle cx="50" cy="50" r="11" fill="#f6cf6f"/>`) },
    { id: 'tulip', cat: '꽃·클로버', name: '튤립', size: 50, svg: S(`
      <path d="M50 26c9 0 16 9 16 18 0 15-9 24-16 29-7-5-16-14-16-29 0-9 7-18 16-18z" fill="#ef9a8c"/>
      <path d="M50 26v47" stroke="#e07f70" stroke-width="2.5"/>
      <path d="M50 60c0 14 2 22 6 28" stroke="#a6c078" stroke-width="4" fill="none" stroke-linecap="round"/>
      <path d="M50 68c-8-2-12-8-12-14 8 0 12 6 12 14z" fill="#a6c078"/>`) },
    { id: 'blossom', cat: '꽃·클로버', name: '벚꽃', size: 48, svg: S(`
      <g fill="#f9c7cf"><g transform="translate(50 50)">
        <ellipse cx="0" cy="-18" rx="9" ry="14"/><ellipse cx="17" cy="-6" rx="9" ry="14" transform="rotate(72 17 -6)"/>
        <ellipse cx="11" cy="15" rx="9" ry="14" transform="rotate(144 11 15)"/><ellipse cx="-11" cy="15" rx="9" ry="14" transform="rotate(216 -11 15)"/>
        <ellipse cx="-17" cy="-6" rx="9" ry="14" transform="rotate(288 -17 -6)"/>
      </g></g><circle cx="50" cy="50" r="6" fill="#f6de9a"/>`) },
    { id: 'leaf', cat: '꽃·클로버', name: '잎사귀', size: 52, svg: S(`
      <path d="M30 82C20 56 34 26 76 16c6 24-4 54-26 64-8 4-16 4-20 2z" fill="#b7cf90"/>
      <path d="M32 78C44 60 56 44 72 26" stroke="#93b06a" stroke-width="2.5" fill="none"/>`) },
    { id: 'flower-soft', cat: '꽃·클로버', name: '꽃 한 송이', size: 48, svg: S(`
      <g fill="#f6c1b6"><circle cx="50" cy="30" r="11"/><circle cx="70" cy="44" r="11"/><circle cx="62" cy="66" r="11"/><circle cx="38" cy="66" r="11"/><circle cx="30" cy="44" r="11"/></g>
      <circle cx="50" cy="50" r="8" fill="#f7e2ad"/>`) },
    { id: 'branch', cat: '꽃·클로버', name: '꽃가지', size: 62, svg: S(`
      <path d="M18 88C34 70 46 50 52 22" stroke="#a6b98a" stroke-width="3" fill="none" stroke-linecap="round"/>
      <g fill="#f9cbd2"><circle cx="52" cy="22" r="7"/><circle cx="38" cy="42" r="6"/><circle cx="60" cy="46" r="6"/><circle cx="30" cy="62" r="5"/></g>
      <g fill="#b7cf90"><ellipse cx="44" cy="34" rx="7" ry="4" transform="rotate(-30 44 34)"/><ellipse cx="64" cy="62" rx="7" ry="4" transform="rotate(-40 64 62)"/></g>`) },

    /* ── 체리 ── */
    { id: 'cherry-pair', cat: '체리', name: '체리', size: 56, svg: S(`
      <path d="M50 20c-4 10-14 16-22 22M50 20c4 8 12 14 20 20" stroke="#9fb573" stroke-width="3" fill="none" stroke-linecap="round"/>
      <circle cx="26" cy="48" r="13" fill="#ec7f6f"/><circle cx="66" cy="46" r="13" fill="#ec7f6f"/>
      <circle cx="22" cy="44" r="3.6" fill="#fff" opacity=".6"/><circle cx="62" cy="42" r="3.6" fill="#fff" opacity=".6"/>
      <path d="M50 20c-2-6 2-10 9-9" stroke="#9fb573" stroke-width="3" fill="none" stroke-linecap="round"/>`) },
    { id: 'cherry-one', cat: '체리', name: '체리 한 알', size: 44, svg: S(`
      <circle cx="50" cy="60" r="20" fill="#ec7f6f"/>
      <circle cx="43" cy="53" r="5" fill="#fff" opacity=".6"/>
      <path d="M50 40c0-12 8-18 18-18" stroke="#9fb573" stroke-width="3.5" fill="none" stroke-linecap="round"/>
      <path d="M60 22c8 0 12-6 12-6" stroke="#9fb573" stroke-width="3" fill="none" stroke-linecap="round"/>`) },
    { id: 'cherry-jar', cat: '체리', name: '체리 통조림', size: 58, svg: S(`
      <rect x="26" y="26" width="48" height="56" rx="8" fill="#fde9e3" stroke="#efb3a5" stroke-width="2"/>
      <rect x="22" y="18" width="56" height="12" rx="4" fill="#efb3a5"/>
      <g fill="#ec7f6f"><circle cx="42" cy="52" r="8"/><circle cx="60" cy="58" r="8"/><circle cx="48" cy="70" r="8"/></g>
      <path d="M38 40c-2-10 4-14 10-14" stroke="#9fb573" stroke-width="2.5" fill="none"/>`) },
    { id: 'cherry-branch', cat: '체리', name: '체리 가지', size: 66, svg: S(`
      <path d="M12 84C30 66 52 46 84 28" stroke="#a8b98c" stroke-width="3.5" fill="none" stroke-linecap="round"/>
      <g fill="#ec7f6f"><circle cx="60" cy="48" r="11"/><circle cx="78" cy="60" r="11"/><circle cx="40" cy="62" r="9"/></g>
      <g fill="#b7cf90"><ellipse cx="46" cy="38" rx="10" ry="5" transform="rotate(-35 46 38)"/><ellipse cx="72" cy="34" rx="10" ry="5" transform="rotate(-20 72 34)"/></g>`) },

    /* ── 리본 · 프레임 ── */
    { id: 'bow', cat: '리본·프레임', name: '리본', size: 56, svg: S(`
      <path d="M50 46 20 34c-6-3-11 3-8 10 3 9 13 13 22 11l16-5z" fill="#f2b3a2"/>
      <path d="M50 46 80 34c6-3 11 3 8 10-3 9-13 13-22 11l-16-5z" fill="#f2b3a2"/>
      <circle cx="50" cy="48" r="8" fill="#eb9c88"/>
      <path d="M45 54c-2 12-4 20-10 26M55 54c2 12 4 20 10 26" stroke="#eb9c88" stroke-width="5" fill="none" stroke-linecap="round"/>`) },
    { id: 'bow-ribbon', cat: '리본·프레임', name: '긴 리본', size: 70, svg: S(`
      <path d="M50 50c-14 0-30-4-36-12-6 6-6 14 0 20 8 6 24 8 36 6z" fill="#f6c7bb"/>
      <path d="M50 50c14 0 30-4 36-12 6 6 6 14 0 20-8 6-24 8-36 6z" fill="#f6c7bb"/>
      <path d="M44 58c-4 10-10 20-18 26M56 58c4 10 10 20 18 26" stroke="#f6c7bb" stroke-width="7" fill="none" stroke-linecap="round"/>
      <circle cx="50" cy="52" r="9" fill="#eeae9f"/>`) },
    { id: 'polaroid', cat: '리본·프레임', name: '폴라로이드', size: 74, svg: S(`
      <rect x="10" y="12" width="80" height="80" rx="4" fill="#fffdf9" stroke="#ece2d2" stroke-width="2"/>
      <rect x="18" y="20" width="64" height="48" rx="2" fill="#eaf3dc"/>
      <circle cx="34" cy="34" r="7" fill="#f7d27a"/>
      <path d="M18 62c9-11 18-11 27 0 8-7 15-7 22 0v6H18z" fill="#c9dba4"/>
      <path d="M52 72c2-3 7-1 7 3 0 4-4 6-7 8-3-2-7-4-7-8 0-4 5-6 7-3z" fill="#f3b3ad"/>
      <path d="M20 78h40" stroke="#f0e7d6" stroke-width="2" stroke-linecap="round"/>`) },
    { id: 'tag', cat: '리본·프레임', name: '라벨 태그', size: 64, svg: S(`
      <path d="M52 18l30 30-22 22-30-30V18z" fill="#f7e7cb" stroke="#e0c9a4" stroke-width="2"/>
      <circle cx="40" cy="30" r="4" fill="#fffdf7" stroke="#e0c9a4" stroke-width="2"/>
      <path d="M22 26c-8-2-14-8-14-16" stroke="#dcc4a2" stroke-width="2.5" fill="none"/>`) },
    { id: 'bubble', cat: '리본·프레임', name: '말풍선', size: 66, svg: S(`
      <path d="M20 22h60c6 0 10 4 10 10v26c0 6-4 10-10 10H44l-14 12 2-12H20c-6 0-10-4-10-10V32c0-6 4-10 10-10z" fill="#fffdf7" stroke="#e7dccb" stroke-width="2.5"/>`) },
    { id: 'film', cat: '리본·프레임', name: '필름', size: 78, svg: S(`
      <rect x="6" y="26" width="88" height="48" rx="4" fill="#f4efe4" stroke="#e2d7c3" stroke-width="2"/>
      <g fill="#fffdf7"><rect x="12" y="30" width="6" height="6" rx="1"/><rect x="12" y="42" width="6" height="6" rx="1"/><rect x="12" y="54" width="6" height="6" rx="1"/><rect x="12" y="66" width="6" height="6" rx="1"/>
      <rect x="82" y="30" width="6" height="6" rx="1"/><rect x="82" y="42" width="6" height="6" rx="1"/><rect x="82" y="54" width="6" height="6" rx="1"/><rect x="82" y="66" width="6" height="6" rx="1"/></g>
      <rect x="24" y="32" width="52" height="36" fill="#eae3d4"/>`) },
    { id: 'tape-photo', cat: '리본·프레임', name: '사진 테이프', size: 70, svg: S(TAPE('#f6e6c8', '#e6d0a8')) },

    /* ── 이모지 스티커 ── */
    { id: 'e-rabbit', cat: '동물', name: '토끼', emoji: '🐰', size: 44 },
    { id: 'e-cat', cat: '동물', name: '고양이', emoji: '🐱', size: 44 },
    { id: 'e-dog', cat: '동물', name: '강아지', emoji: '🐶', size: 44 },
    { id: 'e-bear', cat: '동물', name: '곰', emoji: '🐻', size: 44 },
    { id: 'e-chick', cat: '동물', name: '병아리', emoji: '🐥', size: 44 },
    { id: 'e-butterfly', cat: '동물', name: '나비', emoji: '🦋', size: 42 },
    { id: 'e-strawberry', cat: '음식', name: '딸기', emoji: '🍓', size: 42 },
    { id: 'e-cake', cat: '음식', name: '케이크', emoji: '🍰', size: 42 },
    { id: 'e-cupcake', cat: '음식', name: '컵케이크', emoji: '🧁', size: 42 },
    { id: 'e-cookie', cat: '음식', name: '쿠키', emoji: '🍪', size: 42 },
    { id: 'e-icecream', cat: '음식', name: '아이스크림', emoji: '🍦', size: 42 },
    { id: 'e-candy', cat: '음식', name: '사탕', emoji: '🍭', size: 42 },
    { id: 'e-cloudsun', cat: '날씨', name: '구름해', emoji: '⛅', size: 42 },
    { id: 'e-rain', cat: '날씨', name: '비', emoji: '🌧️', size: 42 },
    { id: 'e-snow', cat: '날씨', name: '눈', emoji: '❄️', size: 40 },
    { id: 'e-moon', cat: '날씨', name: '초승달', emoji: '🌙', size: 40 },
    { id: 'e-sparkles', cat: '무드', name: '반짝이', emoji: '✨', size: 40 },
    { id: 'e-heartpink', cat: '무드', name: '핑크하트', emoji: '💗', size: 40 },
    { id: 'e-dizzy', cat: '무드', name: '뱅글', emoji: '💫', size: 40 },
    { id: 'e-bubbles', cat: '무드', name: '비누방울', emoji: '🫧', size: 40 },
    { id: 'e-ribbonpink', cat: '무드', name: '핑크 리본', emoji: '🎀', size: 40 },
    { id: 'e-book', cat: '무드', name: '일기장', emoji: '📔', size: 40 },
    { id: 'e-pencil', cat: '무드', name: '연필', emoji: '✏️', size: 38 },
    { id: 'e-note', cat: '무드', name: '음표', emoji: '🎵', size: 38 },
    { id: 'e-music', cat: '무드', name: '헤드폰', emoji: '🎧', size: 38 },
    { id: 'e-letter', cat: '무드', name: '편지', emoji: '💌', size: 40 },
  ];

  window.BASE_STICKERS = STICKERS;
})();

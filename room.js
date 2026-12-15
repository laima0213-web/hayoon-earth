/* ============================================================
   하윤이의 거실 — 3D 미니어처 디오라마 방
   소파에 흰 토끼·베이지 햄스터, 책상에 베이지 토끼(일기 쓰는 중)·
   흰 햄스터가 함께 있는 일체형 그림(room.jpg) 위에
   말풍선과 투명 터치 영역만 얹습니다.
   ============================================================ */
(function () {
  /* 그림 안에서의 자리(가로·세로 %) — room.jpg 기준 */
  const SPOTS = {
    diary: { x: 51, y: 39, w: 21, h: 27, bubX: 61, bubY: 37.6 },  // 책상에서 일기 쓰는 베이지 토끼
    sofaB: { x: 13, y: 39, w: 21, h: 27, bubX: 26, bubY: 38 },  // 소파 흰 토끼
    sofaH: { x: 30, y: 44, w: 17, h: 20, bubX: 40, bubY: 43 },  // 소파 베이지 햄스터
    deskH: { x: 70, y: 51, w: 12, h: 15, bubX: 74, bubY: 50 },  // 책상 흰 햄스터
  };

  function room() {
    const s = (k) => `left:${SPOTS[k].x}%;top:${SPOTS[k].y}%;width:${SPOTS[k].w}%;height:${SPOTS[k].h}%`;
    const b = (k) => `left:${SPOTS[k].bubX}%;top:${SPOTS[k].bubY}%`;

    return `
<div class="room-stage">
  <img class="room-photo" src="room.jpg" alt="미니어처 거실" draggable="false">

  <!-- 투명 터치 영역 4개 -->
  <button class="tap" data-go="diary"              style="${s('diary')}" aria-label="다이어리 열기"></button>
  <button class="tap" data-soon="1" data-bub="bub1" style="${s('sofaB')}" aria-label="흰 토끼"></button>
  <button class="tap" data-soon="1" data-bub="bub2" style="${s('sofaH')}" aria-label="햄스터"></button>
  <button class="tap" data-soon="1" data-bub="bub3" style="${s('deskH')}" aria-label="흰 햄스터"></button>

  <!-- 다이어리 말풍선 (책상 위 친구에게) -->
  <div class="room-bubble show" id="bubDiary" style="${b('diary')}">
    <span>📔 다이어리</span>
  </div>

  <!-- 나머지 친구들 확장 안내 말풍선 -->
  <div class="room-bubble" id="bub1" style="${b('sofaB')}"><span>다음에 채울 자리예요 ✨</span></div>
  <div class="room-bubble" id="bub2" style="${b('sofaH')}"><span>다음에 채울 자리예요 ✨</span></div>
  <div class="room-bubble" id="bub3" style="${b('deskH')}"><span>다음에 채울 자리예요 ✨</span></div>
</div>`;
  }

  window.renderRoom = room;
})();

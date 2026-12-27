/* 한방 데스크 — 1인 운영용 상담·문진 보조 웹앱
   · 외부 네트워크 호출 없음 (폰트·아이콘 모두 로컬)
   · localStorage 는 항목별 개별 키(hd_*)로만 저장, 페이지 로드 시 자동 저장 없음
   · 현재 탭·설문 스텝·선택 케이스·열린 시트는 sessionStorage(hd_session_*)에만 저장 */
'use strict';

/* ══════════════════ 1. 상수 · 아이콘 ══════════════════ */
const LEGAL_NOTICE = '설문 기반 학습·상담 보조 자료 · 맥진/설진 및 의학적 진단 제외';

const ICM = {
  leaf: '<path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/>',
  monitor: '<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8M12 17v4"/>',
  clipboard: '<rect x="8" y="2.5" width="8" height="4" rx="1"/><path d="M16 4.5h2a1.5 1.5 0 0 1 1.5 1.5v13.5a1.5 1.5 0 0 1-1.5 1.5H6a1.5 1.5 0 0 1-1.5-1.5V6A1.5 1.5 0 0 1 6 4.5h2"/><path d="M9 11h6M9 15h4"/>',
  clipboardPlus: '<rect x="8" y="2.5" width="8" height="4" rx="1"/><path d="M16 4.5h2a1.5 1.5 0 0 1 1.5 1.5v13.5a1.5 1.5 0 0 1-1.5 1.5H6a1.5 1.5 0 0 1-1.5-1.5V6A1.5 1.5 0 0 1 6 4.5h2"/><path d="M12 10.5v5M9.5 13h5"/>',
  book: '<path d="M12 6.5C10 5 7.5 4.5 4 4.5v13c3.5 0 6 .5 8 2 2-1.5 4.5-2 8-2v-13c-3.5 0-6 .5-8 2Z"/><path d="M12 6.5v13"/>',
  sliders: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
  bell: '<path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>',
  arrow: '<path d="M5 12h13M13 6.5 18.5 12 13 17.5"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  doc: '<path d="M14 3.5H7a1.5 1.5 0 0 0-1.5 1.5v14A1.5 1.5 0 0 0 7 20.5h10a1.5 1.5 0 0 0 1.5-1.5V8z"/><path d="M14 3.5V8h4.5"/><path d="M9 12.5h6M9 16h4"/>',
  compare: '<rect x="3.5" y="4" width="7" height="16" rx="1.5"/><rect x="13.5" y="4" width="7" height="16" rx="1.5"/><path d="M6.2 9h1.6M6.2 13h1.6M16.2 9h1.6M16.2 13h1.6"/>',
  box: '<path d="M12 3.5 20 7.5v9L12 20.5 4 16.5v-9z"/><path d="M4 7.5 12 11.5l8-4"/><path d="M12 11.5v9"/>',
  check: '<path d="M5 12.5 10 17.5 19 7.5"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.3-4.3"/>',
  copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
  save: '<path d="M5 4.5h11l3 3v12a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1z"/><path d="M8 4.5v5h7v-5M8 16.5h8"/>',
  shield: '<path d="M12 3 19 5.5v6c0 4.5-3 7.5-7 9.5-4-2-7-5-7-9.5v-6z"/><path d="M9 12l2 2 4-4"/>',
  reset: '<path d="M4 12a8 8 0 1 0 2.6-5.9"/><path d="M4 5v4h4"/>',
  gauge: '<path d="M4 15.5a8 8 0 1 1 16 0"/><path d="M12 15.5l4-5"/><circle cx="12" cy="15.5" r="1.2" fill="currentColor" stroke="none"/>',
  phone: '<rect x="6.5" y="2.5" width="11" height="19" rx="2.5"/><path d="M10.5 18.5h3"/>'
};
function ic(name, sw) {
  return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' + (sw || 1.5) +
    '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICM[name] || '') + '</svg>';
}

const TABS = [
  { id: 'desk', label: '데스크', icon: 'monitor' },
  { id: 'survey', label: '변증 설문', icon: 'clipboard' },
  { id: 'dict', label: '처방 사전', icon: 'book' },
  { id: 'settings', label: '설정', icon: 'sliders' }
];
const STEPS = [
  { id: 'form', label: '설문' },
  { id: 'study', label: '학습 해석' },
  { id: 'result', label: '결과' }
];
const CATS = [
  { id: 'all', label: '전체' },
  { id: 'resp', label: '비염·호흡' },
  { id: 'sleep', label: '수면·피로' },
  { id: 'digest', label: '소화·기초' }
];
function catLabel(id) { const c = CATS.find(function (x) { return x.id === id; }); return c ? c.label : ''; }

const AXES = [
  { key: 'fengre', name: '風熱' },
  { key: 'biaoshi', name: '表實' },
  { key: 'hanyin', name: '寒飮' },
  { key: 'qixu', name: '氣虛' },
  { key: 'yinxu', name: '陰虛' }
];

/* ── 처방 사전 10종 (공개 방제학 기준의 학습용 요약) ── */
const RX_LIST = [
  {
    id: 'sinicheong', name: '신이청폐음', hanja: '辛夷淸肺湯', cat: 'resp',
    key: '누런 콧물 + 만성 · 肺熱·陰虛',
    herbs: ['辛夷', '黃芩', '梔子', '麥門冬', '石膏', '知母', '百合', '升麻', '枇杷葉', '甘草'],
    gami: '가미: 防風 · 連翹 · 薄荷 (코막힘·風熱이 겹칠 때)',
    indication: '만성·재발성 비염, 누렇고 진한 콧물과 코막힘, 肺熱·陰虛를 동반한 鼻淵 경향.',
    caution: '맑은 콧물·오한의 風寒에는 소청룡탕을 먼저 봅니다. 寒涼藥이 많아 속이 냉하거나 묽은 변이 잦으면 감량·가미를 검토합니다.',
    guide: '식후 30분, 꾸준히 4주 이상 — 콧물 색과 코막힘 변화를 메모해 함께 확인.'
  },
  {
    id: 'hyeonggae', name: '형개연교탕', hanja: '荊芥連翹湯', cat: 'resp',
    key: '급성 風熱 · 탁한 콧물',
    herbs: ['荊芥', '連翹', '防風', '當歸', '川芎', '白芍藥', '柴胡', '枳殼', '黃芩', '梔子', '白芷', '桔梗', '甘草'],
    indication: '風熱로 생긴 鼻淵 — 누렇고 탁한 콧물, 얼굴·목 화끈거림, 재채기·가려움 동반.',
    caution: '맑은 콧물·오한의 風寒에는 맞지 않습니다. 淸熱 작용이 강해 급성기 위주로 쓰고 오래 단독 복용은 피합니다.',
    guide: '증상 초기 3~5일 집중, 식후 복용 — 증상이 가라앉으면 감량·처방 조정.'
  },
  {
    id: 'socheong', name: '소청룡탕', hanja: '小靑龍湯', cat: 'resp',
    key: '맑은 콧물 · 風寒寒飮',
    herbs: ['麻黃', '白芍藥', '桂枝', '細辛', '乾薑', '五味子', '半夏', '甘草'],
    indication: '風寒·寒飮 비염 — 맑고 줄줄르는 콧물, 찬 바람에 악화, 야간 코막힘·기침.',
    caution: '熱證(누런 콧물·목마름·발열)에는 금기. 麻黃 포함으로 혈압·두근거림 주의, 細辛·乾薑은 위장 불편이 올 수 있습니다.',
    guide: '따뜻하게 복용, 증상 완화 후 장기 복용은 피하기 — 4~8주 이내 반응 확인.'
  },
  {
    id: 'okbyeong', name: '옥병풍산', hanja: '玉屛風散', cat: 'resp',
    key: '자한 · 肺脾氣虛 · 재발 잦음',
    herbs: ['黃芪', '白朮', '防風'],
    indication: '衛氣不固 — 감기를 달고 사는 氣虛型 알레르기 비염, 낮 땀(자한), 피로·호흡기 약함.',
    caution: '급성 염증기(누런 콧물·발열)에는 단독으로 부족합니다. 氣虛 없이 鬱熱만 있으면 淸熱을 먼저 봅니다.',
    guide: '공복 또는 식전, 감기 없는 시기 2주~2개월 유지 — 자한·피로 변화를 확인.'
  },
  {
    id: 'galgeun', name: '갈근탕', hanja: '葛根湯', cat: 'resp',
    key: '목덜미 뻣뻣 · 감기 초기 表實',
    herbs: ['葛根', '麻黃', '桂枝', '白芍藥', '甘草', '生薑', '大棗'],
    indication: '外感 表實 초기 — 목덜미·어깨 뻣뻣, 오한·무한, 감기 초기의 코막힘·재채기.',
    caution: '발한을 유도하므로 허약·고령·발열 지속 시 주의. 熱證에는 가감 없이 쓰지 않습니다.',
    guide: '복용 후 따뜻하게 덮어 약한 발한 유도 — 땀 흘린 뒤 수분을 보충.'
  },
  {
    id: 'ijin', name: '이진탕', hanja: '二陳湯', cat: 'digest',
    key: '痰濕 · 끈적한 가래·콧물',
    herbs: ['半夏', '陳皮', '茯苓', '甘草', '生薑', '大棗'],
    indication: '痰濕 — 가래·콧물이 끈적하고 많음, 속 울렁거림, 식욕부진, 舌苔 白膩 경향.',
    caution: '마른기침·건조한 陰虛에는 맞지 않습니다. 燥痰에는 貝母·瓜蔞 계열로 가미합니다.',
    guide: '식후 복용 — 生薑·大棗와 함께 달여 위장 부담을 줄임.'
  },
  {
    id: 'bojung', name: '보중익기탕', hanja: '補中益氣湯', cat: 'digest',
    key: '만성 피로 · 中氣下陷',
    herbs: ['黃芪', '人蔘', '白朮', '當歸', '陳皮', '升麻', '柴胡', '甘草'],
    indication: '中氣下陷·氣虛 — 만성 피로, 식후 졸음, 기력 저하, 감기 잦음, 臟器下垂 경향.',
    caution: '실열·감염기에는 보하지 말고 邪를 먼저 처리합니다. 陰虛火旺에는 다른 보음 처방을 검토합니다.',
    guide: '공복 또는 식전, 아침·낮 위주 — 저녁 늦은 복용은 피하기.'
  },
  {
    id: 'gwibi', name: '귀비탕', hanja: '歸脾湯', cat: 'sleep',
    key: '꿈 많음 · 心脾兩虛',
    herbs: ['黃芪', '人蔘', '白朮', '當歸', '茯神', '遠志', '酸棗仁', '龍眼肉', '木香', '甘草'],
    indication: '心脾兩虛 — 잠들기 어렵고 꿈 많음, 두근거림, 기억력·집중 저하, 식욕부진·피로.',
    caution: '濕熱·鬱火(얼굴 붉음·변비·구취)에는 맞지 않습니다. 소화가 약하면 陳皮·神麴를 가미합니다.',
    guide: '저녁 식후 또는 취침 1~2시간 전, 꾸준히 2~4주.'
  },
  {
    id: 'sanjoin', name: '산조인탕', hanja: '酸棗仁湯', cat: 'sleep',
    key: '얕은 잠 · 虛煩不眠',
    herbs: ['酸棗仁', '茯苓', '知母', '川芎', '甘草'],
    indication: '肝血不足·虛煩不眠 — 잠은 오는데 자주 깨고 얕은 잠, 가슴 답답·식은땀, 입마름.',
    caution: '痰熱 불면(얼굴 붉음·가슴 답답·누런 가래)에는 溫膽湯 계열을 검토합니다.',
    guide: '취침 1시간 전 복용 — 카페인·늦은 식사 조절을 함께.'
  },
  {
    id: 'banha', name: '반하사심탕', hanja: '半夏瀉心湯', cat: 'digest',
    key: '명치 답답 · 寒熱錯雜',
    herbs: ['半夏', '黃芩', '乾薑', '人蔘', '黃連', '甘草', '大棗'],
    indication: '寒熱錯雜 — 명치 답답·쓰림, 트림, 설사·변비 교차, 입맛 저하, 스트레스성 소화불량.',
    caution: '단순 虛寒 위통에는 理中湯 계열을 검토합니다. 半夏는 반드시 炮製(法半夏·薑半夏) 사용.',
    guide: '식후 30분 복용 — 자극적인 음식·과식·음주 절제.'
  }
];
const RX_BY_ID = {};
RX_LIST.forEach(function (r) { RX_BY_ID[r.id] = r; });

/* 후보 처방 5종 — 비염·호흡 처방의 병증 축 친화도 (0~1.1, 소청룡탕의 風熱은 감점) */
const CAND = [
  { id: 'sinicheong', base: 10, aff: { fengre: 0.70, biaoshi: 0, hanyin: 0, qixu: 0.70, yinxu: 0.45 } },
  { id: 'hyeonggae', base: 10, aff: { fengre: 1.10, biaoshi: 0.15, hanyin: 0, qixu: 0.10, yinxu: 0.10 } },
  { id: 'socheong', base: 8, aff: { fengre: -0.25, biaoshi: 1.00, hanyin: 1.00, qixu: 0.10, yinxu: 0 } },
  { id: 'okbyeong', base: 10, aff: { fengre: 0.05, biaoshi: 0.35, hanyin: 0.10, qixu: 0.65, yinxu: 0.10 } },
  { id: 'galgeun', base: 10, aff: { fengre: 0.25, biaoshi: 0.90, hanyin: 0.30, qixu: 0.05, yinxu: 0 } }
];
const SCALE = 68;

/* ── 설문 문항 정의 ── */
const Q = {
  nasal: {
    label: '콧물 성상', hint: '단일 선택',
    opts: [
      { id: 'clear', label: '맑고 줄줄', sub: '물처럼 묽음', a: '맑고 줄줄', meta: '맑고 줄줄',
        add: { biaoshi: 35, hanyin: 30 }, badge: { t: '表實 ↑', d: 'up' },
        text: '맑고 묽은 콧물은 風寒·寒飮의 전형 — 表實·寒飮 축에 가중합니다.',
        impact: '소청룡탕 · 갈근탕 후보 상승' },
      { id: 'white', label: '희고 끈적', sub: '점도 있는 콧물', a: '희고 끈적', meta: '희고 끈적',
        add: { hanyin: 20, fengre: 15, biaoshi: 5 }, badge: { t: '寒飮 ↑', d: 'up' },
        text: '맑지도 누렇지도 않은 희고 끈적한 콧물은 濕濁이 寒 쪽으로 기운 양상 — 寒飮 축에 무게를 싣습니다.',
        impact: '소청룡탕 · 신이청폐음 참고' },
      { id: 'yellow', label: '누렇고 진함', sub: '열·탁한 콧물', a: '누렇고 진함', meta: '누렇고 진함',
        add: { fengre: 40 }, badge: { t: '風熱 ↑', d: 'up' },
        text: '누렇고 진한 콧물은 熱邪가 肺·鼻竅에 鬱한 風熱의 전형 — 風熱 축에 크게 가중합니다.',
        impact: '형개연교탕 · 신이청폐음 상승' },
      { id: 'dry', label: '거의 없음', sub: '코 안 건조', a: '거의 없음 (건조)', meta: '거의 없음 (건조)',
        add: { yinxu: 30 }, badge: { t: '陰虛 ↑', d: 'up' },
        text: '콧물 없이 코 안이 건조한 양상은 津液不足(陰虛) 신호 — 보음 축에 가중합니다.',
        impact: '신이청폐음의 陰虛 보정 유지' }
    ]
  },
  thermo: {
    label: '한열 경향', hint: '단일 선택',
    opts: [
      { id: 'cold', label: '추위 많이 탐', sub: '오한·냉증', a: '추위 많이 탐', meta: '추위 많이 탐',
        add: { biaoshi: 25, hanyin: 15 }, badge: { t: '表實 ↑', d: 'up' },
        text: '찬 기운을 싫어하고 추위를 타면 風寒·陽虛 쪽 — 溫散 처방에 가중합니다.',
        impact: '소청룡탕 · 갈근탕 상승' },
      { id: 'normal', label: '보통', sub: '편향 없음', a: '보통', meta: '보통',
        add: { fengre: 5 }, badge: { t: '중립', d: 'neu' },
        text: '한열 편향이 뚜렷하지 않아, 처방 선택은 콧물 성상·기간 축이 좌우합니다.',
        impact: '변화 미미 (다른 축 중심)' },
      { id: 'hot', label: '몸에 열이 많음', sub: '더위·열감', a: '몸에 열이 많음', meta: '몸에 열이 많음',
        add: { fengre: 25, yinxu: 10 }, badge: { t: '風熱 ↑', d: 'up' },
        text: '평소 열이 많고 더위를 타면 風熱·裏熱 경향 — 淸熱 처방을 우선 봅니다.',
        impact: '형개연교탕 상승' },
      { id: 'upper', label: '상열하한', sub: '상체 열·하체 냉', a: '상열하한', meta: '상열하한',
        add: { fengre: 20, yinxu: 15 }, badge: { t: '風熱 ↑', d: 'up' },
        text: '얼굴·상체는 뜨겁고 아랫배·발은 찬 上熱下寒 — 上焦 風熱과 陰虛를 함께 봅니다.',
        impact: '형개연교탕 · 신이청폐음 참고' }
    ]
  },
  sweat: {
    label: '땀 반응', hint: '단일 선택',
    opts: [
      { id: 'day', label: '자한', sub: '낮에 땀', a: '자한 · 낮에 땀', meta: '낮에 땀',
        add: { qixu: 30 }, badge: { t: '氣虛 ↑', d: 'up' },
        text: '낮에 조금만 움직여도 땀이 나는 自汗은 衛氣不固(氣虛) — 益氣固表 방향에 가중합니다.',
        impact: '옥병풍산 · 보중익기탕 상승' },
      { id: 'night', label: '도한', sub: '자고 일어날 때 땀', a: '도한 · 자고 일어날 때 땀', meta: '자고 일어날 때 땀',
        add: { yinxu: 40, qixu: 5 }, badge: { t: '陰虛 ↑', d: 'up' },
        text: '자는 사이 흘리는 땀은 낮의 자한과 구분 — 陰虛·津液不足에 무게. 맥문동·오미자로 진액을 지키는 방향입니다.',
        impact: '신이청폐음의 陰虛 보정 유지' },
      { id: 'none', label: '땀 거의 없음', sub: '건조·무한', a: '땀 거의 없음', meta: '거의 없음',
        add: { biaoshi: 10, yinxu: -10 }, badge: { t: '表實 ↑', d: 'up' },
        text: '땀이 거의 없는 편 — 表閉(風寒) 가능성에 소폭 가중하고 陰虛·氣虛 가중은 뺍니다.',
        impact: '소청룡탕 · 갈근탕 소폭 상승' },
      { id: 'normal', label: '보통', sub: '특이 없음', a: '보통', meta: '보통',
        add: { qixu: 5 }, badge: { t: '중립', d: 'neu' },
        text: '땀 반응이 보통 범위 — 氣虛 축에만 약하게 보정합니다.',
        impact: '변화 미미' }
    ]
  },
  duration: {
    label: '발병 기간', hint: '경과',
    opts: [
      { id: 'acute', label: '급성', sub: '1~2주', a: '급성 · 1~2주', meta: '급성 · 1~2주', short: '급성 · 1~2주',
        add: { biaoshi: 20, qixu: -15 }, badge: { t: '表實 ↑', d: 'up' },
        text: '1~2주 내 발병 — 外感 風寒·風熱을 먼저 보고 氣虛 만성 축은 낮춥니다.',
        impact: '소청룡탕 · 갈근탕 · 형개연교탕 상승' },
      { id: 'subacute', label: '아급성', sub: '2주~3개월', a: '아급성 · 2주~3개월', meta: '아급성', short: '아급성',
        add: { qixu: 20, biaoshi: 10 }, badge: { t: '氣虛 ↑', d: 'up' },
        text: '2주~3개월 아급성 — 급성 外感과 氣虛 경향이 혼재하는 구간으로 봅니다.',
        impact: '신이청폐음 · 옥병풍산 참고' },
      { id: 'chronic', label: '만성', sub: '3개월 이상', a: '만성 · 3개월+', meta: '만성 · 3개월+', short: '만성 · 3개월+',
        add: { qixu: 40, hanyin: 10 }, badge: { t: '氣虛 ↑', d: 'up' },
        text: '3개월 이상 지속 — 급성 風寒만 보지 않고 肺脾 氣虛를 함께 봐요. 신이청폐음 후보가 유지돼요.',
        impact: '신이청폐음 유지 · 옥병풍산 참고' }
    ]
  },
  disturb: {
    label: '교란 변수', hint: '복수 선택',
    opts: [
      { id: 'cold', label: '최근 감기 있음', sub: '외감 직후',
        line: '최근 감기 뒤 증상이 이어짐 — 外感 잔열·表實 가중', badge: { t: '表實 ↑', d: 'up' },
        add: { biaoshi: 25, hanyin: 5 }, impact: '형개연교탕 · 갈근탕 참고' },
      { id: 'dry', label: '실내 건조', sub: '건조 환경',
        line: '실내 건조 환경 — 津液 소모를 키워 陰虛 보정', badge: { t: '陰虛 ↑', d: 'up' },
        add: { yinxu: 15 }, impact: '신이청폐음 陰虛 보정' },
      { id: 'night', label: '야간 악화', sub: '밤에 심해짐',
        line: '밤에 코막힘 심해짐 — 寒飮 정체, 溫散·通竅 방향에 무게', badge: { t: '寒飮 ↑', d: 'up' },
        add: { hanyin: 20, biaoshi: 10, yinxu: 10 }, impact: '소청룡탕 · 갈근탕 상승' },
      { id: 'nocold', label: '최근 감기 없음', sub: '비감염성',
        line: '최근 감기 없음 — 급성 風寒 가중을 빼 소청룡탕 후보 하향', badge: { t: '表實 ↓', d: 'dn' },
        add: { biaoshi: -20, qixu: 5 }, impact: '소청룡탕 하향 · 氣虛 소폭 보정' }
    ]
  }
};
function optOf(qkey, id) {
  if (!id) return null;
  const arr = Q[qkey].opts;
  for (let i = 0; i < arr.length; i++) if (arr[i].id === id) return arr[i];
  return null;
}

const KIM_PRESET = { tnss: [3, 2, 1, 0], nasal: 'yellow', thermo: 'normal', sweat: 'night', duration: 'chronic', disturb: ['dry', 'nocold'] };
const BLANK = { tnss: [0, 0, 0, 0], nasal: null, thermo: null, sweat: null, duration: null, disturb: [] };

const BASE_CASES = [
  { id: 'kim', name: '김○진', topic: '비염 3주차 재상담', sub: '설문 완료 · 09:20', time: '09:20', stage: 'dispensing', rx: null, base: true },
  { id: 'park', name: '박○호', topic: '수면 · 피로 초진', sub: '설문 발송 전 · 10:15', time: '10:15', stage: 'intake', rx: null, base: true },
  { id: 'lee', name: '이○서', topic: '복약지도 발송 대기', sub: '신이청폐음 · 조제 완료', time: '10:40', stage: 'confirm', rx: 'sinicheong', base: true }
];

const ALERTS = [
  { id: 'socheong', kind: '재고', tone: 'warn', text: '소청룡탕 엑스산', val: '3포 이하' },
  { id: 'sinicheong', kind: '처방', tone: 'calm', text: '신이청폐음 복약 안내', val: '갱신 필요' }
];

const STOCK = [
  { id: 'socheong', name: '소청룡탕 엑스산', level: '3포 이하', tag: '부족', tone: 'warn' },
  { id: 'sinicheong', name: '신이청폐음 엑스산', level: '12포', tag: '주의', tone: 'mut' },
  { id: 'hyeonggae', name: '형개연교탕 엑스산', level: '9포', tag: '주의', tone: 'mut' },
  { id: 'okbyeong', name: '옥병풍산 엑스산', level: '24포', tag: '여유', tone: 'calm' },
  { id: 'galgeun', name: '갈근탕 엑스산', level: '14포', tag: '여유', tone: 'calm' }
];

/* ══════════════════ 2. 상태 · 저장소 ══════════════════ */
const S = {
  tab: 'desk',
  step: 'form',
  surveyCase: 'kim',
  dict: { q: '', cat: 'all' },
  sheet: null
};
let resetPending = false;
let resetAnsArmed = null;
let resetAnsTimer = null;
let lastFocus = null;
let toastTimer = null;

function lsGet(k) { try { return window.localStorage.getItem(k); } catch (e) { return null; } }
function lsSet(k, v) { try { window.localStorage.setItem(k, v); } catch (e) {} }
function lsDel(k) { try { window.localStorage.removeItem(k); } catch (e) {} }
function lsKeys() { const out = []; try { for (let i = 0; i < window.localStorage.length; i++) out.push(window.localStorage.key(i)); } catch (e) {} return out; }
function ssGet(k) { try { return window.sessionStorage.getItem(k); } catch (e) { return null; } }
function ssSet(k, v) { try { window.sessionStorage.setItem(k, v); } catch (e) {} }
function ssDel(k) { try { window.sessionStorage.removeItem(k); } catch (e) {} }
function parseJSON(s) { try { return JSON.parse(s); } catch (e) { return null; } }
function clone(o) { return JSON.parse(JSON.stringify(o)); }
function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}
function pad2(n) { return (n < 10 ? '0' : '') + n; }
function todayStr() { const d = new Date(); return d.getFullYear() + '.' + pad2(d.getMonth() + 1) + '.' + pad2(d.getDate()); }
function nowHM() { const d = new Date(); return pad2(d.getHours()) + ':' + pad2(d.getMinutes()); }
function $id(id) { return document.getElementById(id); }

function saveSession() {
  ssSet('hd_session_tab', S.tab);
  ssSet('hd_session_step', S.step);
  ssSet('hd_session_case', S.surveyCase);
  ssSet('hd_session_dict', JSON.stringify(S.dict));
  if (S.sheet) ssSet('hd_session_sheet', JSON.stringify(S.sheet)); else ssDel('hd_session_sheet');
}

/* ══════════════════ 3. 가중치 계산 엔진 ══════════════════ */
function normalizeAns(a) {
  const out = clone(BLANK);
  if (!a || typeof a !== 'object') return out;
  if (Array.isArray(a.tnss)) for (let i = 0; i < 4; i++) out.tnss[i] = clamp(parseInt(a.tnss[i], 10) || 0, 0, 3);
  ['nasal', 'thermo', 'sweat', 'duration'].forEach(function (k) {
    if (a[k] && optOf(k === 'duration' ? 'duration' : k, a[k])) out[k] = a[k];
  });
  if (Array.isArray(a.disturb)) out.disturb = a.disturb.filter(function (id) { return !!optOf('disturb', id); });
  return out;
}
function answersFor(caseId) {
  const raw = lsGet('hd_answers:' + caseId);
  if (raw) { const o = parseJSON(raw); if (o) return normalizeAns(o); }
  if (caseId === 'kim') return clone(KIM_PRESET);
  return clone(BLANK);
}
function hasAnyAnswer(a) {
  if (!a) return false;
  if (a.tnss[0] + a.tnss[1] + a.tnss[2] + a.tnss[3] > 0) return true;
  return !!(a.nasal || a.thermo || a.sweat || a.duration || (a.disturb && a.disturb.length));
}
function tnssTotal(a) { return a.tnss[0] + a.tnss[1] + a.tnss[2] + a.tnss[3]; }

function axisScores(a) {
  const r = { fengre: 0, biaoshi: 0, hanyin: 0, qixu: 0, yinxu: 0 };
  const t = a.tnss;
  if (t[0] >= 2) { r.qixu += 15; r.fengre += 5; }
  if (t[1] >= 2) { r.hanyin += 10; }
  if (t[2] >= 2) { r.fengre += 10; }
  if (t[3] >= 2) { r.fengre += 15; }
  ['nasal', 'thermo', 'sweat', 'duration'].forEach(function (qk) {
    const o = optOf(qk, a[qk]);
    if (o) for (const k in o.add) r[k] = (r[k] || 0) + o.add[k];
  });
  (a.disturb || []).forEach(function (id) {
    const o = optOf('disturb', id);
    if (o) for (const k in o.add) r[k] = (r[k] || 0) + o.add[k];
  });
  const s = {};
  Object.keys(r).forEach(function (k) { s[k] = clamp(r[k], 0, 100) / 100; });
  return { raw: r, s: s };
}

function computeResult(a) {
  const ax = axisScores(a);
  const scores = CAND.map(function (c) {
    let sum = 0;
    for (const k in c.aff) sum += c.aff[k] * ax.s[k];
    const score = clamp(Math.round(c.base + SCALE * sum), 4, 96);
    const def = RX_BY_ID[c.id];
    return { id: c.id, name: def.name, hanja: def.hanja, score: score };
  }).sort(function (x, y) { return y.score - x.score; });
  scores.forEach(function (s, i) {
    s.r = i + 1;
    if (i === 0) s.label = s.score >= 25 ? '1순위' : '참고';
    else if (i === 1) s.label = s.score >= 25 ? '2순위' : '참고';
    else s.label = s.score >= 30 ? '참고' : '배제';
  });
  return { ax: ax, scores: scores, total: tnssTotal(a) };
}

function topAxes(ax) {
  const arr = AXES.map(function (a) { return { name: a.name, v: ax.raw[a.key] }; })
    .filter(function (x) { return x.v >= 35; })
    .sort(function (x, y) { return y.v - x.v; })
    .slice(0, 3);
  return arr.map(function (x) { return x.name; });
}
function topAxisKey(ax) {
  let best = null, bv = 0.34;
  AXES.forEach(function (a) { if (ax.s[a.key] > bv) { bv = ax.s[a.key]; best = a.key; } });
  return best;
}

function badgeHTML(b) { return b ? '<span class="iw ' + b.d + '">' + b.t + '</span>' : ''; }

function buildCards(a, res) {
  const cards = [];
  const [ob, run, sneeze, itch] = a.tnss;
  const total = ob + run + sneeze + itch;
  /* 1) TNSS */
  let tBadge;
  if (itch >= 2 || sneeze >= 2) tBadge = { t: '風熱 ↑', d: 'up' };
  else if (ob >= 2) tBadge = { t: '氣虛 ↑', d: 'up' };
  else if (run >= 2) tBadge = { t: '寒飮 ↑', d: 'up' };
  else tBadge = { t: '중립', d: 'neu' };
  const parts = [];
  const impacts = [];
  const addImpact = function (s) { if (impacts.indexOf(s) === -1) impacts.push(s); };
  if (ob >= 2) { parts.push('코막힘 ' + ob + '점 → 肺氣 鬱滯·痰濕 축(氣虛) +15'); addImpact('신이청폐음 · 옥병풍산 가중'); }
  if (run >= 2) { parts.push('콧물 ' + run + '점 → 寒飮 축 +10'); addImpact('소청룡탕 · 갈근탕 참고'); }
  if (sneeze >= 2) { parts.push('재채기 ' + sneeze + '점 → 風熱 축 +10'); addImpact('형개연교탕 상승'); }
  if (itch >= 2) { parts.push('가려움 ' + itch + '점 → 風熱 축 +15'); addImpact('형개연교탕 상승'); }
  if (!parts.length) parts.push(total === 0 ? '모든 항목이 0점 — 증상 강도 가중이 거의 붙지 않습니다.' : '모든 항목이 1점 이하 — 증상 강도에 따른 큰 가중은 없습니다.');
  cards.push({
    key: 'tnss', q: 'TNSS', a: '총 ' + total + ' / 12', badge: tBadge, answered: true,
    body: '<span class="iline">코막힘 ' + ob + ' · 콧물 ' + run + ' · 재채기 ' + sneeze + ' · 가려움 ' + itch + ' (총 ' + total + '/12).</span>' +
      parts.map(function (p) { return '<span class="iline">' + p + '.</span>'; }).join(''),
    impact: impacts.length ? impacts.join(' · ') : '처방 영향 미미'
  });
  /* 2) 콧물 / 한열 / 땀 / 기간 */
  [['nasal', '콧물 성상'], ['thermo', '한열 경향'], ['sweat', '땀 반응'], ['duration', '발병 기간']].forEach(function (pair) {
    const qk = pair[0], ql = pair[1];
    const o = optOf(qk, a[qk]);
    if (!o) {
      cards.push({ key: qk, q: ql, a: '미응답', badge: null, answered: false,
        body: '설문에서 ' + ql + '을(를) 고르면 해석과 가중치가 여기에 반영됩니다.', impact: '' });
    } else {
      cards.push({ key: qk, q: ql, a: o.a, badge: o.badge, answered: true, body: o.text, impact: o.impact });
    }
  });
  /* 3) 교란 변수 */
  const ds = (a.disturb || []).map(function (id) { return optOf('disturb', id); }).filter(Boolean);
  if (!ds.length) {
    cards.push({ key: 'disturb', q: '교란 변수', a: '미응답', badge: null, answered: false,
      body: '최근 감기·실내 건조·야간 악화 등을 고르면 해석이 여기에 반영됩니다.', impact: '' });
  } else {
    const prio = ['cold', 'night', 'nocold', 'dry'];
    let b = null;
    for (let i = 0; i < prio.length && !b; i++) { const o = ds.find(function (x) { return x.id === prio[i]; }); if (o) b = o.badge; }
    const lines = ds.map(function (o) { return '<span class="iline">· ' + o.line + '.</span>'; }).join('');
    const dImp = [];
    ds.forEach(function (o) { if (dImp.indexOf(o.impact) === -1) dImp.push(o.impact); });
    cards.push({
      key: 'disturb', q: '교란 변수', a: ds.map(function (o) { return o.label; }).join(' · '), badge: b, answered: true,
      body: lines, impact: dImp.join(' · ')
    });
  }
  return cards;
}

/* ══════════════════ 4. 케이스 · 복약지도서 ══════════════════ */
function customCases() {
  const out = [];
  lsKeys().forEach(function (k) {
    if (k && k.indexOf('hd_case:') === 0) {
      const o = parseJSON(lsGet(k));
      if (o && o.id && o.name) out.push(o);
    }
  });
  out.sort(function (a, b) { return (a.createdAt || 0) - (b.createdAt || 0); });
  return out;
}
function allCases() { return BASE_CASES.concat(customCases()); }
function getCase(id) { return allCases().find(function (c) { return c.id === id; }) || null; }
function surveyCases() {
  const arr = [
    { id: 'kim', label: '김○진 (기본 · 가족 연습)' },
    { id: 'new', label: '새 연습 케이스' }
  ];
  customCases().forEach(function (c) { arr.push({ id: c.id, label: c.name + ' (' + c.topic + ')' }); });
  return arr;
}
function caseMeta(id) {
  if (id === 'kim') return { badge: '가족 연습', status: '김○진 · 비염 3주차 재상담 · 응답 반영', short: '김○진 · 가족 연습', sumMeta: '비염 · 가족 연습' };
  if (id === 'new') return { badge: '새 연습', status: '새 연습 케이스 · 선택 즉시 가중치 계산', short: '새 연습 케이스', sumMeta: '비염 · 새 연습' };
  const c = getCase(id);
  if (c) return { badge: '가족 연습', status: c.name + ' · ' + c.topic, short: c.name + ' · ' + c.topic, sumMeta: c.topic + ' · 가족 연습' };
  return { badge: '새 연습', status: '새 연습 케이스', short: '새 연습 케이스', sumMeta: '비염 · 새 연습' };
}
function caseRx(c) {
  if (c.rx && RX_BY_ID[c.rx]) return { rx: c.rx, label: RX_BY_ID[c.rx].name, source: '처방' };
  const ans = answersFor(c.id);
  if (hasAnyAnswer(ans)) {
    const res = computeResult(ans);
    return { rx: res.scores[0].id, label: res.scores[0].name + ' ' + res.scores[0].score + '%', source: res.scores[0].label };
  }
  return { rx: null, label: '', source: '' };
}
function medCases() {
  return allCases().filter(function (c) { return !!caseRx(c).rx; });
}
function medDraftFor(c, rx) {
  return [
    '[복약지도서 · ' + rx.name + ']',
    c.name + ' 님',
    '',
    '· 처방: ' + rx.name + ' (' + rx.hanja + ')',
    '· 적응: ' + rx.indication,
    '· 복약 안내: ' + rx.guide,
    '· 주의: ' + rx.caution,
    '· 다음 내원: 콧물 색·코막힘·수면 변화를 메모해 오세요.',
    '',
    '※ 문진 참고용 안내이며, 복약 중 불편이 있으면 복용을 멈추고 연락 주세요.'
  ].join('\n');
}

/* ══════════════════ 5. 뷰 렌더링 ══════════════════ */
function headerHTML(o) {
  const bell = o.bell != null
    ? '<button type="button" class="bell" data-act="bell" aria-label="' + (o.bell > 0 ? '미확인 알림 ' + o.bell + '건' : '알림 없음') + '">' + ic('bell') + (o.bell > 0 ? '<i></i>' : '') + '</button>'
    : '';
  return '<header class="top">' +
    '<div class="brandrow"><div class="brand"><span class="mark' + (o.sm ? ' sm' : '') + '">' + ic(o.icon) + '</span><span class="name">' + esc(o.title) + '</span></div>' + (o.right || '') + '</div>' +
    '<div class="statusrow"><span class="dot"></span><span class="stat">' + esc(o.status) + '</span>' + bell + '</div>' +
    '</header>';
}

function tabbarHTML() {
  return '<div class="tabbar-in">' + TABS.map(function (t) {
    const act = S.tab === t.id;
    return '<button type="button" class="tab' + (act ? ' active' : '') + '" data-act="tab" data-tab="' + t.id + '" aria-current="' + (act ? 'page' : 'false') + '">' + ic(t.icon) + '<span>' + t.label + '</span></button>';
  }).join('') + '</div>';
}

/* ───── 데스크 ───── */
function caseRowHTML(c) {
  let btn;
  if (c.stage === 'confirm') {
    btn = '<button type="button" class="act" data-act="open-med" data-id="' + c.id + '">복약지도서' + ic('arrow', 2) + '</button>';
  } else if (hasAnyAnswer(answersFor(c.id))) {
    btn = '<button type="button" class="act primary" data-act="go-result" data-id="' + c.id + '">설문 결과 보기' + ic('arrow', 2) + '</button>';
  } else {
    btn = '<button type="button" class="act" data-act="go-form" data-id="' + c.id + '">설문 시작' + ic('arrow', 2) + '</button>';
  }
  return '<div class="row" data-case="' + esc(c.id) + '">' +
    '<span class="mono" aria-hidden="true">' + esc(String(c.name).slice(0, 1)) + '</span>' +
    '<div class="rmid"><div class="rname">' + esc(c.name) + '<em>' + esc(c.topic) + '</em></div><div class="rsub">' + esc(c.sub) + '</div></div>' +
    btn + '</div>';
}
function alertRowHTML(a) {
  const on = lsGet('hd_alert:' + a.id) === '1';
  return '<div class="arow' + (on ? ' done' : '') + '">' +
    '<span class="tag ' + a.tone + '">' + a.kind + '</span>' +
    '<span class="atxt">' + a.text + '</span>' +
    '<span class="aval ' + (on ? 'done' : (a.tone === 'calm' ? 'calm' : '')) + '">' + (on ? '확인됨' : a.val) + '</span>' +
    '<button type="button" class="checkbtn" data-act="toggle-alert" data-id="' + a.id + '" aria-pressed="' + on + '" aria-label="' + a.text + ' 확인 토글"><span class="ring">' + ic('check', 2.6) + '</span></button>' +
    '</div>';
}
function viewDesk() {
  const cases = allCases();
  const disp = cases.filter(function (c) { return c.stage === 'dispensing'; }).length;
  const conf = cases.filter(function (c) { return c.stage === 'confirm'; }).length;
  const unchecked = ALERTS.filter(function (a) { return lsGet('hd_alert:' + a.id) !== '1'; }).length;
  return headerHTML({ icon: 'leaf', title: '한방 데스크', right: '<span class="date num">' + todayStr() + '</span>', status: '1인 운영 · 문진 참고용', bell: unchecked }) +
    '<div class="card summary">' +
      '<div class="sitem"><div class="slabel">오늘 상담</div><div class="sval"><b class="num" id="sumTotal">' + cases.length + '</b><i>건</i></div></div>' +
      '<div class="sitem"><div class="slabel">조제 대기</div><div class="sval"><b class="num" id="sumDisp">' + disp + '</b><i>건</i></div></div>' +
      '<div class="sitem"><div class="slabel">복약 확인</div><div class="sval"><b class="num" id="sumConf">' + conf + '</b><i>건</i></div></div>' +
    '</div>' +
    '<div class="sechead"><h2>상담 · 접수 대기</h2><span class="cnt num" id="caseCnt">' + cases.length + '건</span></div>' +
    '<div class="card list" id="caseList">' + cases.map(caseRowHTML).join('') + '</div>' +
    '<button type="button" class="addcase" data-act="open-newcase">' + ic('plus') + '신규 케이스 추가</button>' +
    '<div class="sechead"><h2>빠른 업무</h2></div>' +
    '<div class="qa">' +
      '<button type="button" class="q" data-act="quick" data-q="new">' + ic('clipboardPlus') + '<span>신규 문진</span></button>' +
      '<button type="button" class="q" data-act="quick" data-q="med">' + ic('doc') + '<span>복약지도서</span></button>' +
      '<button type="button" class="q" data-act="quick" data-q="compare">' + ic('compare') + '<span>처방 대조</span></button>' +
      '<button type="button" class="q" data-act="quick" data-q="stock">' + ic('box') + '<span>재고 점검</span></button>' +
    '</div>' +
    '<div class="sechead" id="alertsSec"><h2>약재 · 처방 알림</h2><span class="cnt num" id="alertCnt">' + unchecked + '건</span></div>' +
    '<div class="card alerts" id="alertList">' + ALERTS.map(alertRowHTML).join('') + '</div>';
}

/* ───── 변증 설문 ───── */
function viewSurvey() {
  const meta = caseMeta(S.surveyCase);
  const ans = answersFor(S.surveyCase);
  const res = computeResult(ans);
  const chips = surveyCases().map(function (c) {
    const sel = c.id === S.surveyCase;
    return '<button type="button" class="casechip' + (sel ? ' sel' : '') + '" data-act="survey-case" data-id="' + esc(c.id) + '" aria-pressed="' + sel + '">' + esc(c.label) + '</button>';
  }).join('');
  let body;
  if (S.step === 'form') body = surveyFormHTML(ans);
  else if (S.step === 'study') body = studyHTML(ans, res, meta);
  else body = resultHTML(ans, res, meta);
  return headerHTML({ icon: 'clipboard', sm: true, title: '변증 설문', right: '<span class="case-badge">' + meta.badge + '</span>', status: meta.status }) +
    '<div class="caserow" role="group" aria-label="설문 케이스">' + chips + '</div>' +
    '<div class="steps" role="tablist" aria-label="설문 단계">' + STEPS.map(function (st) {
      const on = S.step === st.id;
      return '<button type="button" role="tab" class="step' + (on ? ' active' : '') + '" aria-selected="' + on + '" data-act="step" data-step="' + st.id + '">' + st.label + '</button>';
    }).join('') + '</div>' + body;
}

function optBtn(qk, o, sel, multi) {
  return '<button type="button" class="opt' + (multi ? ' multi' : '') + (sel ? ' sel' : '') + '" data-act="' + (multi ? 'ans-multi' : 'ans-opt') + '" data-q="' + qk + '" data-v="' + o.id + '" aria-pressed="' + sel + '">' +
    '<b>' + o.label + '</b><span class="sub">' + o.sub + '</span>' +
    (multi ? '<span class="chk">' + ic('check', 2.6) + '</span>' : '') + '</button>';
}
function optBlock(qk, ans) {
  const qq = Q[qk];
  return '<div class="card qblock" data-qblock="' + qk + '">' +
    '<div class="qhead"><span class="qtitle">' + qq.label + '</span><span class="qhint">' + qq.hint + '</span></div>' +
    '<div class="opts">' + qq.opts.map(function (o) { return optBtn(qk, o, ans[qk] === o.id, false); }).join('') + '</div></div>';
}
function livePreviewHTML(res, ans) {
  const meta = caseMeta(S.surveyCase);
  if (!hasAnyAnswer(ans)) {
    return '<div class="lp-head"><span class="lp-lab">실시간 계산</span><span class="lp-case">' + esc(meta.short) + '</span></div>' +
      '<p class="lp-idle">항목을 선택하면 1순위 후보와 가중치가 바로 바뀝니다.</p>' +
      '<div class="lp-btns"><button type="button" class="act primary" data-act="step" data-step="study">학습 해석 보기 →</button><button type="button" class="act" data-act="step" data-step="result">결과 보기 →</button></div>';
  }
  const top = res.scores[0], sec = res.scores[1];
  return '<div class="lp-head"><span class="lp-lab">실시간 계산</span><span class="lp-case">' + esc(meta.short) + ' · 응답 반영</span></div>' +
    '<div class="lp-main"><span class="lp-name">1순위 ' + top.name + '<em>' + top.hanja + '</em></span><span class="lp-score num">' + top.score + '%</span></div>' +
    '<div class="lp-bar"><i style="width:' + top.score + '%"></i></div>' +
    '<div class="lp-sub"><span>2순위 <b>' + sec.name + '</b></span><span class="num">' + sec.score + '%</span></div>' +
    '<div class="lp-btns"><button type="button" class="act primary" data-act="step" data-step="study">학습 해석 보기 →</button><button type="button" class="act" data-act="step" data-step="result">결과 보기 →</button></div>';
}
function surveyFormHTML(ans) {
  const res = computeResult(ans);
  const names = ['코막힘', '콧물', '재채기', '가려움'];
  const tnssRows = names.map(function (nm, i) {
    return '<div class="tnrow"><span class="tnlab" id="tnlab' + i + '">' + nm + '</span><div class="tnseg" role="group" aria-labelledby="tnlab' + i + '">' +
      [0, 1, 2, 3].map(function (v) {
        const sel = ans.tnss[i] === v;
        return '<button type="button" data-act="tnss" data-i="' + i + '" data-v="' + v + '" class="' + (sel ? 'sel' : '') + '" aria-pressed="' + sel + '" aria-label="' + nm + ' ' + v + '점">' + v + '</button>';
      }).join('') + '</div></div>';
  }).join('');
  return '<div class="card qblock">' +
      '<div class="qhead"><span class="qtitle">TNSS 증상 강도</span><span class="qhint num" id="tnssTotal">총 ' + tnssTotal(ans) + ' / 12 · 0~3점</span></div>' + tnssRows +
    '</div>' +
    optBlock('nasal', ans) + optBlock('thermo', ans) + optBlock('sweat', ans) +
    '<div class="card qblock">' +
      '<div class="qhead"><span class="qtitle">발병 기간</span><span class="qhint">경과</span></div>' +
      '<div class="opts three">' + Q.duration.opts.map(function (o) { return optBtn('duration', o, ans.duration === o.id, false); }).join('') + '</div>' +
    '</div>' +
    '<div class="card qblock">' +
      '<div class="qhead"><span class="qtitle">교란 변수</span><span class="qhint">복수 선택</span></div>' +
      '<div class="opts">' + Q.disturb.opts.map(function (o) { return optBtn('disturb', o, (ans.disturb || []).indexOf(o.id) !== -1, true); }).join('') + '</div>' +
    '</div>' +
    '<div class="card live"><div id="livePreview">' + livePreviewHTML(res, ans) + '</div></div>' +
    '<button type="button" class="linkbtn" id="resetAns" data-act="reset-ans"' + (lsGet('hd_answers:' + S.surveyCase) ? '' : ' hidden') + '>이 케이스 응답 지우기</button>' +
    '<div class="law">' + LEGAL_NOTICE + '</div>';
}

function weightRows(arr) {
  return arr.map(function (s) {
    let cls = '';
    if (s.r === 1) cls += ' r1'; else if (s.r === 2) cls += ' r2';
    if (s.label === '배제') cls += ' dim';
    return '<button type="button" class="wrow' + cls + '" data-act="open-dict" data-id="' + s.id + '" aria-label="' + s.name + ' ' + s.score + '% · 상세 보기">' +
      '<span class="wline"><span class="wn">' + s.name + '<em>' + s.hanja + '</em></span><span class="wr">' + s.label + '</span><span class="wp num">' + s.score + '%</span></span>' +
      '<span class="wbar"><i style="width:' + s.score + '%"></i></span></button>';
  }).join('');
}

function studyHTML(ans, res, meta) {
  const t = ans.tnss;
  const total = tnssTotal(ans);
  const names = ['코막힘', '콧물', '재채기', '가려움'];
  const tnCols = names.map(function (nm, i) {
    const v = t[i];
    return '<div class="tn' + (v === 0 ? ' zero' : '') + '"><div class="tl">' + nm + '</div><div class="tv num">' + v + '</div><div class="ticks">' +
      [0, 1, 2, 3].map(function (k) { return '<i class="' + (k < v ? 'on' : '') + '"></i>'; }).join('') + '</div></div>';
  }).join('');
  const sweatO = optOf('sweat', ans.sweat), durO = optOf('duration', ans.duration);
  const dl = (ans.disturb || []).map(function (id) { return optOf('disturb', id); }).filter(Boolean).map(function (o) { return o.label; }).join(' · ');
  const cards = buildCards(ans, res);
  const interp = cards.map(function (c) {
    return '<div class="card icard' + (c.answered ? '' : ' miss') + '" data-card="' + c.key + '">' +
      '<div class="iche"><span class="iq">' + c.q + '</span><span class="ia">' + esc(c.a) + '</span>' + badgeHTML(c.badge) + '</div>' +
      '<p class="ib">' + c.body + '</p>' +
      (c.impact ? '<p class="impact">처방 영향 · <b>' + esc(c.impact) + '</b></p>' : '') +
      '</div>';
  }).join('');
  return '<div class="card sum2">' +
      '<div class="chead"><span class="ctitle">환자 1분 설문 응답</span><span class="cmeta">' + esc(meta.sumMeta) + '</span></div>' +
      '<div class="tnhead"><span>TNSS 증상 강도</span><span class="num">총 ' + total + ' / 12</span></div>' +
      '<div class="tncols">' + tnCols + '</div>' +
      '<div class="hr"></div>' +
      '<div class="meta3">' +
        '<div class="m"><div class="ml">땀 반응</div><div class="mv' + (sweatO ? '' : ' miss') + '">' + (sweatO ? esc(sweatO.sub) : '미응답') + '</div></div>' +
        '<div class="m"><div class="ml">기간</div><div class="mv' + (durO ? '' : ' miss') + '">' + (durO ? esc(durO.short || durO.label) : '미응답') + '</div></div>' +
        '<div class="m"><div class="ml">교란 변수</div><div class="mv' + (dl ? '' : ' miss') + '">' + (dl ? esc(dl) : '미응답') + '</div></div>' +
      '</div>' +
    '</div>' +
    '<div class="sechead"><h2>답별 해석</h2><span class="cnt">선택지 → 가중치</span></div>' +
    '<div class="interps">' + interp + '</div>' +
    (hasAnyAnswer(ans)
      ? '<div class="card weights"><div class="chead"><span class="ctitle">후보 처방 가중치</span><span class="cmeta">상담 보조</span></div><div class="wrows">' + weightRows(res.scores) + '</div></div>'
      : '') +
    '<div class="btnrow"><button type="button" class="act" data-act="step" data-step="form">← 설문</button><button type="button" class="act primary" data-act="step" data-step="result">결과 보기 →</button></div>' +
    '<div class="law">' + LEGAL_NOTICE + '</div>';
}

function resultHTML(ans, res, meta) {
  if (!hasAnyAnswer(ans)) {
    return '<div class="card empty" style="margin-top:12px"><p>아직 설문 응답이 없어요.<br>설문에서 증상·경과를 선택하면 후보 처방이 계산됩니다.</p>' +
      '<div class="btnrow" style="max-width:220px;margin:14px auto 0"><button type="button" class="act primary" data-act="step" data-step="form">설문으로 가기 →</button></div></div>' +
      '<div class="law">' + LEGAL_NOTICE + '</div>';
  }
  const top = res.scores[0];
  const axN = topAxes(res.ax);
  const topKey = topAxisKey(res.ax);
  const axesHtml = AXES.map(function (a) {
    const v = Math.round(res.ax.s[a.key] * 100);
    return '<div class="ax' + (a.key === topKey ? ' on' : '') + '"><div class="axl">' + a.name + '</div><div class="axv num">' + v + '</div><div class="axb"><i style="width:' + v + '%"></i></div></div>';
  }).join('');
  return '<div class="card hero">' +
      '<div class="hero-top"><span class="hlab">상위 후보 · ' + top.label + '</span><span class="cmeta">' + esc(meta.short) + '</span></div>' +
      '<div class="hname">' + top.name + '<em>' + top.hanja + '</em></div>' +
      '<div class="hsub">' + (axN.length ? axN.join(' · ') + ' 축 우세' : '뚜렷한 축 없음 — 응답을 확인하세요') + '</div>' +
      '<div class="hero-foot"><div class="hbig num">' + top.score + '<i>%</i></div><button type="button" class="act primary" data-act="open-dict" data-id="' + top.id + '">처방 상세 →</button></div>' +
    '</div>' +
    '<div class="card axes"><div class="chead"><span class="ctitle">병증 축 점수</span><span class="cmeta">0~100 · 응답 반영</span></div><div class="axgrid">' + axesHtml + '</div></div>' +
    '<div class="sechead"><h2>후보 처방 가중치</h2><span class="cnt">처방 누르면 상세</span></div>' +
    '<div class="card weights" style="margin-top:0"><div class="wrows">' + weightRows(res.scores) + '</div></div>' +
    '<div class="btnrow"><button type="button" class="act" data-act="step" data-step="study">← 학습 해석</button><button type="button" class="act" data-act="step" data-step="form">설문 수정</button></div>' +
    '<div class="law">' + LEGAL_NOTICE + '</div>';
}

/* ───── 처방 사전 ───── */
function dictMatches(r, q) {
  if (!q) return true;
  const hay = [r.name, r.hanja, catLabel(r.cat), r.herbs.join(' '), r.indication, r.caution, r.key, r.guide].join(' ').toLowerCase();
  return hay.indexOf(q) !== -1;
}
function dictCardHTML(r) {
  const done = lsGet('hd_dict:' + r.id) === '1';
  const hs = r.herbs.slice(0, 4).join(' · ') + (r.herbs.length > 4 ? ' 외 ' + (r.herbs.length - 4) : '');
  return '<button type="button" class="dcard" data-act="open-dict" data-id="' + r.id + '">' +
    '<div class="dtop"><span class="dname">' + r.name + '</span><span class="dhanja">' + r.hanja + '</span><span class="dtag">' + catLabel(r.cat) + '</span></div>' +
    '<div class="dind">' + r.indication + '</div>' +
    '<div class="dmeta">' + (done ? '<span class="ddone">' + ic('check', 2.6) + '복습 완료</span><span>·</span>' : '') + '<span>' + hs + '</span></div>' +
    '</button>';
}
function dictListHTML() {
  const q = (S.dict.q || '').trim().toLowerCase();
  const cat = S.dict.cat || 'all';
  const list = RX_LIST.filter(function (r) { return (cat === 'all' || r.cat === cat) && dictMatches(r, q); });
  if (!list.length) return '<div class="card empty">검색 결과가 없습니다.<br>처방명·한자·약재·증상으로 다시 검색해 보세요.</div>';
  return list.map(dictCardHTML).join('');
}
function viewDict() {
  const doneCount = RX_LIST.filter(function (r) { return lsGet('hd_dict:' + r.id) === '1'; }).length;
  const cat = S.dict.cat || 'all';
  return headerHTML({ icon: 'book', sm: true, title: '처방 사전', right: '<span class="cmeta num">' + RX_LIST.length + '처방</span>', status: '공개 방제학 기준 학습용 요약 · 복습 완료 ' + doneCount + '/' + RX_LIST.length }) +
    '<label class="search">' + ic('search') + '<input id="dictSearch" type="search" inputmode="search" enterkeyhint="search" placeholder="처방명 · 약재 · 증상 검색" value="' + esc(S.dict.q) + '" autocomplete="off" aria-label="처방 검색"></label>' +
    '<div class="cats" role="group" aria-label="처방 분류">' + CATS.map(function (c) {
      const on = cat === c.id;
      return '<button type="button" class="cat' + (on ? ' sel' : '') + '" data-act="dict-cat" data-id="' + c.id + '" aria-pressed="' + on + '">' + c.label + '</button>';
    }).join('') + '</div>' +
    '<div class="dlist" id="dictList">' + dictListHTML() + '</div>' +
    '<div class="law">공개 방제학 기준 학습용 요약 · 복용 전 진찰 소견을 따릅니다</div>';
}

/* ───── 설정 ───── */
function viewSettings() {
  const keys = lsKeys().filter(function (k) { return k && k.indexOf('hd_') === 0; });
  const nCase = keys.filter(function (k) { return k.indexOf('hd_case:') === 0; }).length;
  const nAns = keys.filter(function (k) { return k.indexOf('hd_answers:') === 0; }).length;
  const nDict = keys.filter(function (k) { return k.indexOf('hd_dict:') === 0; }).length;
  const nNote = keys.filter(function (k) { return k.indexOf('hd_note:') === 0; }).length;
  const nCheck = keys.filter(function (k) { return k.indexOf('hd_alert:') === 0 || k.indexOf('hd_stock:') === 0; }).length;
  const confirmBox = resetPending
    ? '<div class="confirm-box" id="confirmBox"><p>정말 초기화할까요? 추가한 케이스·설문 응답·복약 메모·체크가 모두 지워지고 되돌릴 수 없습니다.</p>' +
      '<div class="btnrow"><button type="button" class="act" data-act="cancel-reset">취소</button><button type="button" class="act danger" data-act="do-reset">초기화</button></div></div>'
    : '<div class="btnrow"><button type="button" class="act wide" data-act="ask-reset">' + ic('reset') + '체크/케이스/메모 초기화</button></div>';
  return headerHTML({ icon: 'sliders', sm: true, title: '설정', right: '<span class="cmeta num">v1.0</span>', status: '이 기기에만 저장 · 오프라인 지원' }) +
    '<div class="card setcard"><div class="set-h">' + ic('shield') + '연습 데이터 모드</div>' +
      '<p class="set-p">가족·연습 케이스로 문진 흐름을 익히는 상담 보조 도구입니다. 입력한 케이스·설문 응답·메모·체크는 서버로 보내지 않고 이 기기의 브라우저(localStorage)에만 저장됩니다.</p>' +
      '<div class="kv"><span>이 기기의 저장 항목</span><span class="num">케이스 ' + nCase + ' · 응답 ' + nAns + ' · 복습 ' + nDict + ' · 메모 ' + nNote + ' · 확인 ' + nCheck + '</span></div>' +
    '</div>' +
    '<div class="card setcard"><div class="set-h">' + ic('reset') + '데이터 초기화</div>' +
      '<p class="set-p">추가한 케이스, 설문 응답, 복약지도 메모, 복습·알림·재고 체크가 모두 지워집니다. 기본 연습 케이스와 처방 사전은 그대로 남습니다.</p>' + confirmBox +
    '</div>' +
    '<div class="card setcard"><div class="set-h">' + ic('gauge') + '가중치 엔진 · 법적 경계</div>' +
      '<ul class="set-list">' +
        '<li><b>가중치 엔진</b> — 선택지를 병증 축(風熱 · 表實 · 寒飮 · 氣虛 · 陰虛) 점수로 합산하고, 처방별 친화도(0~1.1)를 곱해 후보를 4~96% 가중치로 정렬합니다. 공개 방제학 기준의 학습용 예시입니다.</li>' +
        '<li><b>법적 경계</b> — 설문은 학습·상담 보조용이며 진찰 소견과 의학적 진단·처방을 대신하지 않습니다.</li>' +
        '<li><b>저작권</b> — 교재 원문·도표를 옮기지 않고 공개 방제학 지식을 간결하게 정리한 요약입니다.</li>' +
      '</ul>' +
    '</div>' +
    '<div class="card setcard"><div class="set-h">' + ic('phone') + '앱 정보</div>' +
      '<p class="set-p">홈 화면에 추가하면 오프라인에서도 열립니다. (아이폰: 사파리 공유 → 홈 화면에 추가) 버전 1.0.0 · 오프라인 캐시 hanbang-desk-v1</p>' +
    '</div>' +
    '<div class="law">한방 데스크 · 1인 운영 문진 참고용</div>';
}

const VIEWS = { desk: viewDesk, survey: viewSurvey, dict: viewDict, settings: viewSettings };

/* ══════════════════ 6. 시트 ══════════════════ */
function sheetDictHTML(st) {
  const r = RX_BY_ID[st.id];
  if (!r) return { title: '처방 상세', html: '<div class="card empty">처방을 찾을 수 없습니다.</div>' };
  const done = lsGet('hd_dict:' + r.id) === '1';
  return {
    title: r.name + '<em>' + r.hanja + '</em>',
    html: (st.from === 'compare' ? '<button type="button" class="sheet-back" data-act="open-compare">← 처방 대조로</button>' : '') +
      '<div class="chead" style="margin-top:2px"><span class="ctitle">' + r.key + '</span><span class="cmeta">' + catLabel(r.cat) + ' · 학습용 요약</span></div>' +
      '<div class="sh-lab">핵심 구성</div><div class="herbs">' + r.herbs.map(function (h) { return '<span class="herb">' + h + '</span>'; }).join('') + '</div>' +
      (r.gami ? '<p class="sh-note" style="text-align:left;margin-top:7px">' + r.gami + '</p>' : '') +
      '<div class="sh-lab">적응 증상</div><p class="sh-txt">' + r.indication + '</p>' +
      '<div class="sh-lab">주의 · 감별 포인트</div><div class="caution">' + r.caution + '</div>' +
      '<div class="sh-lab">복약지도</div><div class="guide">' + r.guide + '</div>' +
      '<div class="btnrow"><button type="button" class="act ' + (done ? '' : 'primary') + ' wide" data-act="toggle-dict" data-id="' + r.id + '" aria-pressed="' + done + '">' + (done ? '복습 완료 ✓ · 해제' : '복습 완료 체크') + '</button></div>' +
      '<p class="sh-note">학습용 요약 · 복용 전 진찰 소견을 따릅니다.</p>'
  };
}
function sheetMedHTML(st) {
  const list = medCases();
  if (!list.length) return { title: '복약지도서 초안', html: '<div class="card empty">복약지도서를 만들 케이스가 없습니다.</div>' };
  let cid = st.caseId && list.some(function (c) { return c.id === st.caseId; }) ? st.caseId : list[0].id;
  st.caseId = cid;
  const c = getCase(cid);
  const info = caseRx(c);
  const rx = RX_BY_ID[info.rx];
  const saved = lsGet('hd_note:' + cid);
  const text = saved != null ? saved : medDraftFor(c, rx);
  return {
    title: '복약지도서 초안',
    html: '<div class="sh-lab" style="margin-top:2px">대상 케이스</div>' +
      '<div class="pills" role="group" aria-label="대상 케이스 선택">' + list.map(function (x) {
        const on = x.id === cid;
        return '<button type="button" class="pill' + (on ? ' sel' : '') + '" data-act="med-case" data-id="' + esc(x.id) + '" aria-pressed="' + on + '">' + esc(x.name) + '</button>';
      }).join('') + '</div>' +
      '<div class="medcard"><div><div class="mname">' + rx.name + '<em>' + rx.hanja + '</em></div><div class="mkey">' + info.source + ' · ' + rx.key + '</div></div></div>' +
      '<div class="sh-lab">복약지도서 문구</div>' +
      '<textarea id="medText" class="medtext" spellcheck="false" aria-label="복약지도서 초안">' + esc(text) + '</textarea>' +
      '<div class="btnrow"><button type="button" class="act primary" data-act="copy-med">' + ic('copy') + '복사</button><button type="button" class="act" data-act="save-med">' + ic('save') + '메모 저장</button></div>' +
      '<button type="button" class="linkbtn" data-act="reset-med">초안 다시 생성</button>' +
      '<p class="sh-note">복사한 문구를 보내기 전에 한 번 읽어 확인하세요. 메모 저장은 이 기기에만 됩니다.</p>'
  };
}
function sheetNewcaseHTML() {
  return {
    title: '신규 케이스 추가',
    html: '<p class="sh-txt" style="margin-top:2px">가족·연습 케이스로 저장돼요. 이 기기에만 저장되고 서버로 보내지 않습니다.</p>' +
      '<label class="field"><span>이름</span><input id="ncName" type="text" maxlength="14" placeholder="예: 엄마" autocomplete="off" enterkeyhint="next"></label>' +
      '<label class="field"><span>사유 · 구분</span><input id="ncTopic" type="text" maxlength="24" placeholder="예: 비염 재상담 · 가족 연습" autocomplete="off" enterkeyhint="done"></label>' +
      '<p class="field-err" id="ncErr" hidden>이름을 입력해 주세요.</p>' +
      '<div class="btnrow"><button type="button" class="act" data-act="close-sheet">취소</button><button type="button" class="act primary" data-act="add-case">케이스 추가</button></div>' +
      '<p class="sh-note">추가한 케이스는 상담 목록과 설문 케이스 칩에 바로 나타납니다.</p>'
  };
}
function sheetStockHTML() {
  const done = STOCK.filter(function (s) { return lsGet('hd_stock:' + s.id) === '1'; }).length;
  return {
    title: '재고 점검',
    html: '<div class="chead" style="margin-top:2px"><span class="sh-txt">점검 완료 <b class="num">' + done + '</b> / ' + STOCK.length + '</span><span class="cmeta">탭해서 확인 표시</span></div>' +
      '<div class="card alerts" style="margin-top:10px">' + STOCK.map(function (s) {
        const on = lsGet('hd_stock:' + s.id) === '1';
        return '<div class="arow' + (on ? ' done' : '') + '">' +
          '<span class="tag ' + s.tone + '">' + s.tag + '</span><span class="atxt">' + s.name + '</span>' +
          '<span class="aval ' + (s.tone === 'calm' ? 'calm' : '') + (on ? ' done' : '') + '">' + s.level + '</span>' +
          '<button type="button" class="checkbtn" data-act="toggle-stock" data-id="' + s.id + '" aria-pressed="' + on + '" aria-label="' + s.name + ' 점검 확인"><span class="ring">' + ic('check', 2.6) + '</span></button></div>';
      }).join('') + '</div>' +
      '<p class="sh-note">확인 표시는 이 기기에 저장됩니다.</p>'
  };
}
function sheetCompareHTML() {
  return {
    title: '후보 처방 대조',
    html: '<p class="sh-txt" style="margin-top:2px">비염·호흡 처방 5종의 한 줄 감별점입니다. 처방을 누르면 상세로 이동합니다.</p>' +
      '<div class="dlist" style="margin-top:10px">' + CAND.map(function (c) {
        const r = RX_BY_ID[c.id];
        return '<button type="button" class="dcard compact" data-act="open-dict" data-id="' + r.id + '" data-from="compare">' +
          '<div class="dtop"><span class="dname">' + r.name + '</span><span class="dhanja">' + r.hanja + '</span></div>' +
          '<div class="dkey">' + r.key + '</div><div class="dherb">' + r.herbs.join(' · ') + '</div></button>';
      }).join('') + '</div>'
  };
}
function renderSheet() {
  const st = S.sheet;
  if (!st) return;
  let out;
  if (st.type === 'dict') out = sheetDictHTML(st);
  else if (st.type === 'med') out = sheetMedHTML(st);
  else if (st.type === 'newcase') out = sheetNewcaseHTML();
  else if (st.type === 'stock') out = sheetStockHTML();
  else if (st.type === 'compare') out = sheetCompareHTML();
  else return;
  $id('sheetTitle').innerHTML = out.title;
  $id('sheetBody').innerHTML = out.html;
}

function showSheetDom(open) {
  const bd = $id('backdrop'), sh = $id('sheet'), app = $id('app');
  bd.classList.toggle('open', open);
  sh.classList.toggle('open', open);
  bd.setAttribute('aria-hidden', open ? 'false' : 'true');
  sh.setAttribute('aria-hidden', open ? 'false' : 'true');
  try { sh.inert = !open; bd.inert = !open; app.inert = open; } catch (e) {}
  document.body.classList.toggle('sheet-open', open);
}
function openSheet(st, opts) {
  opts = opts || {};
  lastFocus = document.activeElement;
  S.sheet = st;
  renderSheet();
  showSheetDom(true);
  if (!opts.restore) saveSession();
  setTimeout(function () {
    if (!S.sheet) return;
    if (S.sheet.type === 'newcase' && !opts.restore) { const n = $id('ncName'); if (n) { n.focus({ preventScroll: true }); return; } }
    const sh = $id('sheet');
    try { sh.focus({ preventScroll: true }); } catch (e) {}
  }, opts.restore ? 0 : 80);
}
function closeSheet(silent) {
  if (!S.sheet) return;
  S.sheet = null;
  showSheetDom(false);
  if (!silent) saveSession();
  if (lastFocus && document.contains(lastFocus) && lastFocus.focus) { try { lastFocus.focus({ preventScroll: true }); } catch (e) {} }
  lastFocus = null;
}

/* ══════════════════ 7. 토스트 · 동작 ══════════════════ */
function toast(msg) {
  const el = $id('toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(function () { el.classList.remove('show'); }, 1900);
}
function rerender() {
  $id('main').innerHTML = VIEWS[S.tab]();
  $id('tabbar').innerHTML = tabbarHTML();
  if (S.sheet) renderSheet();
}
function switchTab(tab) {
  if (S.tab === tab && !S.sheet) return;
  closeSheet(true);
  S.tab = tab;
  resetPending = false;
  saveSession();
  rerender();
  window.scrollTo(0, 0);
}
function switchStep(step) {
  if (S.step === step) return;
  S.step = step;
  saveSession();
  rerender();
  window.scrollTo(0, 0);
}
function goSurvey(caseId, step) {
  closeSheet(true);
  S.tab = 'survey';
  S.surveyCase = (caseId && surveyCases().some(function (c) { return c.id === caseId; })) ? caseId : 'new';
  S.step = step || 'form';
  saveSession();
  rerender();
  window.scrollTo(0, 0);
}
function saveAnswers(ans) {
  lsSet('hd_answers:' + S.surveyCase, JSON.stringify(ans));
}
function refreshAnswerUI() {
  const ans = answersFor(S.surveyCase);
  const res = computeResult(ans);
  document.querySelectorAll('[data-act="tnss"]').forEach(function (b) {
    const on = ans.tnss[+b.dataset.i] === +b.dataset.v;
    b.classList.toggle('sel', on);
    b.setAttribute('aria-pressed', on ? 'true' : 'false');
  });
  const tt = $id('tnssTotal');
  if (tt) tt.textContent = '총 ' + tnssTotal(ans) + ' / 12 · 0~3점';
  document.querySelectorAll('[data-act="ans-opt"]').forEach(function (b) {
    const on = ans[b.dataset.q] === b.dataset.v;
    b.classList.toggle('sel', on);
    b.setAttribute('aria-pressed', on ? 'true' : 'false');
  });
  document.querySelectorAll('[data-act="ans-multi"]').forEach(function (b) {
    const on = (ans.disturb || []).indexOf(b.dataset.v) !== -1;
    b.classList.toggle('sel', on);
    b.setAttribute('aria-pressed', on ? 'true' : 'false');
  });
  const lp = $id('livePreview');
  if (lp) lp.innerHTML = livePreviewHTML(res, ans);
  const ra = $id('resetAns');
  if (ra) ra.hidden = !lsGet('hd_answers:' + S.surveyCase);
}
function updateDictList() {
  const el = $id('dictList');
  if (el) el.innerHTML = dictListHTML();
}

async function copyMed() {
  const ta = $id('medText');
  if (!ta) return;
  const text = ta.value;
  let ok = false;
  try { await navigator.clipboard.writeText(text); ok = true; } catch (e) { ok = false; }
  if (!ok) {
    try {
      ta.focus(); ta.select();
      ok = document.execCommand('copy');
      ta.setSelectionRange(0, 0);
    } catch (e2) { ok = false; }
  }
  toast(ok ? '복약지도서를 복사했어요' : '복사가 막혔어요 — 길게 눌러 복사해 주세요');
}

function addCase() {
  const nameEl = $id('ncName'), topicEl = $id('ncTopic'), errEl = $id('ncErr');
  if (!nameEl) return;
  const name = nameEl.value.trim();
  if (!name) { if (errEl) errEl.hidden = false; nameEl.focus(); return; }
  if (errEl) errEl.hidden = true;
  const topic = (topicEl ? topicEl.value.trim() : '') || '연습 문진';
  const id = 'u' + Date.now().toString(36) + Math.floor(Math.random() * 36).toString(36);
  const c = { id: id, name: name.slice(0, 14), topic: topic.slice(0, 24), sub: '설문 전 · ' + nowHM(), time: nowHM(), stage: 'intake', rx: null, custom: true, createdAt: Date.now() };
  lsSet('hd_case:' + id, JSON.stringify(c));
  closeSheet(true);
  S.tab = 'desk';
  saveSession();
  rerender();
  toast('케이스를 추가했어요');
}

function resetAllData() {
  lsKeys().forEach(function (k) { if (k && k.indexOf('hd_') === 0) lsDel(k); });
  const sks = [];
  try { for (let i = 0; i < window.sessionStorage.length; i++) sks.push(window.sessionStorage.key(i)); } catch (e) {}
  sks.forEach(function (k) { if (k && k.indexOf('hd_session_') === 0) ssDel(k); });
  resetPending = false;
  S.step = 'form';
  S.surveyCase = 'kim';
  S.dict = { q: '', cat: 'all' };
  rerender();
  toast('연습 데이터를 초기화했어요');
}

/* ══════════════════ 8. 이벤트 ══════════════════ */
function handleClick(e) {
  const el = e.target.closest('[data-act]');
  if (!el) return;
  const act = el.dataset.act;
  const id = el.dataset.id;

  if (act === 'tab') { switchTab(el.dataset.tab); return; }
  if (act === 'step') { switchStep(el.dataset.step); return; }
  if (act === 'survey-case') { S.surveyCase = id; saveSession(); rerender(); window.scrollTo(0, 0); return; }
  if (act === 'close-sheet') { closeSheet(false); return; }
  if (act === 'bell') { const sec = $id('alertsSec'); if (sec) sec.scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }

  /* 데스크 */
  if (act === 'open-newcase') { openSheet({ type: 'newcase' }); return; }
  if (act === 'add-case') { addCase(); return; }
  if (act === 'toggle-alert') {
    if (lsGet('hd_alert:' + id) === '1') lsDel('hd_alert:' + id); else lsSet('hd_alert:' + id, '1');
    rerender();
    return;
  }
  if (act === 'go-result') {
    const c = getCase(id);
    if (!c) return;
    if (c.id === 'lee') { openSheet({ type: 'med', caseId: 'lee' }); return; }
    goSurvey(c.id === 'park' ? 'new' : c.id, 'result');
    return;
  }
  if (act === 'go-form') {
    const c = getCase(id);
    if (!c) return;
    goSurvey(c.id === 'park' ? 'new' : c.id, 'form');
    return;
  }
  if (act === 'open-med') { openSheet({ type: 'med', caseId: id }); return; }
  if (act === 'quick') {
    const q = el.dataset.q;
    if (q === 'new') { goSurvey('new', 'form'); }
    else if (q === 'med') { const list = medCases(); openSheet({ type: 'med', caseId: list.length ? (list.some(function (c) { return c.id === 'lee'; }) ? 'lee' : list[0].id) : null }); }
    else if (q === 'compare') { openSheet({ type: 'compare' }); }
    else if (q === 'stock') { openSheet({ type: 'stock' }); }
    return;
  }

  /* 설문 응답 */
  if (act === 'tnss') {
    const ans = answersFor(S.surveyCase);
    ans.tnss[+el.dataset.i] = +el.dataset.v;
    saveAnswers(ans);
    refreshAnswerUI();
    return;
  }
  if (act === 'ans-opt') {
    const ans = answersFor(S.surveyCase);
    ans[el.dataset.q] = el.dataset.v;
    saveAnswers(ans);
    refreshAnswerUI();
    return;
  }
  if (act === 'ans-multi') {
    const ans = answersFor(S.surveyCase);
    const v = el.dataset.v;
    const arr = ans.disturb || [];
    const idx = arr.indexOf(v);
    if (idx !== -1) arr.splice(idx, 1);
    else {
      if (v === 'cold') { const j = arr.indexOf('nocold'); if (j !== -1) arr.splice(j, 1); }
      if (v === 'nocold') { const j = arr.indexOf('cold'); if (j !== -1) arr.splice(j, 1); }
      arr.push(v);
    }
    ans.disturb = arr;
    saveAnswers(ans);
    refreshAnswerUI();
    return;
  }
  if (act === 'reset-ans') {
    if (resetAnsArmed !== S.surveyCase) {
      resetAnsArmed = S.surveyCase;
      el.textContent = '한 번 더 누르면 지워집니다';
      clearTimeout(resetAnsTimer);
      resetAnsTimer = setTimeout(function () {
        resetAnsArmed = null;
        const b = $id('resetAns');
        if (b) b.textContent = '이 케이스 응답 지우기';
      }, 3000);
      return;
    }
    resetAnsArmed = null;
    clearTimeout(resetAnsTimer);
    lsDel('hd_answers:' + S.surveyCase);
    rerender();
    toast('응답을 지웠어요' + (S.surveyCase === 'kim' ? ' — 기본 응답으로 돌아갑니다' : ''));
    return;
  }

  /* 처방 사전 · 상세 시트 */
  if (act === 'dict-cat') { S.dict.cat = id; saveSession(); rerender(); return; }
  if (act === 'open-dict') {
    const from = el.dataset.from || (S.sheet && S.sheet.type === 'dict' ? S.sheet.from : null) || null;
    openSheet({ type: 'dict', id: id, from: from });
    return;
  }
  if (act === 'open-compare') { openSheet({ type: 'compare' }); return; }
  if (act === 'toggle-dict') {
    const on = lsGet('hd_dict:' + id) === '1';
    if (on) lsDel('hd_dict:' + id); else lsSet('hd_dict:' + id, '1');
    rerender();
    toast(on ? '복습 완료를 해제했어요' : '복습 완료로 표시했어요');
    return;
  }

  /* 복약지도서 */
  if (act === 'med-case') { if (S.sheet) { S.sheet.caseId = id; saveSession(); renderSheet(); } return; }
  if (act === 'copy-med') { copyMed(); return; }
  if (act === 'save-med') {
    const ta = $id('medText'); const cid = S.sheet ? S.sheet.caseId : null;
    if (ta && cid) { lsSet('hd_note:' + cid, ta.value); toast('복약지도 메모를 저장했어요'); }
    return;
  }
  if (act === 'reset-med') {
    const cid = S.sheet ? S.sheet.caseId : null;
    if (cid) { lsDel('hd_note:' + cid); renderSheet(); toast('초안을 다시 만들었어요'); }
    return;
  }

  /* 재고 점검 */
  if (act === 'toggle-stock') {
    if (lsGet('hd_stock:' + id) === '1') lsDel('hd_stock:' + id); else lsSet('hd_stock:' + id, '1');
    renderSheet();
    return;
  }

  /* 설정 초기화 (인라인 2단계) */
  if (act === 'ask-reset') { resetPending = true; rerender(); return; }
  if (act === 'cancel-reset') { resetPending = false; rerender(); return; }
  if (act === 'do-reset') { resetAllData(); return; }
}

function handleInput(e) {
  if (e.target && e.target.id === 'dictSearch') {
    S.dict.q = e.target.value;
    saveSession();
    updateDictList();
  }
}
function handleKeydown(e) {
  if (e.key === 'Escape' && S.sheet) { closeSheet(false); return; }
  if (e.key === 'Enter' && e.target && (e.target.id === 'ncName' || e.target.id === 'ncTopic')) {
    e.preventDefault();
    addCase();
  }
}

/* ══════════════════ 9. 초기화 ══════════════════ */
function loadSession() {
  const tab = ssGet('hd_session_tab');
  if (tab && VIEWS[tab]) S.tab = tab;
  const step = ssGet('hd_session_step');
  if (step && STEPS.some(function (s) { return s.id === step; })) S.step = step;
  const sc = ssGet('hd_session_case');
  if (sc && surveyCases().some(function (c) { return c.id === sc; })) S.surveyCase = sc;
  const d = parseJSON(ssGet('hd_session_dict'));
  if (d && typeof d === 'object') {
    S.dict = { q: typeof d.q === 'string' ? d.q : '', cat: CATS.some(function (c) { return c.id === d.cat; }) ? d.cat : 'all' };
  }
  const sh = parseJSON(ssGet('hd_session_sheet'));
  if (sh && typeof sh === 'object' && ['dict', 'med', 'newcase', 'stock', 'compare'].indexOf(sh.type) !== -1) {
    if (sh.type === 'dict' && !RX_BY_ID[sh.id]) return;
    S.sheet = sh;
  }
}

function registerSW() {
  if (!('serviceWorker' in navigator)) return;
  if (location.protocol !== 'http:' && location.protocol !== 'https:') return;
  window.addEventListener('load', function () {
    navigator.serviceWorker.register('./sw.js').catch(function () {});
  });
}

function init() {
  loadSession();
  rerender();
  if (S.sheet) { renderSheet(); showSheetDom(true); }
  window.scrollTo(0, 0);
  document.addEventListener('click', handleClick);
  document.addEventListener('input', handleInput);
  document.addEventListener('keydown', handleKeydown);
  registerSW();
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
else init();

import { FountainPenAudio } from './audio.js';

const STORAGE_KEY = 'plume_notes_v1';
const SETTINGS_KEY = 'plume_settings_v1';

const PEN_COLLECTION = [
  {
    id: 'mb-149',
    brand: '몽블랑',
    brandEn: 'Montblanc',
    model: '마이스터스튁 149',
    shortName: '149',
    nibMaterial: '18K Au750 투톤',
    defaultSize: 'M',
    feedback: 0.22,
    wetness: 0.85,
    flex: 0.25,
    barrel: '#161619',
    trim: '#d4af5a',
    nibPrimary: '#e5c16c',
    nibSecondary: '#d9dbe0',
    desc: '만년필의 제왕. 거대한 18K 투톤 골드 닙이 종이 위를 버터처럼 미끄러지며 묵직한 저음의 사각임을 들려줍니다.',
    tag: '버터처럼 부드러운 글라이딩',
  },
  {
    id: 'mb-146',
    brand: '몽블랑',
    brandEn: 'Montblanc',
    model: '마이스터스튁 146 르그랑',
    shortName: '146',
    nibMaterial: '14K Au585 투톤',
    defaultSize: 'F',
    feedback: 0.35,
    wetness: 0.72,
    flex: 0.2,
    barrel: '#1a1a1d',
    trim: '#d4af5a',
    nibPrimary: '#e2bd68',
    nibSecondary: '#d9dbe0',
    desc: '균형 잡힌 무게감과 14K 골드 닙의 적당한 탄성으로 장시간 필기에 최적화된 클래식 모델.',
    tag: '균형 잡힌 정갈한 탄성',
  },
  {
    id: 'pk-duofold',
    brand: '파카',
    brandEn: 'Parker',
    model: '듀오폴드 센테니얼',
    shortName: '듀오폴드',
    nibMaterial: '18K 솔리드 골드',
    defaultSize: 'M',
    feedback: 0.28,
    wetness: 0.78,
    flex: 0.2,
    barrel: '#7c211d',
    trim: '#d6b362',
    nibPrimary: '#e6c36e',
    nibSecondary: '#e6c36e',
    desc: '파카의 최상위 플래그십. 매끄럽고 일정한 잉크 토출과 단정하고 묵직한 필기음을 자랑합니다.',
    tag: '묵직하고 매끄러운 흐름',
  },
  {
    id: 'pk-sonnet',
    brand: '파카',
    brandEn: 'Parker',
    model: '소네트 프리미엄 18K',
    shortName: '소네트',
    nibMaterial: '18K 골드',
    defaultSize: 'F',
    feedback: 0.42,
    wetness: 0.65,
    flex: 0.3,
    barrel: '#262932',
    trim: '#cfd4de',
    nibPrimary: '#d5d8e0',
    nibSecondary: '#d5d8e0',
    desc: '부드러운 탄력과 경쾌한 반응성으로 한글과 영문 모두 경쾌하게 써지는 프리미엄 데일리 펜.',
    tag: '경쾌하고 탄력 있는 필기감',
  },
  {
    id: 'wm-edson',
    brand: '워터맨',
    brandEn: 'Waterman',
    model: '에드슨 사파이어',
    shortName: '에드슨',
    nibMaterial: '18K 인레이드 닙',
    defaultSize: 'M',
    feedback: 0.18,
    wetness: 0.9,
    flex: 0.15,
    barrel: '#193b78',
    trim: '#d8b768',
    nibPrimary: '#e6c470',
    nibSecondary: '#e6c470',
    desc: '사파이어 블루 반투명 바디와 일체형 18K 인레이드 닙. 물 흐르듯 유려하고 고요한 필기감을 선사합니다.',
    tag: '극도로 유려하고 촉촉한 닙',
  },
  {
    id: 'wm-carene',
    brand: '워터맨',
    brandEn: 'Waterman',
    model: '카렌 럭스',
    shortName: '카렌',
    nibMaterial: '18K 인레이드 닙',
    defaultSize: 'F',
    feedback: 0.52,
    wetness: 0.62,
    flex: 0.12,
    barrel: '#1f2128',
    trim: '#d7dce5',
    nibPrimary: '#d7dce5',
    nibSecondary: '#d7dce5',
    desc: '요트 선체에서 영감을 받은 유선형 인레이드 닙. 단단하고 날렵하며 또렷한 사각임을 전합니다.',
    tag: '단단하고 날렵한 사각임',
  },
  {
    id: 'pl-823',
    brand: '파이롯트',
    brandEn: 'Pilot',
    model: '커스텀 823 앰버',
    shortName: '커스텀 823',
    nibMaterial: '14K #15 골드',
    defaultSize: 'M',
    feedback: 0.3,
    wetness: 0.82,
    flex: 0.3,
    barrel: '#5b391c',
    trim: '#d4af5a',
    nibPrimary: '#e3be68',
    nibSecondary: '#e3be68',
    desc: '진공 플런저 필러와 15호 대형 닙의 조화. 촉촉한 잉크 흐름과 부드러운 피드백으로 사랑받는 명작.',
    tag: '촉촉하고 안정적인 대용량',
  },
  {
    id: 'pl-urushi',
    brand: '파이롯트',
    brandEn: 'Pilot',
    model: '커스텀 우루시 30호',
    shortName: '우루시 30호',
    nibMaterial: '18K #30 투톤',
    defaultSize: 'M',
    feedback: 0.24,
    wetness: 0.88,
    flex: 0.65,
    barrel: '#6d1c1b',
    trim: '#d6b25e',
    nibPrimary: '#e6c26b',
    nibSecondary: '#dcdee3',
    desc: '전통 옻칠 에보나이트 바디에 30호 초대형 18K 닙을 얹은 최상위 모델. 푹신한 쿠션감이 일품입니다.',
    tag: '푹신한 쿠션감과 웅장한 탄성',
  },
  {
    id: 'pl-falcon',
    brand: '파이롯트',
    brandEn: 'Pilot',
    model: '엘라보 (팔콘) SF',
    shortName: '팔콘',
    nibMaterial: '14K 소프트 닙',
    defaultSize: 'F',
    feedback: 0.48,
    wetness: 0.7,
    flex: 0.85,
    barrel: '#1c1d22',
    trim: '#d4af5a',
    nibPrimary: '#e2bd68',
    nibSecondary: '#e2bd68',
    desc: '특수 후드형 소프트 골드 닙이 필압에 따라 유연하게 휘어지며 강약 있는 획과 사각임을 만듭니다.',
    tag: '유연하게 휘어지는 소프트 닙',
  },
  {
    id: 'pt-3776',
    brand: '플래티넘',
    brandEn: 'Platinum',
    model: '센츄리 #3776 브루고뉴',
    shortName: '3776',
    nibMaterial: '14K 골드',
    defaultSize: 'EF',
    feedback: 0.78,
    wetness: 0.52,
    flex: 0.15,
    barrel: '#5a1b24',
    trim: '#d4af5a',
    nibPrimary: '#e3be68',
    nibSecondary: '#e3be68',
    desc: '플래티넘 특유의 정교하고 기분 좋은 연필 같은 “사각사각” 피드백을 가장 선명하게 느낄 수 있습니다.',
    tag: '선명한 연필 같은 사각사각',
  },
  {
    id: 'pt-president',
    brand: '플래티넘',
    brandEn: 'Platinum',
    model: '프레지던트 18K',
    shortName: '프레지던트',
    nibMaterial: '18K 투톤 골드',
    defaultSize: 'F',
    feedback: 0.64,
    wetness: 0.6,
    flex: 0.18,
    barrel: '#1b1c20',
    trim: '#d4af5a',
    nibPrimary: '#e4c16d',
    nibSecondary: '#d8d9dd',
    desc: '정제된 18K 닙의 단정함과 플래티넘 특유의 섬세한 종이 질감 피드백이 어우러진 플래그십.',
    tag: '단정하고 섬세한 고급 세필',
  },
];

const INK_PALETTE = [
  { id: 'mb-black', name: '미스터리 블랙', brand: 'Montblanc', color: '#1d1d21' },
  { id: 'iro-konpeki', name: '이로시주쿠 콘페키', brand: 'Pilot', color: '#1b5e9c' },
  { id: 'iro-yamabudo', name: '이로시주쿠 산머루', brand: 'Pilot', color: '#7b2253' },
  { id: 'wm-serenity', name: '세레니티 블루', brand: 'Waterman', color: '#1c4785' },
  { id: 'pk-blueblack', name: '퀑크 블루블랙', brand: 'Parker', color: '#233349' },
  { id: 'pt-sepia', name: '클래식 세피아 블랙', brand: 'Platinum', color: '#4a3625' },
  { id: 'mb-burgundy', name: '버건디 레드', brand: 'Montblanc', color: '#7c2329' },
  { id: 'emerald', name: '딥 에메랄드', brand: 'Atelier', color: '#1c4d3e' },
];

const NIB_SIZES = ['EF', 'F', 'M', 'B', 'STUB'];

const audio = new FountainPenAudio();

const defaultSettings = {
  penId: 'mb-149',
  nibSize: 'M',
  inkId: 'mb-black',
  paper: 'midori',
  ruled: 'ruled',
  lamp: false,
  soundEnabled: true,
  volume: 85,
};

let settings = loadSettings();
let notes = loadNotes();
let activeNoteId = notes[0].id;
let selectedBrandTab = '전체';
let isComposing = false;
let nibAnimTimer = null;

// DOM Elements
const appShell = document.getElementById('appShell');
const paperSheet = document.getElementById('paperSheet');
const paperLinesEl = document.getElementById('paperLines');
const floatingNib = document.getElementById('floatingNib');
const hiddenInput = document.getElementById('hiddenInput');

const activeNoteTitleEl = document.getElementById('activeNoteTitle');
const noteStatsEl = document.getElementById('noteStats');
const activePenLabelEl = document.getElementById('activePenLabel');
const nibFeedbackTagEl = document.getElementById('nibFeedbackTag');
const penBrandDotEl = document.getElementById('penBrandDot');
const shortPenNameEl = document.getElementById('shortPenName');
const nibSizeBadgeEl = document.getElementById('nibSizeBadge');
const inkSwatchEl = document.getElementById('inkSwatch');
const activeInkNameEl = document.getElementById('activeInkName');

const lampBtn = document.getElementById('lampBtn');
const soundBtn = document.getElementById('soundBtn');
const soundIconOn = document.getElementById('soundIconOn');
const soundIconOff = document.getElementById('soundIconOff');

const penCaseDialog = document.getElementById('penCaseDialog');
const inkWellDialog = document.getElementById('inkWellDialog');
const notesDialog = document.getElementById('notesDialog');
const settingsDialog = document.getElementById('settingsDialog');
const installDialog = document.getElementById('installDialog');

function loadSettings() {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    return raw ? { ...defaultSettings, ...JSON.parse(raw) } : { ...defaultSettings };
  } catch {
    return { ...defaultSettings };
  }
}

function saveSettings() {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage errors
  }
}

function getActivePen() {
  return PEN_COLLECTION.find((p) => p.id === settings.penId) || PEN_COLLECTION[0];
}

function getActiveInk() {
  return INK_PALETTE.find((i) => i.id === settings.inkId) || INK_PALETTE[0];
}

function makeCharObj(ch) {
  const ink = getActiveInk();
  const pen = getActivePen();
  const shadeVar = 0.85 + Math.random() * 0.15;
  return {
    ch,
    color: ink.color,
    dy: ((Math.random() - 0.5) * 0.7).toFixed(2),
    rot: ((Math.random() - 0.5) * (pen.flex > 0.5 ? 1.4 : 0.8)).toFixed(2),
    op: shadeVar.toFixed(2),
  };
}

function textToLines(text) {
  return text.split('\n').map((line) => [...line].map((ch) => makeCharObj(ch)));
}

function loadNotes() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // Fallback
  }
  return [
    {
      id: 'plume_' + Date.now(),
      title: '첫 번째 필기',
      updatedAt: Date.now(),
      lines: textToLines(
        '만년필을 고르고 잉크를 채워 종이 위에 첫 획을 그어 보세요.\n브랜드와 촉마다 다른 사각임을 느낄 수 있습니다.'
      ),
    },
  ];
}

function saveNotes() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
  } catch {
    // Ignore
  }
}

function getActiveNote() {
  return notes.find((n) => n.id === activeNoteId) || notes[0];
}

function getPlainText(note) {
  return note.lines.map((line) => line.map((c) => c.ch).join('')).join('\n');
}

function applySettingsToUI() {
  const pen = getActivePen();
  const ink = getActiveInk();

  document.body.dataset.paper = settings.paper;
  document.body.dataset.ruled = settings.ruled;
  document.body.dataset.lamp = String(settings.lamp);
  document.body.dataset.nib = settings.nibSize;

  document.documentElement.style.setProperty('--active-ink', ink.color);
  document.documentElement.style.setProperty('--pen-barrel', pen.barrel);
  document.documentElement.style.setProperty('--pen-trim', pen.trim);
  document.documentElement.style.setProperty('--nib-primary', pen.nibPrimary);
  document.documentElement.style.setProperty('--nib-secondary', pen.nibSecondary);

  activePenLabelEl.textContent = `${pen.brand} ${pen.model} (${pen.nibMaterial})`;
  nibFeedbackTagEl.textContent = pen.tag;
  penBrandDotEl.style.background = pen.barrel;
  shortPenNameEl.textContent = pen.shortName;
  nibSizeBadgeEl.textContent = settings.nibSize;
  inkSwatchEl.style.background = ink.color;
  activeInkNameEl.textContent = ink.name;

  lampBtn.classList.toggle('active', settings.lamp);
  audio.setEnabled(settings.soundEnabled);
  audio.setVolume(settings.volume / 100);
  soundIconOn.classList.toggle('hidden', !settings.soundEnabled);
  soundIconOff.classList.toggle('hidden', settings.soundEnabled);

  document.querySelectorAll('.chip-row').forEach((row) => {
    const key = row.dataset.setting;
    row.querySelectorAll('.chip').forEach((chip) => {
      chip.classList.toggle('selected', chip.dataset.val === settings[key]);
    });
  });
  document.getElementById('volumeSlider').value = settings.volume;
}

function positionFloatingNib() {
  const caret = paperLinesEl.querySelector('.active-caret');
  if (!caret) return;
  const rect = caret.getBoundingClientRect();
  const sheetRect = paperSheet.getBoundingClientRect();

  // Hide if scrolled outside paper viewport
  if (rect.top < sheetRect.top - 10 || rect.top > sheetRect.bottom + 10) {
    floatingNib.style.opacity = '0';
    return;
  }
  floatingNib.style.opacity = '0.95';
  floatingNib.style.left = `${rect.left}px`;
  floatingNib.style.top = `${rect.top + rect.height * 0.85}px`;
}

function triggerNibMotion() {
  floatingNib.classList.remove('writing');
  void floatingNib.offsetWidth; // Restart keyframe
  floatingNib.classList.add('writing');
  clearTimeout(nibAnimTimer);
  nibAnimTimer = setTimeout(() => floatingNib.classList.remove('writing'), 180);
}

function renderPaper(markLastFresh = false) {
  const note = getActiveNote();
  activeNoteTitleEl.textContent = note.title;

  const fragment = document.createDocumentFragment();
  note.lines.forEach((line, lineIdx) => {
    const lineEl = document.createElement('div');
    lineEl.className = 'pen-line';

    line.forEach((c, charIdx) => {
      const span = document.createElement('span');
      const isNewest =
        markLastFresh && lineIdx === note.lines.length - 1 && charIdx === line.length - 1;
      span.className = isNewest ? 'pen-char fresh-wet' : 'pen-char';
      span.style.setProperty('--char-ink', c.color);
      span.style.setProperty('--dy', `${c.dy}px`);
      span.style.setProperty('--rot', `${c.rot}deg`);
      span.style.setProperty('--char-op', c.op);
      span.textContent = c.ch === ' ' ? '\u00A0' : c.ch;
      if (isNewest) {
        setTimeout(() => span.classList.remove('fresh-wet'), 900);
      }
      lineEl.appendChild(span);
    });

    if (lineIdx === note.lines.length - 1) {
      const caret = document.createElement('span');
      caret.className = 'active-caret';
      lineEl.appendChild(caret);
    }

    fragment.appendChild(lineEl);
  });

  paperLinesEl.replaceChildren(fragment);

  const totalChars = note.lines.reduce((sum, l) => sum + l.length, 0);
  noteStatsEl.textContent = `${totalChars}자 · ${note.lines.length}행`;

  paperSheet.scrollTop = paperSheet.scrollHeight;
  requestAnimationFrame(positionFloatingNib);
}

function getAudioProfile() {
  const pen = getActivePen();
  return {
    feedback: pen.feedback,
    wetness: pen.wetness,
    flex: pen.flex,
    nibWidth: settings.nibSize,
  };
}

function appendCharacter(ch) {
  const note = getActiveNote();
  const currentLine = note.lines[note.lines.length - 1];
  currentLine.push(makeCharObj(ch));
  note.updatedAt = Date.now();

  if (ch === ' ') {
    audio.playSpace(getAudioProfile());
  } else {
    audio.playPenStroke(ch, getAudioProfile());
    triggerNibMotion();
  }

  saveNotes();
  renderPaper(true);
}

function performNewLine() {
  const note = getActiveNote();
  note.lines.push([]);
  note.updatedAt = Date.now();
  audio.playNewLine(getAudioProfile());
  triggerNibMotion();
  hiddenInput.value = '';
  saveNotes();
  renderPaper(false);
}

function handleBackspace() {
  const note = getActiveNote();
  const currentLine = note.lines[note.lines.length - 1];
  if (currentLine.length > 0) {
    currentLine.pop();
  } else if (note.lines.length > 1) {
    note.lines.pop();
  } else {
    return;
  }
  audio.playErase();
  saveNotes();
  renderPaper(false);
}

function focusWriting() {
  audio.unlock();
  hiddenInput.focus({ preventScroll: true });
}

paperSheet.addEventListener('click', focusWriting);
paperSheet.addEventListener('scroll', positionFloatingNib);
window.addEventListener('resize', positionFloatingNib);
document.getElementById('focusKeyboardBtn').addEventListener('click', focusWriting);

// Input & Korean IME
hiddenInput.addEventListener('compositionstart', () => {
  isComposing = true;
});

hiddenInput.addEventListener('compositionend', (e) => {
  isComposing = false;
  const text = e.data || hiddenInput.value;
  hiddenInput.value = '';
  if (text) {
    for (const ch of text) {
      if (ch === '\n') performNewLine();
      else appendCharacter(ch);
    }
  }
});

hiddenInput.addEventListener('keydown', (e) => {
  audio.unlock();
  if (e.key === 'Enter') {
    e.preventDefault();
    isComposing = false;
    hiddenInput.value = '';
    performNewLine();
    return;
  }
  if (e.key === 'Backspace') {
    if (!isComposing && hiddenInput.value === '') {
      e.preventDefault();
      handleBackspace();
    }
    return;
  }
  if (e.isComposing || e.keyCode === 229) {
    audio.playPenStroke('k', getAudioProfile());
    triggerNibMotion();
  }
});

hiddenInput.addEventListener('input', () => {
  if (isComposing) return;
  const val = hiddenInput.value;
  if (!val) return;
  hiddenInput.value = '';
  for (const ch of val) {
    if (ch === '\n') performNewLine();
    else appendCharacter(ch);
  }
});

// Bottom Bar Actions
document.getElementById('newLineBtn').addEventListener('click', () => {
  audio.unlock();
  performNewLine();
  focusWriting();
});

document.getElementById('nibSizeBtn').addEventListener('click', () => {
  audio.unlock();
  audio.playCapClick();
  const idx = NIB_SIZES.indexOf(settings.nibSize);
  settings.nibSize = NIB_SIZES[(idx + 1) % NIB_SIZES.length];
  saveSettings();
  applySettingsToUI();
  requestAnimationFrame(positionFloatingNib);
  focusWriting();
});

// Pen Case Modal
function renderPenCase() {
  const brands = ['전체', ...new Set(PEN_COLLECTION.map((p) => p.brand))];
  const tabsEl = document.getElementById('brandTabs');
  const cardsEl = document.getElementById('penCards');

  tabsEl.replaceChildren();
  brands.forEach((b) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `brand-tab ${b === selectedBrandTab ? 'active' : ''}`;
    btn.textContent = b;
    btn.addEventListener('click', () => {
      selectedBrandTab = b;
      renderPenCase();
    });
    tabsEl.appendChild(btn);
  });

  const filtered =
    selectedBrandTab === '전체'
      ? PEN_COLLECTION
      : PEN_COLLECTION.filter((p) => p.brand === selectedBrandTab);

  cardsEl.replaceChildren();
  filtered.forEach((pen) => {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = `pen-card ${pen.id === settings.penId ? 'selected' : ''}`;

    const top = document.createElement('div');
    top.className = 'pen-card-top';

    const name = document.createElement('span');
    name.className = 'pen-card-name';
    name.textContent = `${pen.brand} ${pen.model}`;

    const nib = document.createElement('span');
    nib.className = 'pen-card-nib';
    nib.textContent = pen.nibMaterial;

    top.append(name, nib);

    const desc = document.createElement('div');
    desc.className = 'pen-card-desc';
    desc.textContent = pen.desc;

    card.append(top, desc);
    card.addEventListener('click', () => {
      audio.unlock();
      audio.playCapClick();
      settings.penId = pen.id;
      settings.nibSize = pen.defaultSize;
      saveSettings();
      applySettingsToUI();
      penCaseDialog.close();
      focusWriting();
    });

    cardsEl.appendChild(card);
  });
}

document.getElementById('openPenCaseBtn').addEventListener('click', () => {
  renderPenCase();
  penCaseDialog.showModal();
});
document.getElementById('openPenCaseBtnBottom').addEventListener('click', () => {
  renderPenCase();
  penCaseDialog.showModal();
});

// Inkwell Modal
function renderInkGrid() {
  const grid = document.getElementById('inkGrid');
  grid.replaceChildren();
  INK_PALETTE.forEach((ink) => {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = `ink-card ${ink.id === settings.inkId ? 'selected' : ''}`;

    const dot = document.createElement('span');
    dot.className = 'ink-bottle-dot';
    dot.style.background = ink.color;

    const info = document.createElement('div');
    const title = document.createElement('div');
    title.className = 'ink-card-title';
    title.textContent = ink.name;
    const brand = document.createElement('div');
    brand.className = 'ink-card-brand';
    brand.textContent = ink.brand;

    info.append(title, brand);
    card.append(dot, info);

    card.addEventListener('click', () => {
      audio.unlock();
      audio.playInkDip();
      settings.inkId = ink.id;
      saveSettings();
      applySettingsToUI();
      inkWellDialog.close();
      focusWriting();
    });

    grid.appendChild(card);
  });
}

document.getElementById('openInkWellBtn').addEventListener('click', () => {
  renderInkGrid();
  inkWellDialog.showModal();
});

// Lamp & Sound
lampBtn.addEventListener('click', () => {
  audio.unlock();
  settings.lamp = !settings.lamp;
  saveSettings();
  applySettingsToUI();
});

soundBtn.addEventListener('click', () => {
  audio.unlock();
  settings.soundEnabled = !settings.soundEnabled;
  saveSettings();
  applySettingsToUI();
});

// Rename Note
document.getElementById('renameNoteBtn').addEventListener('click', () => {
  const note = getActiveNote();
  const next = prompt('노트 제목을 입력하세요:', note.title);
  if (next && next.trim()) {
    note.title = next.trim();
    saveNotes();
    renderPaper(false);
  }
});

// Notes Dialog
function renderNotesList(filter = '') {
  const listEl = document.getElementById('notesList');
  const q = filter.trim().toLowerCase();
  const filtered = notes.filter(
    (n) => !q || n.title.toLowerCase().includes(q) || getPlainText(n).toLowerCase().includes(q)
  );

  listEl.replaceChildren();
  filtered.forEach((n) => {
    const li = document.createElement('li');
    li.className = `note-item ${n.id === activeNoteId ? 'active' : ''}`;

    const info = document.createElement('div');
    info.className = 'note-item-info';

    const title = document.createElement('div');
    title.className = 'note-item-title';
    title.textContent = n.title;

    const preview = document.createElement('div');
    preview.className = 'note-item-preview';
    preview.textContent = getPlainText(n).replace(/\n/g, ' ') || '(빈 노트)';

    info.append(title, preview);
    li.appendChild(info);

    if (notes.length > 1) {
      const del = document.createElement('button');
      del.type = 'button';
      del.className = 'note-delete-btn';
      del.textContent = '🗑';
      del.addEventListener('click', (e) => {
        e.stopPropagation();
        notes = notes.filter((item) => item.id !== n.id);
        if (activeNoteId === n.id) activeNoteId = notes[0].id;
        saveNotes();
        renderNotesList(document.getElementById('notesSearchInput').value);
        renderPaper(false);
      });
      li.appendChild(del);
    }

    li.addEventListener('click', () => {
      activeNoteId = n.id;
      audio.playCapClick();
      notesDialog.close();
      renderPaper(false);
    });

    listEl.appendChild(li);
  });
}

document.getElementById('openNotesBtn').addEventListener('click', () => {
  renderNotesList(document.getElementById('notesSearchInput').value);
  notesDialog.showModal();
});

document.getElementById('notesSearchInput').addEventListener('input', (e) => {
  renderNotesList(e.target.value);
});

document.getElementById('newNoteBtn').addEventListener('click', () => {
  const newNote = {
    id: 'plume_' + Date.now(),
    title: `노트 ${notes.length + 1}`,
    updatedAt: Date.now(),
    lines: [[]],
  };
  notes.unshift(newNote);
  activeNoteId = newNote.id;
  audio.playCapClick();
  saveNotes();
  notesDialog.close();
  renderPaper(false);
  focusWriting();
});

document.getElementById('exportTxtBtn').addEventListener('click', () => {
  const note = getActiveNote();
  const blob = new Blob([getPlainText(note)], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${note.title}.txt`;
  a.click();
  URL.revokeObjectURL(url);
});

document.getElementById('copyTextBtn').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(getPlainText(getActiveNote()));
    alert('노트 내용이 복사되었습니다.');
  } catch {
    alert('복사에 실패했습니다.');
  }
});

document.getElementById('printBtn').addEventListener('click', () => {
  notesDialog.close();
  window.print();
});

// Settings
document.getElementById('openSettingsBtn').addEventListener('click', () => {
  applySettingsToUI();
  settingsDialog.showModal();
});

document.querySelectorAll('.chip-row').forEach((row) => {
  row.addEventListener('click', (e) => {
    const btn = e.target.closest('.chip');
    if (!btn) return;
    settings[row.dataset.setting] = btn.dataset.val;
    saveSettings();
    applySettingsToUI();
  });
});

document.getElementById('volumeSlider').addEventListener('input', (e) => {
  settings.volume = Number(e.target.value);
  saveSettings();
  applySettingsToUI();
});

document.getElementById('installGuideBtn').addEventListener('click', () => {
  installDialog.showModal();
});

document.querySelectorAll('.dialog-close').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.getElementById(btn.dataset.close).close();
  });
});

document.querySelectorAll('.plume-dialog').forEach((dlg) => {
  dlg.addEventListener('click', (e) => {
    if (e.target === dlg) dlg.close();
  });
});

// iOS Virtual Keyboard Viewport Fit
if (window.visualViewport) {
  const syncViewport = () => {
    appShell.style.height = `${window.visualViewport.height}px`;
    requestAnimationFrame(positionFloatingNib);
  };
  window.visualViewport.addEventListener('resize', syncViewport);
  window.visualViewport.addEventListener('scroll', syncViewport);
}

// Service Worker
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}

applySettingsToUI();
renderPaper(false);

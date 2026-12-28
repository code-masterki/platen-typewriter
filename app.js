import { TypewriterAudio } from './audio.js';

const STORAGE_KEY = 'platen_notes_v1';
const SETTINGS_KEY = 'platen_settings_v1';

const audio = new TypewriterAudio();

const defaultSettings = {
  machine: 'black-enamel',
  paper: 'bond',
  font: 'pica',
  curved: true,
  tiredRibbon: false,
  lamp: false,
  soundEnabled: true,
  volume: 85,
  lineChars: 44,
  inkColor: 'black',
  mode: 'assist', // 'assist' | 'purist'
};

let settings = loadSettings();
let notes = loadNotes();
let activeNoteId = notes[0].id;
let isComposing = false;
let bellRungForLine = false;
let marginLocked = false;

// DOM References
const appShell = document.getElementById('appShell');
const paperSheet = document.getElementById('paperSheet');
const paperLinesEl = document.getElementById('paperLines');
const paperMarginLine = document.getElementById('paperMarginLine');
const hiddenInput = document.getElementById('hiddenInput');
const carriageAssembly = document.getElementById('carriageAssembly');
const leverBtn = document.getElementById('leverBtn');
const bellBadge = document.getElementById('bellBadge');
const marginLockToast = document.getElementById('marginLockToast');

const activeNoteTitleEl = document.getElementById('activeNoteTitle');
const noteStatsEl = document.getElementById('noteStats');

const lampBtn = document.getElementById('lampBtn');
const soundBtn = document.getElementById('soundBtn');
const soundIconOn = document.getElementById('soundIconOn');
const soundIconOff = document.getElementById('soundIconOff');

const carriageReturnBtn = document.getElementById('carriageReturnBtn');
const ribbonToggleBtn = document.getElementById('ribbonToggleBtn');
const ribbonSwatch = document.getElementById('ribbonSwatch');
const ribbonLabel = document.getElementById('ribbonLabel');
const modeToggleBtn = document.getElementById('modeToggleBtn');
const modeDot = document.getElementById('modeDot');
const modeLabel = document.getElementById('modeLabel');
const focusKeyboardBtn = document.getElementById('focusKeyboardBtn');

const notesDialog = document.getElementById('notesDialog');
const settingsDialog = document.getElementById('settingsDialog');
const installDialog = document.getElementById('installDialog');
const notesListEl = document.getElementById('notesList');
const notesSearchInput = document.getElementById('notesSearchInput');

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
    // Ignore storage quota errors
  }
}

function makeCharObj(ch, strike = false) {
  const baseOp = settings.tiredRibbon ? 0.56 + Math.random() * 0.24 : 0.86 + Math.random() * 0.14;
  return {
    ch,
    ink: settings.inkColor,
    dy: ((Math.random() - 0.5) * 0.9).toFixed(2),
    rot: ((Math.random() - 0.5) * 0.7).toFixed(2),
    op: baseOp.toFixed(2),
    strike,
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
    // Fallback to default note
  }
  return [
    {
      id: 'note_' + Date.now(),
      title: '첫 번째 원고',
      updatedAt: Date.now(),
      lines: textToLines(
        '종이 위를 두드리는 작은 활자들.\nEnter를 누르면 실제 타자기처럼 캐리지가 돌아갑니다.'
      ),
    },
  ];
}

function saveNotes() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
  } catch {
    // Ignore storage quota errors
  }
}

function getActiveNote() {
  return notes.find((n) => n.id === activeNoteId) || notes[0];
}

function getPlainText(note) {
  return note.lines.map((line) => line.map((c) => c.ch).join('')).join('\n');
}

function applySettingsToUI() {
  document.body.dataset.machine = settings.machine;
  document.body.dataset.paper = settings.paper;
  document.body.dataset.font = settings.font;
  document.body.dataset.curved = String(settings.curved);
  document.body.dataset.lamp = String(settings.lamp);

  lampBtn.classList.toggle('active', settings.lamp);

  audio.setEnabled(settings.soundEnabled);
  audio.setVolume(settings.volume / 100);
  soundIconOn.classList.toggle('hidden', !settings.soundEnabled);
  soundIconOff.classList.toggle('hidden', settings.soundEnabled);

  ribbonSwatch.classList.toggle('red', settings.inkColor === 'red');
  ribbonLabel.textContent = settings.inkColor === 'red' ? '빨강 리본' : '검정 리본';

  const isPurist = settings.mode === 'purist';
  modeDot.classList.toggle('purist', isPurist);
  modeLabel.textContent = isPurist ? '퓨리스트' : '편리 모드';

  // Settings dialog controls
  document.querySelectorAll('.chip-row').forEach((row) => {
    const key = row.dataset.setting;
    row.querySelectorAll('.chip').forEach((chip) => {
      chip.classList.toggle('selected', chip.dataset.val === settings[key]);
    });
  });
  document.getElementById('tiredRibbonToggle').checked = settings.tiredRibbon;
  document.getElementById('curvedPaperToggle').checked = settings.curved;
  document.getElementById('volumeSlider').value = settings.volume;
  document.getElementById('lineCharsSlider').value = settings.lineChars;
  document.getElementById('lineCharsVal').textContent = settings.lineChars;

  // Position margin guide roughly at lineChars width
  paperMarginLine.style.left = `calc(34px + ${settings.lineChars}ch)`;
}

function renderPaper() {
  const note = getActiveNote();
  activeNoteTitleEl.textContent = note.title;

  const fragment = document.createDocumentFragment();
  note.lines.forEach((line, lineIdx) => {
    const lineEl = document.createElement('div');
    lineEl.className = 'typed-line';

    for (const c of line) {
      const span = document.createElement('span');
      span.className = c.strike ? 'typed-char strike' : 'typed-char';
      span.dataset.ink = c.ink;
      span.style.setProperty('--dy', `${c.dy}px`);
      span.style.setProperty('--rot', `${c.rot}deg`);
      span.style.setProperty('--op', c.op);
      span.textContent = c.ch === ' ' ? '\u00A0' : c.ch;
      lineEl.appendChild(span);
    }

    if (lineIdx === note.lines.length - 1) {
      const caret = document.createElement('span');
      caret.className = 'active-caret';
      lineEl.appendChild(caret);
    }

    fragment.appendChild(lineEl);
  });

  paperLinesEl.replaceChildren(fragment);

  const lastLineLen = note.lines[note.lines.length - 1].length;
  const totalChars = note.lines.reduce((sum, l) => sum + l.length, 0);
  noteStatsEl.textContent = `${totalChars}자 · ${note.lines.length}행 (${lastLineLen}/${settings.lineChars})`;

  // Subtle horizontal carriage tracking
  const maxShift = Math.min(28, lastLineLen * 0.65);
  carriageAssembly.style.transform = `translateX(${-maxShift}px)`;

  // Keep active line scrolled into view
  paperSheet.scrollTop = paperSheet.scrollHeight;
}

function ringBellIfNeeded(col) {
  const bellCol = Math.max(4, settings.lineChars - 6);
  if (col >= bellCol && !bellRungForLine) {
    bellRungForLine = true;
    audio.playMarginBell();
    bellBadge.classList.add('ringing');
    setTimeout(() => bellBadge.classList.remove('ringing'), 700);
  }
}

function performCarriageReturn() {
  const note = getActiveNote();
  const currentLen = note.lines[note.lines.length - 1].length;
  const ratio = currentLen / Math.max(1, settings.lineChars);

  audio.playCarriageReturn(ratio);
  if (navigator.vibrate) navigator.vibrate([12, 35, 18]);

  // Animate lever pull & carriage zip back
  leverBtn.classList.add('pulled');
  carriageAssembly.classList.add('returning');
  carriageAssembly.style.transform = 'translateX(0px)';

  setTimeout(() => {
    leverBtn.classList.remove('pulled');
    carriageAssembly.classList.remove('returning');
  }, 340);

  note.lines.push([]);
  note.updatedAt = Date.now();
  bellRungForLine = false;
  marginLocked = false;
  marginLockToast.classList.add('hidden');
  hiddenInput.value = '';

  saveNotes();
  renderPaper();
}

function appendCharacter(ch) {
  const note = getActiveNote();
  let currentLine = note.lines[note.lines.length - 1];

  if (currentLine.length >= settings.lineChars) {
    if (settings.mode === 'purist') {
      marginLocked = true;
      marginLockToast.classList.remove('hidden');
      audio.playMarginLock();
      return;
    } else {
      // Assist mode auto-wraps with carriage return
      performCarriageReturn();
      currentLine = note.lines[note.lines.length - 1];
    }
  }

  currentLine.push(makeCharObj(ch));
  note.updatedAt = Date.now();

  if (ch === ' ') {
    audio.playSpace();
  } else {
    audio.playKeystroke(ch);
  }
  if (navigator.vibrate) navigator.vibrate(6);

  ringBellIfNeeded(currentLine.length);
  saveNotes();
  renderPaper();
}

function handleBackspace() {
  const note = getActiveNote();
  const currentLine = note.lines[note.lines.length - 1];

  if (currentLine.length === 0) {
    if (note.lines.length > 1 && settings.mode === 'assist') {
      note.lines.pop();
      audio.playBackspace();
      saveNotes();
      renderPaper();
    }
    return;
  }

  if (settings.mode === 'purist') {
    // Classic typewriter strike-over
    const lastUnstruck = [...currentLine].reverse().find((c) => !c.strike && c.ch !== ' ');
    if (lastUnstruck) {
      lastUnstruck.strike = true;
      audio.playKeystroke('x');
      saveNotes();
      renderPaper();
    }
    return;
  }

  currentLine.pop();
  marginLocked = false;
  marginLockToast.classList.add('hidden');
  if (currentLine.length < settings.lineChars - 6) {
    bellRungForLine = false;
  }
  audio.playBackspace();
  saveNotes();
  renderPaper();
}

function focusTypingInput() {
  audio.unlock();
  hiddenInput.focus({ preventScroll: true });
}

// Keyboard & iOS IME Input Bridge
paperSheet.addEventListener('click', focusTypingInput);
focusKeyboardBtn.addEventListener('click', focusTypingInput);

hiddenInput.addEventListener('compositionstart', () => {
  isComposing = true;
});

hiddenInput.addEventListener('compositionend', (e) => {
  isComposing = false;
  const text = e.data || hiddenInput.value;
  hiddenInput.value = '';
  if (text) {
    for (const ch of text) {
      if (ch === '\n') performCarriageReturn();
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
    performCarriageReturn();
    return;
  }

  if (e.key === 'Backspace') {
    if (!isComposing && hiddenInput.value === '') {
      e.preventDefault();
      handleBackspace();
    }
    return;
  }

  // Korean IME jamo keystroke sound feedback while composing
  if (e.isComposing || e.keyCode === 229) {
    audio.playKeystroke(e.code || 'k');
  }
});

hiddenInput.addEventListener('input', () => {
  if (isComposing) return;
  const val = hiddenInput.value;
  if (!val) return;
  hiddenInput.value = '';
  for (const ch of val) {
    if (ch === '\n') performCarriageReturn();
    else appendCharacter(ch);
  }
});

// Tactile Controls
leverBtn.addEventListener('click', () => {
  audio.unlock();
  performCarriageReturn();
  focusTypingInput();
});

carriageReturnBtn.addEventListener('click', () => {
  audio.unlock();
  performCarriageReturn();
  focusTypingInput();
});

ribbonToggleBtn.addEventListener('click', () => {
  audio.unlock();
  audio.playBackspace();
  settings.inkColor = settings.inkColor === 'black' ? 'red' : 'black';
  saveSettings();
  applySettingsToUI();
  focusTypingInput();
});

modeToggleBtn.addEventListener('click', () => {
  audio.unlock();
  audio.playBackspace();
  settings.mode = settings.mode === 'assist' ? 'purist' : 'assist';
  if (settings.mode === 'assist') {
    marginLocked = false;
    marginLockToast.classList.add('hidden');
  }
  saveSettings();
  applySettingsToUI();
  focusTypingInput();
});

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

// Rename active note
document.getElementById('renameNoteBtn').addEventListener('click', () => {
  const note = getActiveNote();
  const next = prompt('원고 제목을 입력하세요:', note.title);
  if (next && next.trim()) {
    note.title = next.trim();
    saveNotes();
    renderPaper();
  }
});

// Notes Dialog
function renderNotesList(filter = '') {
  const q = filter.trim().toLowerCase();
  const filtered = notes.filter((n) => {
    if (!q) return true;
    return n.title.toLowerCase().includes(q) || getPlainText(n).toLowerCase().includes(q);
  });

  notesListEl.replaceChildren();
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
    preview.textContent = getPlainText(n).replace(/\n/g, ' ') || '(빈 용지)';

    info.append(title, preview);
    li.appendChild(info);

    if (notes.length > 1) {
      const del = document.createElement('button');
      del.type = 'button';
      del.className = 'note-delete-btn';
      del.textContent = '🗑';
      del.title = '삭제';
      del.addEventListener('click', (e) => {
        e.stopPropagation();
        notes = notes.filter((item) => item.id !== n.id);
        if (activeNoteId === n.id) activeNoteId = notes[0].id;
        saveNotes();
        renderNotesList(notesSearchInput.value);
        renderPaper();
      });
      li.appendChild(del);
    }

    li.addEventListener('click', () => {
      activeNoteId = n.id;
      audio.playPaperInsert();
      notesDialog.close();
      renderPaper();
    });

    notesListEl.appendChild(li);
  });
}

document.getElementById('openNotesBtn').addEventListener('click', () => {
  renderNotesList(notesSearchInput.value);
  notesDialog.showModal();
});

notesSearchInput.addEventListener('input', () => {
  renderNotesList(notesSearchInput.value);
});

document.getElementById('newNoteBtn').addEventListener('click', () => {
  const newNote = {
    id: 'note_' + Date.now(),
    title: `원고 ${notes.length + 1}`,
    updatedAt: Date.now(),
    lines: [[]],
  };
  notes.unshift(newNote);
  activeNoteId = newNote.id;
  bellRungForLine = false;
  marginLocked = false;
  audio.playPaperInsert();
  saveNotes();
  notesDialog.close();
  renderPaper();
  focusTypingInput();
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
  const note = getActiveNote();
  try {
    await navigator.clipboard.writeText(getPlainText(note));
    alert('원고 내용이 복사되었습니다.');
  } catch {
    alert('복사에 실패했습니다.');
  }
});

document.getElementById('printBtn').addEventListener('click', () => {
  notesDialog.close();
  window.print();
});

// Settings Dialog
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

document.getElementById('tiredRibbonToggle').addEventListener('change', (e) => {
  settings.tiredRibbon = e.target.checked;
  saveSettings();
});

document.getElementById('curvedPaperToggle').addEventListener('change', (e) => {
  settings.curved = e.target.checked;
  saveSettings();
  applySettingsToUI();
});

document.getElementById('volumeSlider').addEventListener('input', (e) => {
  settings.volume = Number(e.target.value);
  saveSettings();
  applySettingsToUI();
});

document.getElementById('lineCharsSlider').addEventListener('input', (e) => {
  settings.lineChars = Number(e.target.value);
  saveSettings();
  applySettingsToUI();
  renderPaper();
});

// Install Guide Dialog
document.getElementById('installGuideBtn').addEventListener('click', () => {
  installDialog.showModal();
});

// Close buttons & backdrop click for all dialogs
document.querySelectorAll('.dialog-close').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.getElementById(btn.dataset.close).close();
  });
});

document.querySelectorAll('.platen-dialog').forEach((dlg) => {
  dlg.addEventListener('click', (e) => {
    if (e.target === dlg) dlg.close();
  });
});

// Keep app shell fitted above iOS Safari virtual keyboard
if (window.visualViewport) {
  const syncViewport = () => {
    appShell.style.height = `${window.visualViewport.height}px`;
  };
  window.visualViewport.addEventListener('resize', syncViewport);
  window.visualViewport.addEventListener('scroll', syncViewport);
}

// Register Service Worker for iOS Offline PWA
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}

// Initial Render
applySettingsToUI();
renderPaper();

/* ==============================================
   TypeSnelheid — Script
   ============================================== */
'use strict';

// ── Tekst bibliotheek ─────────────────────────────────

const RANDOM_TEXTS = [
  "De Nederlandse taal is een West-Germaanse taal en de officiële taal van Nederland en België. Met zo'n 24 miljoen moedertaalsprekers behoort het tot de meest gesproken talen in Europa.",
  "Amsterdam staat bekend om zijn historische grachtengordel, wereldberoemde musea en levendige cultuur. De stad trekt jaarlijks miljoenen bezoekers uit de hele wereld aan.",
  "Windmolens zijn een van de meest herkenbare symbolen van Nederland. Ze werden eeuwenlang gebruikt om water te pompen en graan te malen. Moderne windturbines wekken nu duurzame energie op.",
  "Het Nederlandse fietsnetwerk is het uitgebreidste ter wereld. Er zijn meer fietsen dan inwoners, en de meeste Nederlanders fietsen dagelijks naar school of werk.",
  "Tulpen zijn wereldwijd geassocieerd met Nederland, hoewel ze oorspronkelijk uit Centraal-Azië komen. De bloembollensector is een belangrijke tak van de Nederlandse economie.",
  "De Deltawerken zijn een reeks waterbouwkundige constructies die Nederland beschermen tegen overstromingen. Ze worden beschouwd als een van de zeven moderne wereldwonderen van de techniek.",
  "Rembrandt van Rijn wordt beschouwd als een van de grootste schilders aller tijden. Hij bereikte eeuwige faam door zijn meesterlijke gebruik van licht en schaduw in zijn werken.",
  "Het Rijksmuseum in Amsterdam huisvest een indrukwekkende collectie Nederlandse kunst en geschiedenis. Het iconische gebouw werd geopend in 1885 en is ontworpen door Pierre Cuypers.",
];

const STORIES = [
  "Er was eens een kleine muis die in een grote bibliotheek woonde. Elke nacht, wanneer de bibliotheek gesloten was, klom hij langs de planken en las hij de mooiste verhalen. Op een avond vond hij een boek over verre landen vol avonturen. Vanaf dat moment droomde de muis van reizen naar plaatsen voorbij de horizon.",
  "De oude vuurtoren stond al meer dan honderd jaar aan de ruige kust. Door storm en stilte had hij schepen veilig naar de haven geleid. De nieuwe bewaker was een jonge vrouw die het verhaal van elke steen kende. Ze leerde al snel dat de zee nooit twee keer hetzelfde gezicht laat zien.",
  "In een klein dorp aan de voet van de berg leefde een horlogemaker die perfecte tijd bouwde. Zijn werkplaats rook naar olie en metaal. Elke klant verliet hem met niet alleen een gerepareerd uurwerk, maar ook een goed gesprek over het verloop van de tijd.",
  "De twee broers hadden altijd ruzie over dezelfde stoel bij het raam. Totdat op een dag de winter zo hard aankwam dat ze allebei keken naar de vallende sneeuw en beseften dat de stoel eigenlijk groot genoeg was voor hen beiden.",
  "Op de markt verkocht een vrouw kruiden die ze zelf verbouwde. Ze beweerde dat elk kruid een verhaal had en dat goed koken betekende: goed luisteren. Haar kraam was altijd vol mensen die kwamen voor de specerijen maar bleven voor de verhalen.",
];

const HARD_WORDS = [
  "aansprakelijkheidsverzekering werkloosheidsuitkering verantwoordelijkheden beroepsonderwijs informatietechnologie grondwetswijziging volksgezondheid spoorwegmaatschappij werkgelegenheidsbeleid telecommunicatie klimaatverandering investeringsstrategie maatschappijleer gezondheidszorgstelsel rechtsbijstandsverzekering",
  "ontspanningsactiviteiten persoonsgegevensverwerking bedrijfskostenvergoeding ministerieverantwoordelijkheid openbaar vervoersnetwerk universitaire opleiding beschikbaarheidsstelling gezondheidsbevordering grensoverschrijdend arbeidsomstandigheden",
  "belastingontwijking milieubeleidsontwikkeling rechtspositieregeling pensioenopbouwperiode onderwijsfinanciering verkeersinfrastructuur luchtvaartmaatschappijen overheidsaanbesteding arbeidsmarktparticipatie bevolkingsprognose",
];

const AI_PROMPTS = [
  "Schrijf precies 3 zinnen over een interessant wetenschappelijk feit. Geef alleen de tekst terug, geen inleiding.",
  "Schrijf een kort verzonnen nieuwsbericht van 3 zinnen over een technologische doorbraak. Alleen de tekst.",
  "Schrijf 3 zinnen in de stijl van een historisch reisverslag door een Nederlandse stad. Alleen de tekst.",
  "Beschrijf in 3 zinnen een bijzonder biologisch fenomeen in de natuur. Alleen de tekst.",
];

// ── State ──────────────────────────────────────────────

const state = {
  source: 'random',
  text: '',
  typed: '',
  started: false,
  finished: false,
  startTime: null,
  timerInterval: null,
  errorPositions: new Set(),
  totalErrors: 0,
  wpm: 0,
  newsItems: [],
  newsIndex: 0,
  speaking: false,
  lastText: '',
};

// ── DOM helpers ────────────────────────────────────────

const $ = id => document.getElementById(id);

const els = {
  wpm:          $('wpm'),
  accuracy:     $('accuracy'),
  errors:       $('errors'),
  timer:        $('timer'),
  textDisplay:  $('textDisplay'),
  typeInput:    $('typeInput'),
  progressFill: $('progressFill'),
  progressPct:  $('progressPct'),
  typingCard:   $('typingCard'),
  newsBadge:    $('newsBadge'),
  newsTitle:    $('newsTitle'),
  overlay:      $('overlay'),
  loadingScreen:$('loadingScreen'),
  toast:        $('toast'),
  sourceTabs:   $('sourceTabs'),
  btnNew:       $('btnNew'),
  btnNewsArticle:$('btnNewsArticle'),
  btnSpeak:     $('btnSpeak'),
  btnReset:     $('btnReset'),
  btnNext:      $('btnNext'),
  btnRetry:     $('btnRetry'),
  themeToggle:  $('themeToggle'),
  resultEmoji:  $('resultEmoji'),
  resultGrade:  $('resultGrade'),
  ovWpm:        $('ovWpm'),
  ovAcc:        $('ovAcc'),
  ovErr:        $('ovErr'),
  ovTime:       $('ovTime'),
};

// ── Init ───────────────────────────────────────────────

async function init() {
  bindEvents();
  loadTheme();
  await loadText();
}

// ── Events ─────────────────────────────────────────────

function bindEvents() {
  // Theme toggle
  els.themeToggle.addEventListener('click', toggleTheme);

  // Source tabs
  els.sourceTabs.addEventListener('click', e => {
    const tab = e.target.closest('.tab');
    if (!tab) return;
    els.sourceTabs.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    state.source = tab.dataset.source;
    els.btnNewsArticle.style.display = state.source === 'news' ? 'inline-flex' : 'none';
    loadText();
  });

  // Typing
  els.typeInput.addEventListener('input', onInput);
  els.typeInput.addEventListener('keydown', e => {
    if (e.key === 'Escape') resetExercise();
    if (e.key === 'Tab') { e.preventDefault(); loadText(); }
  });

  // Buttons
  els.btnNew.addEventListener('click', loadText);
  els.btnNewsArticle.addEventListener('click', nextNewsArticle);
  els.btnSpeak.addEventListener('click', speakText);
  els.btnReset.addEventListener('click', resetExercise);
  els.btnNext.addEventListener('click', () => { els.overlay.style.display = 'none'; loadText(); });
  els.btnRetry.addEventListener('click', () => { els.overlay.style.display = 'none'; retryExercise(); });
}

// ── Theme ──────────────────────────────────────────────

function loadTheme() {
  const saved = localStorage.getItem('theme') || 'light';
  document.documentElement.setAttribute('data-theme', saved);
}

function toggleTheme() {
  const current = document.documentElement.getAttribute('data-theme');
  const next = current === 'light' ? 'dark' : 'light';
  document.documentElement.setAttribute('data-theme', next);
  localStorage.setItem('theme', next);
}

// ── Load text ──────────────────────────────────────────

async function loadText() {
  resetExercise(false);
  els.overlay.style.display = 'none';
  els.newsBadge.style.display = 'none';

  switch (state.source) {
    case 'random': setExerciseText(pickRandom(RANDOM_TEXTS)); break;
    case 'story':  setExerciseText(pickRandom(STORIES)); break;
    case 'hard':   setExerciseText(pickRandom(HARD_WORDS)); break;
    case 'news':   await loadNews(); break;
    case 'ai':     await loadAiText(); break;
  }
}

function setExerciseText(text) {
  state.text = text.trim();
  state.lastText = state.text;
  renderText();
  els.typeInput.value = '';
  els.typeInput.focus();
}

// ── News ───────────────────────────────────────────────

async function loadNews() {
  if (state.newsItems.length > 0) { showNewsItem(); return; }
  showLoading(true);
  try {
    const feed  = 'https://feeds.nos.nl/nosnieuwsalgemeen';
    const proxy = `https://api.allorigins.win/get?url=${encodeURIComponent(feed)}`;
    const res   = await fetchTimeout(proxy, 9000);
    const data  = await res.json();
    const xml   = new DOMParser().parseFromString(data.contents, 'text/xml');

    state.newsItems = [];
    xml.querySelectorAll('item').forEach(item => {
      const title = stripHtml(item.querySelector('title')?.textContent || '').trim();
      const desc  = stripHtml(item.querySelector('description')?.textContent || '').replace(/\s+/g, ' ').trim();
      if (desc.length > 80) state.newsItems.push({ title, text: desc });
    });

    if (!state.newsItems.length) throw new Error('leeg');
    state.newsIndex = 0;
    showNewsItem();
  } catch {
    toast('Nieuws niet beschikbaar, willekeurige tekst geladen');
    setExerciseText(pickRandom(RANDOM_TEXTS));
  } finally {
    showLoading(false);
  }
}

function showNewsItem() {
  const item = state.newsItems[state.newsIndex % state.newsItems.length];
  els.newsTitle.textContent = item.title;
  els.newsBadge.style.display = 'flex';
  const combined = item.title + '. ' + item.text;
  setExerciseText(combined.substring(0, 420));
}

function nextNewsArticle() {
  if (!state.newsItems.length) { loadNews(); return; }
  state.newsIndex = (state.newsIndex + 1) % state.newsItems.length;
  resetExercise(false);
  showNewsItem();
}

// ── AI tekst ───────────────────────────────────────────

async function loadAiText() {
  showLoading(true);
  try {
    const prompt = pickRandom(AI_PROMPTS);
    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 1000,
        messages: [{ role: 'user', content: prompt }],
      }),
    });
    const data = await res.json();
    const text = data.content?.find(b => b.type === 'text')?.text;
    if (!text) throw new Error('leeg');
    setExerciseText(text.trim().substring(0, 500));
  } catch {
    toast('AI tekst niet beschikbaar, willekeurige tekst geladen');
    setExerciseText(pickRandom(RANDOM_TEXTS));
  } finally {
    showLoading(false);
  }
}

// ── Render tekst ───────────────────────────────────────

function renderText() {
  const typed  = state.typed;
  const target = state.text;
  let html = '';

  for (let i = 0; i < target.length; i++) {
    const ch = target[i];
    const display = ch === ' ' ? '&nbsp;' : ch === '\n' ? '<br>' : escHtml(ch);

    if (i < typed.length) {
      const cls = typed[i] === ch ? 'correct' : 'incorrect';
      html += `<span class="char ${cls}">${display}</span>`;
    } else if (i === typed.length) {
      html += `<span class="char current">${display}</span>`;
    } else {
      html += `<span class="char">${display}</span>`;
    }
  }

  els.textDisplay.innerHTML = html;

  // Scroll cursor into view smoothly
  const cur = els.textDisplay.querySelector('.char.current');
  if (cur) cur.scrollIntoView({ block: 'nearest', behavior: 'smooth' });

  // Card state
  const hasErrors = state.errorPositions.size > 0;
  els.typingCard.classList.toggle('is-typing', state.started && !state.finished);
}

// ── Input ──────────────────────────────────────────────

function onInput() {
  if (state.finished) return;

  const value = els.typeInput.value;
  state.typed = value;

  if (!state.started && value.length > 0) {
    state.started = true;
    state.startTime = Date.now();
    startTimer();
  }

  // Track new errors
  const pos = value.length - 1;
  if (pos >= 0 && pos < state.text.length) {
    if (value[pos] !== state.text[pos] && !state.errorPositions.has(pos)) {
      state.errorPositions.add(pos);
      state.totalErrors++;
    }
  }

  updateStats();
  renderText();
  updateProgress();

  if (value === state.text) finish();
}

// ── Stats ──────────────────────────────────────────────

function updateStats() {
  if (!state.started || !state.startTime) return;
  const mins  = (Date.now() - state.startTime) / 60000;
  const words = state.typed.trim().split(/\s+/).filter(Boolean).length;
  state.wpm = mins > 0 ? Math.round(words / mins) : 0;
  els.wpm.textContent = state.wpm;

  const typed  = state.typed.length;
  const errors = state.totalErrors;
  const acc = typed > 0 ? Math.max(0, Math.round(((typed - errors) / typed) * 100)) : null;
  els.accuracy.textContent = acc !== null ? acc + '%' : '—';
  els.errors.textContent = errors;
}

function updateProgress() {
  const pct = state.text.length > 0
    ? Math.min(100, Math.round((state.typed.length / state.text.length) * 100))
    : 0;
  els.progressFill.style.width = pct + '%';
  els.progressPct.textContent  = pct + '%';
}

// ── Timer ──────────────────────────────────────────────

function startTimer() {
  clearInterval(state.timerInterval);
  state.timerInterval = setInterval(() => {
    if (!state.startTime) return;
    const sec = Math.floor((Date.now() - state.startTime) / 1000);
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    els.timer.textContent = m > 0 ? `${m}:${String(s).padStart(2,'0')}` : `${sec}s`;
    updateStats();
  }, 500);
}

function stopTimer() {
  clearInterval(state.timerInterval);
  state.timerInterval = null;
}

function elapsedStr() {
  if (!state.startTime) return '0s';
  const sec = Math.floor((Date.now() - state.startTime) / 1000);
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return m > 0 ? `${m}:${String(s).padStart(2,'0')}` : `${sec}s`;
}

// ── Finish ─────────────────────────────────────────────

function finish() {
  state.finished = true;
  stopTimer();
  renderText();

  const typed  = state.typed.length;
  const errors = state.totalErrors;
  const acc    = typed > 0 ? Math.max(0, Math.round(((typed - errors) / typed) * 100)) : 100;
  const time   = elapsedStr();
  const wpm    = state.wpm;

  els.ovWpm.textContent  = wpm;
  els.ovAcc.textContent  = acc + '%';
  els.ovErr.textContent  = errors;
  els.ovTime.textContent = time;

  const { emoji, grade } = getGrade(wpm, acc);
  els.resultEmoji.textContent = emoji;
  els.resultGrade.textContent = grade;

  els.overlay.style.display = 'flex';
}

function getGrade(wpm, acc) {
  if (acc < 70) return { emoji: '😅', grade: 'Focus op nauwkeurigheid eerst. Snelheid volgt vanzelf!' };
  if (wpm < 20) return { emoji: '🌱', grade: 'Goed begin! Elke oefening maakt je sneller.' };
  if (wpm < 40) return { emoji: '📝', grade: 'Je groeit! Boven het niveau van een beginner.' };
  if (wpm < 60) return { emoji: '🚀', grade: 'Goede snelheid! Je zit boven het gemiddelde.' };
  if (wpm < 80) return { emoji: '⚡', grade: 'Indrukwekkend! Je bent een ervaren typer.' };
  return { emoji: '🏆', grade: 'Uitstekend! Je behoort tot de snelste typisten.' };
}

// ── Reset / Retry ──────────────────────────────────────

function resetExercise(refocus = true) {
  stopTimer();
  Object.assign(state, {
    typed: '', started: false, finished: false,
    startTime: null, errorPositions: new Set(),
    totalErrors: 0, wpm: 0,
  });
  els.typeInput.value = '';
  els.wpm.textContent      = '0';
  els.accuracy.textContent = '—';
  els.errors.textContent   = '0';
  els.timer.textContent    = '0:00';
  els.progressFill.style.width = '0%';
  els.progressPct.textContent  = '0%';
  els.typingCard.classList.remove('is-typing');
  renderText();
  if (refocus) els.typeInput.focus();
}

function retryExercise() {
  resetExercise(false);
  state.text = state.lastText;
  renderText();
  els.typeInput.focus();
}

// ── Spraak ─────────────────────────────────────────────

function speakText() {
  if (!window.speechSynthesis) { toast('Spraak niet beschikbaar in deze browser'); return; }

  if (state.speaking) {
    speechSynthesis.cancel();
    state.speaking = false;
    els.btnSpeak.classList.remove('speaking');
    els.btnSpeak.textContent = '🔊 Lees voor';
    return;
  }

  const utt = new SpeechSynthesisUtterance(state.text);
  utt.lang = 'nl-NL';
  utt.rate = 0.88;

  const nlVoice = speechSynthesis.getVoices().find(v => v.lang.startsWith('nl'));
  if (nlVoice) utt.voice = nlVoice;

  utt.onstart = () => {
    state.speaking = true;
    els.btnSpeak.classList.add('speaking');
    els.btnSpeak.textContent = '⏹ Stoppen';
  };

  utt.onend = utt.onerror = () => {
    state.speaking = false;
    els.btnSpeak.classList.remove('speaking');
    els.btnSpeak.textContent = '🔊 Lees voor';
  };

  speechSynthesis.speak(utt);
}

if (window.speechSynthesis) {
  speechSynthesis.addEventListener('voiceschanged', () => {});
}

// ── Utils ──────────────────────────────────────────────

function pickRandom(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

function escHtml(s) {
  return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}

function stripHtml(html) {
  const d = document.createElement('div');
  d.innerHTML = html;
  return d.textContent || d.innerText || '';
}

function showLoading(on) {
  els.loadingScreen.style.display = on ? 'flex' : 'none';
}

async function fetchTimeout(url, ms) {
  const ctrl = new AbortController();
  const id = setTimeout(() => ctrl.abort(), ms);
  try {
    const r = await fetch(url, { signal: ctrl.signal });
    clearTimeout(id);
    return r;
  } catch(e) { clearTimeout(id); throw e; }
}

let toastTimer;
function toast(msg) {
  els.toast.textContent = msg;
  els.toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => els.toast.classList.remove('show'), 3500);
}

// ── Start ──────────────────────────────────────────────
init();

/*
 * Kosovo Explorer Quiz – main game logic
 */
(() => {
  'use strict';

  /* ================= Settings ================= */

  const BANK = Array.isArray(window.QUESTION_BANK) ? window.QUESTION_BANK : [];
  const QUESTIONS_PER_GAME = Math.min(20, BANK.length);
  const SECONDS_PER_QUESTION = 20;
  const LETTERS = ['A', 'B', 'C', 'D'];
  const RING_LENGTH = 2 * Math.PI * 28; // timer circle radius = 28
  const KEYS = { player: 'kgq.player', seen: 'kgq.seen.v1' };
  const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const CORRECT_TITLES = ['Saktë!', 'Bravo!', 'Shkëlqyeshëm!', 'E gjete!', 'Fantastike!', 'Super!', 'Të lumtë!'];
  const CORRECT_ICONS = ['🎉', '🌟', '🥳', '🏅', '👏', '🤩'];
  const CORRECT_LINES = [
    'Vazhdo kështu! 🏆',
    'Truri yt po shkëlqen! 🧠',
    'Ti e njeh mirë Kosovën! 🗺️',
    'Një yll i gjeografisë! ⭐',
    'Shumë mirë, vazhdo! 🧭'
  ];
  const WRONG_TITLES = ['Ups!', 'Jo tamam!', 'Provë e mirë!', 'Shumë afër!'];
  const WRONG_ICONS = ['🙈', '🤔', '😮', '🙃'];

  const TIERS = [
    { min: 1, emoji: '👑', title: 'Rezultat perfekt', msg: 'Iu përgjigje saktë të gjitha pyetjeve. Ti je kampion i vërtetë i gjeografisë së Kosovës!' },
    { min: 0.9, emoji: '🏆', title: 'Mahnitëse', msg: 'E njeh Kosovën shumë mirë. Punë fantastike!' },
    { min: 0.7, emoji: '🥇', title: 'Punë e shkëlqyer', msg: 'Ti je yll i vërtetë i gjeografisë. Vazhdo kështu!' },
    { min: 0.5, emoji: '🎖️', title: 'Punë e mirë', msg: 'Di shumë për Kosovën. Luaj përsëri për të mësuar edhe më shumë!' },
    { min: 0.25, emoji: '🌱', title: 'Provë e mirë', msg: 'Çdo fillim është i vështirë. Lexo faktet interesante dhe provo përsëri!' },
    { min: 0, emoji: '💪', title: 'Mos u dorëzo', msg: 'Luaj përsëri – çdo lojë të mëson diçka të re për Kosovën!' }
  ];

  /* ================= Elements ================= */

  const $ = (id) => document.getElementById(id);
  const screens = {
    home: $('screen-home'),
    quiz: $('screen-quiz'),
    results: $('screen-results'),
    leaderboard: $('screen-leaderboard')
  };
  const els = {
    startForm: $('startForm'), nameInput: $('playerName'), nameError: $('nameError'), welcome: $('welcome'),
    modeBadge: $('modeBadge'), homeLeaderboardBtn: $('homeLeaderboardBtn'),
    ruleCount: $('ruleCount'), ruleSeconds: $('ruleSeconds'),
    quitBtn: $('quitBtn'), scoreChip: $('scoreChip'), scoreValue: $('scoreValue'),
    streakChip: $('streakChip'), streakValue: $('streakValue'),
    timer: $('timer'), timerRing: $('timerRing'), timerText: $('timerText'),
    progress: $('progress'), progressFill: $('progressFill'), progressLabel: $('progressLabel'),
    questionCard: $('questionCard'), qEmoji: $('qEmoji'), qText: $('qText'), answers: $('answers'),
    feedback: $('feedback'), fbIcon: $('fbIcon'), fbTitle: $('fbTitle'), fbText: $('fbText'), fbFact: $('fbFact'),
    nextBtn: $('nextBtn'),
    resultTrophy: $('resultTrophy'), resultTitle: $('resultTitle'), resultMsg: $('resultMsg'), stars: $('stars'),
    scoreCount: $('scoreCount'), scoreTotal: $('scoreTotal'), resultPercent: $('resultPercent'),
    statCorrect: $('statCorrect'), statWrong: $('statWrong'), statTime: $('statTime'), statStreak: $('statStreak'),
    rankBanner: $('rankBanner'), reviewList: $('reviewList'),
    playAgainBtn: $('playAgainBtn'), resultLeaderboardBtn: $('resultLeaderboardBtn'), resultHomeBtn: $('resultHomeBtn'),
    lbTitle: $('lbTitle'), lbBody: $('lbBody'), lbBackBtn: $('lbBackBtn'), lbPlayBtn: $('lbPlayBtn'),
    soundToggle: $('soundToggle'), countdown: $('countdown'), countdownNum: $('countdownNum'),
    modal: $('modal'), modalIcon: $('modalIcon'), modalTitle: $('modalTitle'), modalText: $('modalText'),
    modalYes: $('modalYes'), modalNo: $('modalNo')
  };

  /* ================= State ================= */

  const state = {
    gameId: 0,          // changes every new game / quit, so old timers can't interfere
    phase: 'idle',      // idle | countdown | question | feedback | done
    screen: 'home',
    player: '',
    questions: [],
    index: 0,
    correct: 0,
    streak: 0,
    bestStreak: 0,
    answers: [],
    totalTime: 0,
    qStart: 0,
    timerId: null,
    pausedAt: null,
    lastSecond: SECONDS_PER_QUESTION,
    lbReturn: 'home',
    lbRequest: 0
  };

  /* ================= Small helpers ================= */

  function make(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  function shuffle(list) {
    const a = list.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  const pick = (list) => list[Math.floor(Math.random() * list.length)];
  const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  function restartAnimation(node, className) {
    node.classList.remove(className);
    void node.offsetWidth; // force reflow so the animation plays again
    node.classList.add(className);
  }

  function formatTime(seconds) {
    const s = Math.round(seconds);
    const m = Math.floor(s / 60);
    return m ? `${m} min ${s % 60} sek` : `${s} sek`;
  }

  function normalizeName(value) {
    return String(value || '').replace(/\s+/g, ' ').trim();
  }

  function validateName(name) {
    if (name.length < 2) return 'Shkruaj një emër me të paktën 2 shkronja. 🙂';
    if (name.length > 20) return 'Emri është pak i gjatë – përdor deri në 20 shkronja.';
    if (!/^[\p{L}\p{N} ._'-]+$/u.test(name)) return 'Përdor vetëm shkronja, numra dhe hapësira.';
    if (!/\p{L}/u.test(name)) return 'Emri duhet të ketë të paktën një shkronjë.';
    return null;
  }

  const sameName = (a, b) => String(a).toLowerCase() === String(b).toLowerCase();

  /* ================= Screens ================= */

  function showScreen(name) {
    Object.entries(screens).forEach(([key, node]) => { node.hidden = key !== name; });
    restartAnimation(screens[name], 'enter');
    state.screen = name;
    window.scrollTo(0, 0);
  }

  function splitTitleLetters() {
    let i = 0;
    document.querySelectorAll('[data-letters]').forEach((line) => {
      const text = line.textContent.trim();
      line.textContent = '';
      for (const ch of text) {
        const span = make('span', 'ch', ch === ' ' ? ' ' : ch);
        span.style.setProperty('--i', i++);
        line.appendChild(span);
      }
    });
  }

  /* ================= Home ================= */

  let lookupTimer = null;
  let lookupSeq = 0;

  function showNameError(message) {
    els.nameError.textContent = message;
    els.nameError.hidden = false;
    els.nameInput.setAttribute('aria-invalid', 'true');
    restartAnimation(els.nameInput, 'invalid');
    els.nameInput.focus();
  }

  function hideNameError() {
    els.nameError.hidden = true;
    els.nameInput.classList.remove('invalid');
    els.nameInput.removeAttribute('aria-invalid');
  }

  function scheduleLookup() {
    clearTimeout(lookupTimer);
    lookupTimer = setTimeout(lookupPlayer, 350);
  }

  async function lookupPlayer() {
    const name = normalizeName(els.nameInput.value);
    const seq = ++lookupSeq;
    if (validateName(name)) { els.welcome.textContent = ''; return; }
    try {
      const info = await QuizStore.getPlayer(name);
      if (seq !== lookupSeq) return;
      if (info && info.found) {
        const best = info.best;
        els.welcome.textContent = `👋 Mirë se u ktheve, ${info.name}! Rezultati më i mirë: ${best.correct}/${best.total} ⭐ · Lojëra: ${info.games}`;
      } else {
        els.welcome.textContent = `✨ Mirë se erdhe, ${name}! Gati për aventurën e parë?`;
      }
    } catch (e) {
      if (seq === lookupSeq) els.welcome.textContent = '';
    }
  }

  async function renderModeBadge() {
    const mode = await QuizStore.getMode();
    if (mode === 'server') {
      els.modeBadge.textContent = '💾 Rezultatet ruhen në data/results.json';
      els.modeBadge.classList.remove('offline');
      els.modeBadge.removeAttribute('title');
    } else {
      els.modeBadge.textContent = '📱 Pa server: rezultatet ruhen vetëm në këtë shfletues';
      els.modeBadge.classList.add('offline');
      els.modeBadge.title = 'Nise kuizin me start.bat (ose "py server.py") që rezultatet të ruhen në data/results.json';
    }
  }

  function goHome() {
    state.gameId++;
    state.phase = 'idle';
    stopTimer();
    showScreen('home');
    lookupPlayer();
  }

  /* ================= Question selection ================= */

  // Picks the questions seen the fewest times on this device, so every game
  // feels new and all questions get their turn.
  function pickQuestions() {
    const stored = SafeStorage.getJSON(KEYS.seen, {});
    const seen = stored && typeof stored === 'object' && !Array.isArray(stored) ? stored : {};
    const pool = BANK.map((q) => ({ q, n: Number(seen[q.id]) || 0, r: Math.random() }));
    pool.sort((a, b) => (a.n - b.n) || (a.r - b.r));
    const chosen = shuffle(pool.slice(0, QUESTIONS_PER_GAME).map((p) => p.q));

    chosen.forEach((q) => { seen[q.id] = (Number(seen[q.id]) || 0) + 1; });
    // keep the numbers small
    const counts = BANK.map((q) => Number(seen[q.id]) || 0);
    const min = Math.min(...counts);
    const compact = {};
    BANK.forEach((q) => { compact[q.id] = (Number(seen[q.id]) || 0) - min; });
    SafeStorage.setJSON(KEYS.seen, compact);

    return chosen;
  }

  // Shuffles the A/B/C/D options. In the bank the correct answer is always first.
  function prepareQuestion(raw) {
    const order = shuffle(raw.options.map((_, i) => i));
    return {
      id: raw.id,
      emoji: raw.emoji,
      q: raw.q,
      fact: raw.fact,
      options: order.map((i) => raw.options[i]),
      correctIndex: order.indexOf(0)
    };
  }

  /* ================= Game flow ================= */

  async function startGame() {
    const name = normalizeName(els.nameInput.value);
    const error = validateName(name);
    if (error) {
      if (state.screen !== 'home') showScreen('home');
      showNameError(error);
      return;
    }
    if (QUESTIONS_PER_GAME === 0) {
      showNameError('Nuk u gjetën pyetje. Kontrollo js/questions.js.');
      return;
    }
    hideNameError();
    els.nameInput.value = name;
    state.player = name;
    SafeStorage.set(KEYS.player, name);
    Sound.click();

    const id = ++state.gameId;
    stopTimer();
    Object.assign(state, {
      phase: 'countdown', index: 0, correct: 0, streak: 0, bestStreak: 0,
      answers: [], totalTime: 0, pausedAt: null
    });
    state.questions = pickQuestions().map(prepareQuestion);

    // reset the quiz screen
    els.scoreValue.textContent = '0';
    els.streakChip.hidden = true;
    els.feedback.hidden = true;
    els.answers.replaceChildren();
    els.qEmoji.textContent = '🧭';
    els.qText.textContent = 'Bëhu gati…';
    els.timer.classList.remove('warn', 'danger');
    drawTimer(SECONDS_PER_QUESTION);
    updateProgress(0);
    els.progressLabel.textContent = `Pyetja 1 nga ${state.questions.length}`;
    showScreen('quiz');

    await countdown(id);
    if (id !== state.gameId) return;
    renderQuestion();
  }

  async function countdown(id) {
    els.countdown.hidden = false;
    for (const label of ['3', '2', '1', 'NISU!']) {
      if (id !== state.gameId) break;
      els.countdownNum.textContent = label;
      restartAnimation(els.countdownNum, 'pop');
      if (label === 'NISU!') Sound.go(); else Sound.count();
      await wait(label === 'NISU!' ? 600 : 700);
    }
    els.countdown.hidden = true;
  }

  function renderQuestion() {
    const q = state.questions[state.index];
    const total = state.questions.length;
    state.phase = 'question';

    els.feedback.hidden = true;
    els.qEmoji.textContent = q.emoji;
    els.qText.textContent = q.q;

    const buttons = q.options.map((option, i) => {
      const button = make('button', 'answer');
      button.type = 'button';
      button.style.setProperty('--i', i);
      button.setAttribute('aria-label', `${LETTERS[i]}: ${option}`);
      const letter = make('span', 'letter', LETTERS[i]);
      letter.setAttribute('aria-hidden', 'true');
      button.append(letter, make('span', 'answer-text', option));
      button.addEventListener('click', () => answer(i));
      return button;
    });
    els.answers.replaceChildren(...buttons);

    restartAnimation(els.questionCard, 'in');
    updateProgress(state.index);
    els.progressLabel.textContent = `Pyetja ${state.index + 1} nga ${total}`;
    els.qText.focus({ preventScroll: true });
    window.scrollTo(0, 0);
    startTimer();
  }

  function answer(choice) {
    if (state.phase !== 'question') return;
    state.phase = 'feedback';
    stopTimer();

    const q = state.questions[state.index];
    const timedOut = choice === null;
    const timeUsed = timedOut
      ? SECONDS_PER_QUESTION
      : Math.min(SECONDS_PER_QUESTION, (performance.now() - state.qStart) / 1000);
    const isCorrect = !timedOut && choice === q.correctIndex;

    state.totalTime += timeUsed;
    if (isCorrect) {
      state.correct++;
      state.streak++;
      state.bestStreak = Math.max(state.bestStreak, state.streak);
    } else {
      state.streak = 0;
    }
    state.answers.push({
      question: q.q,
      chosen: timedOut ? null : q.options[choice],
      correctAnswer: q.options[q.correctIndex],
      isCorrect
    });

    // colour the buttons
    const buttons = Array.from(els.answers.children);
    buttons.forEach((button, i) => {
      button.disabled = true;
      const letter = button.querySelector('.letter');
      if (i === q.correctIndex) {
        button.classList.add('correct');
        if (!isCorrect) button.classList.add('reveal');
        letter.textContent = '✓';
      } else if (i === choice) {
        button.classList.add('wrong');
        letter.textContent = '✗';
      } else {
        button.classList.add('dim');
      }
    });

    // score + progress
    els.scoreValue.textContent = String(state.correct);
    if (isCorrect) restartAnimation(els.scoreChip, 'bump');
    els.streakValue.textContent = String(state.streak);
    els.streakChip.hidden = state.streak < 2;
    if (state.streak >= 2) restartAnimation(els.streakChip, 'bump');
    updateProgress(state.index + 1);

    // feedback panel
    const kind = isCorrect ? 'correct' : (timedOut ? 'timeout' : 'wrong');
    els.feedback.className = `card feedback is-${kind}`;
    if (isCorrect) {
      els.fbIcon.textContent = pick(CORRECT_ICONS);
      els.fbTitle.textContent = pick(CORRECT_TITLES);
      els.fbText.textContent = state.streak >= 3 ? `🔥 ${state.streak} të sakta radhazi!` : pick(CORRECT_LINES);
    } else {
      els.fbIcon.textContent = timedOut ? '⏰' : pick(WRONG_ICONS);
      els.fbTitle.textContent = timedOut ? 'Koha mbaroi!' : pick(WRONG_TITLES);
      els.fbText.textContent = '';
      els.fbText.append('Përgjigjja e saktë është: ', make('strong', null, q.options[q.correctIndex]));
    }
    els.fbFact.replaceChildren(make('strong', null, '💡 A e dije? '), document.createTextNode(q.fact));

    const isLast = state.index === state.questions.length - 1;
    els.nextBtn.textContent = isLast ? 'Shiko rezultatet 🏆' : 'Pyetja tjetër ➜';
    els.feedback.hidden = false;
    els.nextBtn.focus({ preventScroll: true });
    els.feedback.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'nearest' });

    // sound + confetti
    if (isCorrect) {
      Sound.correct();
      const rect = buttons[q.correctIndex].getBoundingClientRect();
      Confetti.burst(rect.left + rect.width / 2, rect.top + rect.height / 2, state.streak >= 3 ? 80 : 50);
    } else if (timedOut) {
      Sound.timeUp();
    } else {
      Sound.wrong();
    }
  }

  function nextQuestion() {
    if (state.phase !== 'feedback') return;
    Sound.click();
    state.index++;
    if (state.index >= state.questions.length) finishGame();
    else renderQuestion();
  }

  function updateProgress(done) {
    const total = state.questions.length || QUESTIONS_PER_GAME;
    els.progressFill.style.width = `${(done / total) * 100}%`;
    els.progress.setAttribute('aria-valuemax', String(total));
    els.progress.setAttribute('aria-valuenow', String(done));
  }

  /* ================= Timer ================= */

  function startTimer() {
    stopTimer();
    state.qStart = performance.now();
    state.pausedAt = null;
    state.lastSecond = SECONDS_PER_QUESTION;
    els.timer.classList.remove('warn', 'danger');
    drawTimer(SECONDS_PER_QUESTION);
    runTimer();
  }

  function runTimer() {
    clearInterval(state.timerId);
    const id = state.gameId;
    state.timerId = setInterval(() => tickTimer(id), 100);
  }

  function tickTimer(id) {
    if (id !== state.gameId || state.phase !== 'question') { stopTimer(); return; }
    const left = Math.max(0, SECONDS_PER_QUESTION - (performance.now() - state.qStart) / 1000);
    drawTimer(left);
    const second = Math.ceil(left);
    if (second < state.lastSecond) {
      state.lastSecond = second;
      if (second > 0 && second <= 5) Sound.tick();
    }
    if (left <= 0) answer(null);
  }

  function stopTimer() {
    clearInterval(state.timerId);
    state.timerId = null;
  }

  function pauseTimer() {
    if (state.phase === 'question' && state.timerId) {
      stopTimer();
      state.pausedAt = performance.now();
    }
  }

  function resumeTimer() {
    if (state.pausedAt == null) return;
    state.qStart += performance.now() - state.pausedAt;
    state.pausedAt = null;
    if (state.phase === 'question') runTimer();
  }

  function drawTimer(left) {
    els.timerRing.style.strokeDashoffset = (RING_LENGTH * (1 - left / SECONDS_PER_QUESTION)).toFixed(2);
    els.timerText.textContent = String(Math.ceil(left));
    els.timer.classList.toggle('warn', left <= 10 && left > 5);
    els.timer.classList.toggle('danger', left <= 5);
  }

  /* ================= Results ================= */

  async function finishGame() {
    state.phase = 'done';
    stopTimer();
    const id = state.gameId;
    const result = {
      name: state.player,
      correct: state.correct,
      total: state.questions.length,
      timeSeconds: Math.round(state.totalTime * 10) / 10,
      bestStreak: state.bestStreak
    };

    renderResults(result);
    showScreen('results');
    els.resultTitle.focus({ preventScroll: true });
    celebrate(result);

    els.rankBanner.className = 'rank-banner';
    els.rankBanner.textContent = '💾 Duke ruajtur rezultatin…';
    let saved;
    try {
      saved = await QuizStore.saveResult(result);
    } catch (e) {
      saved = { status: 'error', message: e && e.message ? e.message : 'Problem i panjohur' };
    }
    if (id !== state.gameId) return;
    renderRank(saved);
  }

  function renderResults(result) {
    const ratio = result.correct / result.total;
    const percent = Math.round(ratio * 100);
    const tier = TIERS.find((t) => ratio >= t.min);
    const stars = percent >= 85 ? 3 : percent >= 60 ? 2 : percent >= 30 ? 1 : 0;

    els.resultTrophy.textContent = tier.emoji;
    restartAnimation(els.resultTrophy, 'trophy');
    els.resultTitle.textContent = `${tier.title}, ${result.name}!`;
    els.resultMsg.textContent = tier.msg;

    Array.from(els.stars.children).forEach((star, i) => star.classList.toggle('on', i < stars));
    els.stars.setAttribute('aria-label', `${stars} nga 3 yje`);
    restartAnimation(els.stars, 'show');

    els.scoreTotal.textContent = String(result.total);
    countUp(els.scoreCount, result.correct, 1200);
    els.resultPercent.textContent = `${percent}% saktë`;

    els.statCorrect.textContent = String(result.correct);
    els.statWrong.textContent = String(result.total - result.correct);
    els.statTime.textContent = formatTime(result.timeSeconds);
    els.statStreak.textContent = String(result.bestStreak);

    const items = state.answers.map((a) => {
      const li = make('li', a.isCorrect ? 'ok' : 'bad');
      li.append(make('p', 'review-q', `${a.isCorrect ? '✅' : '❌'} ${a.question}`));
      const yours = make('p', 'review-a');
      yours.append('Përgjigjja jote: ', make('b', null, a.chosen == null ? '⏰ koha mbaroi' : a.chosen));
      li.append(yours);
      if (!a.isCorrect) {
        const right = make('p', 'review-a');
        right.append('Përgjigjja e saktë: ', make('b', null, a.correctAnswer));
        li.append(right);
      }
      return li;
    });
    els.reviewList.replaceChildren(...items);
    els.reviewList.parentElement.open = false;
  }

  function countUp(node, target, duration) {
    if (reducedMotion || target === 0) { node.textContent = String(target); return; }
    const start = performance.now();
    const step = () => {
      const t = Math.max(0, Math.min(1, (performance.now() - start) / duration));
      const eased = 1 - Math.pow(1 - t, 3);
      node.textContent = String(Math.round(target * eased));
      if (t < 1) requestAnimationFrame(step);
    };
    node.textContent = '0';
    requestAnimationFrame(step);
    // safety net: always end on the exact score, even if animation frames are paused
    setTimeout(() => { node.textContent = String(target); }, duration + 100);
  }

  function celebrate(result) {
    const ratio = result.correct / result.total;
    if (ratio >= 0.6) {
      Sound.fanfare();
      setTimeout(() => Confetti.rain(ratio === 1 ? 260 : 160), 350);
    } else {
      Sound.finish();
    }
  }

  function renderRank(saved) {
    const banner = els.rankBanner;
    banner.className = 'rank-banner';
    if (saved.status === 'saved') {
      const parts = [];
      if (saved.isPersonalBest && !saved.isFirstGame) parts.push('🎊 Rekord i ri personal!');
      if (saved.rank === 1) parts.push('🥇 Je #1 në renditje!');
      else if (saved.rank && saved.rank <= 10) parts.push(`🏅 Je #${saved.rank} në renditje!`);
      else if (saved.rank) parts.push(`📈 Je #${saved.rank}. Vazhdo të luash për të hyrë në 10 më të mirët!`);
      else parts.push('💾 Rezultati yt u ruajt!');
      if (saved.mode === 'local') parts.push('(ruajtur në këtë shfletues)');
      banner.textContent = parts.join(' ');
      if ((saved.rank && saved.rank <= 3) || (saved.isPersonalBest && !saved.isFirstGame)) banner.classList.add('great');
    } else if (saved.status === 'pending') {
      banner.textContent = '⚠️ Serveri i rezultateve nuk po punon tani. Rezultati yt u mbajt dhe do të ruhet sapo serveri të nisë përsëri.';
      banner.classList.add('warn');
    } else {
      banner.textContent = `⚠️ Rezultati nuk u ruajt: ${saved.message}`;
      banner.classList.add('warn');
    }
  }

  /* ================= Leaderboard ================= */

  async function openLeaderboard(returnTo) {
    state.lbReturn = returnTo;
    const request = ++state.lbRequest;
    showScreen('leaderboard');
    els.lbTitle.focus({ preventScroll: true });
    els.lbBody.replaceChildren(make('div', 'loader', 'Duke ngarkuar kampionët…'));
    try {
      const data = await QuizStore.getLeaderboard();
      if (request !== state.lbRequest) return;
      renderLeaderboard(data);
    } catch (e) {
      if (request !== state.lbRequest) return;
      const box = make('div', 'lb-empty');
      box.append(make('span', null, '😕'), 'Renditja nuk u ngarkua. Provo përsëri.');
      els.lbBody.replaceChildren(box);
    }
  }

  function renderLeaderboard(data) {
    const rows = Array.isArray(data.leaderboard) ? data.leaderboard : [];
    const me = state.player || normalizeName(els.nameInput.value);

    if (rows.length === 0) {
      const box = make('div', 'lb-empty');
      box.append(make('span', null, '🚀'), 'Ende nuk ka rezultate. Bëhu i pari në renditje!');
      els.lbBody.replaceChildren(box);
      return;
    }

    const nodes = [];
    const podium = make('div', 'podium');
    const medals = ['🥇', '🥈', '🥉'];
    rows.slice(0, 3).forEach((row, i) => {
      const place = make('div', `podium-place place-${i + 1}`);
      if (me && sameName(row.name, me)) place.classList.add('me');
      place.append(
        make('div', 'podium-medal', medals[i]),
        make('div', 'podium-name', row.name),
        make('div', 'podium-score', `${row.correct}/${row.total} · ${formatTime(row.timeSeconds)}`),
        make('div', 'podium-block', String(i + 1))
      );
      place.querySelector('.podium-name').title = row.name;
      podium.append(place);
    });
    nodes.push(podium);

    if (rows.length > 3) {
      const list = make('ol', 'lb-list');
      list.start = 4;
      rows.slice(3).forEach((row, i) => {
        const li = make('li', 'lb-row');
        li.style.setProperty('--i', i);
        if (me && sameName(row.name, me)) li.classList.add('me');
        const name = make('div', 'lb-name', row.name);
        name.title = row.name;
        name.append(make('small', null, row.games === 1 ? '1 lojë e luajtur' : `${row.games} lojëra të luajtura`));
        const score = make('div', 'lb-score', `${row.correct}/${row.total}`);
        score.append(make('small', null, `⏱️ ${formatTime(row.timeSeconds)}`));
        li.append(make('span', 'lb-rank', String(i + 4)), name, score);
        list.append(li);
      });
      nodes.push(list);
    }

    const players = Number(data.players) || rows.length;
    const games = Number(data.games) || 0;
    const footer = `🌍 ${players} ${players === 1 ? 'lojtar' : 'lojtarë'} · 🎮 ${games === 1 ? '1 lojë e luajtur' : `${games} lojëra të luajtura`}` +
      (data.mode === 'local' ? ' · 📱 vetëm në këtë shfletues' : '');
    nodes.push(make('p', 'lb-footer', footer));
    els.lbBody.replaceChildren(...nodes);
  }

  /* ================= Confirm dialog ================= */

  function confirmDialog({ icon, title, text, yes, no }) {
    return new Promise((resolve) => {
      const previousFocus = document.activeElement;
      els.modalIcon.textContent = icon;
      els.modalTitle.textContent = title;
      els.modalText.textContent = text;
      els.modalYes.textContent = yes;
      els.modalNo.textContent = no;
      els.modal.hidden = false;
      els.modalNo.focus();

      const close = (value) => {
        els.modal.hidden = true;
        els.modalYes.removeEventListener('click', onYes);
        els.modalNo.removeEventListener('click', onNo);
        els.modal.removeEventListener('click', onBackdrop);
        document.removeEventListener('keydown', onKey, true);
        if (previousFocus && document.contains(previousFocus) && previousFocus.offsetParent !== null) {
          previousFocus.focus({ preventScroll: true });
        }
        resolve(value);
      };
      const onYes = () => close(true);
      const onNo = () => close(false);
      const onBackdrop = (e) => { if (e.target === els.modal) close(false); };
      const onKey = (e) => {
        if (e.key === 'Escape') {
          e.preventDefault();
          e.stopPropagation();
          close(false);
        } else if (e.key === 'Tab') {
          // keep focus inside the dialog
          e.preventDefault();
          (document.activeElement === els.modalNo ? els.modalYes : els.modalNo).focus();
        }
      };

      els.modalYes.addEventListener('click', onYes);
      els.modalNo.addEventListener('click', onNo);
      els.modal.addEventListener('click', onBackdrop);
      document.addEventListener('keydown', onKey, true);
    });
  }

  async function quitQuiz() {
    if (state.phase !== 'question' && state.phase !== 'feedback') return;
    Sound.click();
    pauseTimer();
    const leave = await confirmDialog({
      icon: '🚪',
      title: 'Do të dalësh nga kuizi?',
      text: 'Përgjigjet e kësaj loje nuk do të ruhen.',
      yes: 'Po, dil',
      no: 'Vazhdo lojën'
    });
    if (leave) goHome();
    else resumeTimer();
  }

  /* ================= Sound toggle ================= */

  function renderSoundToggle() {
    const muted = Sound.isMuted();
    els.soundToggle.textContent = muted ? '🔇' : '🔊';
    els.soundToggle.setAttribute('aria-pressed', String(muted));
    els.soundToggle.setAttribute('aria-label', muted ? 'Ndize zërin' : 'Fike zërin');
    els.soundToggle.title = muted ? 'Zëri është i fikur' : 'Zëri është i ndezur';
  }

  /* ================= Keyboard ================= */

  function onKeyDown(e) {
    if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
    if (!els.modal.hidden || state.screen !== 'quiz') return;

    if (state.phase === 'question') {
      const key = e.key.toLowerCase();
      let index = ['1', '2', '3', '4'].indexOf(key);
      if (index === -1) index = ['a', 'b', 'c', 'd'].indexOf(key);
      if (index !== -1 && index < els.answers.children.length) {
        e.preventDefault();
        answer(index);
      }
    } else if (state.phase === 'feedback' && (e.key === 'Enter' || e.key === ' ')) {
      if (document.activeElement === els.nextBtn) return; // the button handles it itself
      if (document.activeElement === els.quitBtn) return;
      e.preventDefault();
      nextQuestion();
    }
  }

  /* ================= Start-up ================= */

  function init() {
    splitTitleLetters();
    els.ruleCount.textContent = String(QUESTIONS_PER_GAME);
    els.ruleSeconds.textContent = String(SECONDS_PER_QUESTION);
    els.timerRing.style.strokeDasharray = RING_LENGTH.toFixed(2);

    const savedName = SafeStorage.get(KEYS.player);
    if (savedName && !validateName(normalizeName(savedName))) els.nameInput.value = normalizeName(savedName);

    els.startForm.addEventListener('submit', (e) => { e.preventDefault(); startGame(); });
    els.nameInput.addEventListener('input', () => { hideNameError(); scheduleLookup(); });
    els.homeLeaderboardBtn.addEventListener('click', () => { Sound.click(); openLeaderboard('home'); });

    els.quitBtn.addEventListener('click', quitQuiz);
    els.nextBtn.addEventListener('click', nextQuestion);

    els.playAgainBtn.addEventListener('click', startGame);
    els.resultLeaderboardBtn.addEventListener('click', () => { Sound.click(); openLeaderboard('results'); });
    els.resultHomeBtn.addEventListener('click', () => { Sound.click(); goHome(); });

    els.lbBackBtn.addEventListener('click', () => {
      Sound.click();
      if (state.lbReturn === 'results') showScreen('results');
      else goHome();
    });
    els.lbPlayBtn.addEventListener('click', startGame);

    els.soundToggle.addEventListener('click', () => { Sound.toggle(); renderSoundToggle(); });
    renderSoundToggle();

    document.addEventListener('keydown', onKeyDown);

    renderModeBadge();
    lookupPlayer();
  }

  init();
})();

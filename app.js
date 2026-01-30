const app = document.getElementById('app');
const confettiCanvas = document.getElementById('confetti');
const ctx = confettiCanvas.getContext('2d');

const MAIN_PASS_SCORE = 4;
const BONUS_PASS_SCORE = 0;

const questions = [
  {
    id: 'main-1',
    phase: 'main',
    question: 'Brand A wants to feel ultra-premium. What should they do first?',
    options: [
      'Lower price to drive volume',
      'Craft a sharp, minimal positioning story',
      'Add more product variants quickly',
      'Match Brand B on discounts'
    ],
    correctIndex: 1,
    acceptAny: false,
    isValentineSpecial: false
  },
  {
    id: 'main-2',
    phase: 'main',
    question: 'A Valentine capsule for Brand A should feel premium by...',
    options: [
      'Running constant two-for-one deals',
      'Signaling romance through rarity and refined presentation',
      'Copying Brand B’s seasonal slogan',
      'Dropping prices to boost impulse buys'
    ],
    correctIndex: 1,
    acceptAny: false,
    isValentineSpecial: true
  },
  {
    id: 'main-3',
    phase: 'main',
    question: 'Scarcity works best when it feels...',
    options: [
      'Constant and loud',
      'Faked and dramatic',
      'Intentional and believable',
      'Unlimited but “exclusive”'
    ],
    correctIndex: 2,
    acceptAny: false,
    isValentineSpecial: false
  },
  {
    id: 'main-4',
    phase: 'main',
    question: 'For Valentine storytelling, a luxury brand should prioritize...',
    options: [
      'Instant trends only',
      'A grounded love story with selective hype',
      'Copying competitors',
      'Mass availability'
    ],
    correctIndex: 1,
    acceptAny: false,
    isValentineSpecial: true
  },
  {
    id: 'main-5',
    phase: 'main',
    question: 'The best signal of “premium” in a launch is...',
    options: [
      'A clear point of view and disciplined rollout',
      'Many flash sales',
      'Random influencer giveaways',
      'The lowest price in the market'
    ],
    correctIndex: 0,
    acceptAny: false,
    isValentineSpecial: false
  },
  {
    id: 'bonus-1',
    phase: 'bonus',
    question: 'what is gonna happen at ssp 2026?',
    options: [
      'Nimisha gets a shouting from chefs at Inja',
      'Krishan Anand tells Anatara Mitra to sing',
      'Vidhi Shah finally takes a break, and says no to calls and texts, to spend a sweet valentine with Aryan',
      'All of the above'
    ],
    correctIndex: null,
    acceptAny: true,
    isValentineSpecial: false
  },
  {
    id: 'bonus-2',
    phase: 'bonus',
    question: 'which is the best digital window to get all luxury updates?',
    options: [
      'The',
      'Heritage',
      'Touch',
      'Just call Vidhi directly and ask but not during tab time.'
    ],
    correctIndex: null,
    acceptAny: true,
    isValentineSpecial: false
  }
];

const state = {
  currentScreen: 'intro',
  currentQuestionIndex: 0,
  selectedOption: null,
  answers: []
};

function render(screenEl) {
  app.innerHTML = '';
  app.appendChild(screenEl);
  requestAnimationFrame(() => {
    screenEl.classList.add('fade-enter-active');
  });
}

function makeScreen() {
  const screen = document.createElement('section');
  screen.className = 'screen fade-enter';
  screen.setAttribute('role', 'region');
  return screen;
}

function resetQuiz() {
  state.currentQuestionIndex = 0;
  state.selectedOption = null;
  state.answers = Array(questions.length).fill(null);
}

function renderLanding() {
  state.currentScreen = 'landing';
  const screen = makeScreen();

  screen.innerHTML = `
    <h1 class="title">Valentine Premiere</h1>
    <p class="subtitle">A luxury-branding quiz in five scenes plus a bonus reel. Score at least ${MAIN_PASS_SCORE} main points to unlock the finale.</p>
    <div class="card">
      <p class="subtitle" style="margin: 0;">Ready to see if your taste level is award-winning?</p>
    </div>
    <div class="button-row">
      <button class="btn" id="startBtn" aria-label="Start the quiz">Start the Premiere</button>
    </div>
  `;

  render(screen);
  screen.querySelector('#startBtn').addEventListener('click', () => {
    renderGreIntro();
  });
}

function renderIntro() {
  state.currentScreen = 'intro';
  const screen = document.createElement('section');
  screen.className = 'intro-screen fade-enter';
  screen.setAttribute('role', 'region');

  screen.innerHTML = `
    <button class="btn secondary intro-skip" id="skipBtn" aria-label="Skip intro">Skip</button>
    <div class="intro-title" id="introTitle">VALENTINE'S 2026</div>
    <div class="intro-actions">
      <button class="btn" id="soundBtn" aria-label="Play intro sound">Tap for sound</button>
    </div>
  `;

  render(screen);

  const title = screen.querySelector('#introTitle');
  const soundBtn = screen.querySelector('#soundBtn');
  const skipBtn = screen.querySelector('#skipBtn');
  let transitioned = false;

  function finishIntro() {
    if (transitioned) return;
    transitioned = true;
    localStorage.setItem('introPlayed', '1');
    setScreen('landing');
  }

  function startReveal() {
    requestAnimationFrame(() => {
      title.classList.add('reveal');
    });
    setTimeout(() => {
      finishIntro();
    }, 3600);
  }

  startReveal();

  soundBtn.addEventListener('click', () => {
    playIntroCue();
    soundBtn.disabled = true;
    soundBtn.textContent = 'Playing...';
  });

  skipBtn.addEventListener('click', () => {
    localStorage.setItem('introPlayed', '1');
    setScreen('landing');
  });
}

function renderGreIntro() {
  state.currentScreen = 'greIntro';
  const screen = makeScreen();

  screen.innerHTML = `
    <h1 class="title">Quick Intermission</h1>
    <p class="subtitle" style="text-align: center; max-width: 720px; margin: 0 auto 28px;">
      Don't worry GRE champ, you had a tough quiz already today, this one's easy and mcq too!
    </p>
    <div class="button-row" style="justify-content: center;">
      <button class="btn" id="continueBtn" aria-label="Continue to the quiz">Continue</button>
    </div>
  `;

  render(screen);
  screen.querySelector('#continueBtn').addEventListener('click', () => {
    resetQuiz();
    setScreen('quiz');
  });
}

function getPhaseIndex(index, phase) {
  return questions.slice(0, index + 1).filter((q) => q.phase === phase).length;
}

function renderQuestion() {
  state.currentScreen = 'quiz';
  const q = questions[state.currentQuestionIndex];
  const screen = makeScreen();
  const mainIndex = getPhaseIndex(state.currentQuestionIndex, 'main');
  const bonusIndex = getPhaseIndex(state.currentQuestionIndex, 'bonus');
  const headerText = q.phase === 'main'
    ? `QUESTION ${mainIndex} / 5`
    : `BONUS ${bonusIndex} / 2`;
  const badgeHtml = q.isValentineSpecial
    ? '<span class="badge" aria-label="Valentine special">Valentine Special</span>'
    : '';

  const optionsHtml = q.options
    .map((opt, idx) => {
      return `
        <label class="option" data-index="${idx}" tabindex="0" role="radio" aria-checked="false">
          <input type="radio" name="question" value="${idx}" />
          ${String.fromCharCode(65 + idx)}. ${opt}
        </label>
      `;
    })
    .join('');

  screen.innerHTML = `
    <div class="progress">${headerText} ${badgeHtml}</div>
    <div class="card">
      <h2 class="question">${q.question}</h2>
      <div class="options" role="radiogroup" aria-label="Question options">
        ${optionsHtml}
      </div>
    </div>
    <div class="button-row">
      <button class="btn secondary" id="backBtn" aria-label="Go back">Back</button>
      <button class="btn" id="nextBtn" disabled aria-label="Next question">Next</button>
    </div>
  `;

  render(screen);

  const options = Array.from(screen.querySelectorAll('.option'));
  const nextBtn = screen.querySelector('#nextBtn');
  const backBtn = screen.querySelector('#backBtn');

  function selectOption(idx) {
    state.selectedOption = idx;
    options.forEach((opt, i) => {
      opt.classList.toggle('selected', i === idx);
      opt.setAttribute('aria-checked', i === idx ? 'true' : 'false');
    });
    nextBtn.disabled = false;
  }

  const savedAnswer = state.answers[state.currentQuestionIndex];
  if (savedAnswer !== null && savedAnswer !== undefined) {
    selectOption(savedAnswer);
  }

  options.forEach((opt) => {
    opt.addEventListener('click', () => {
      selectOption(Number(opt.dataset.index));
    });
    opt.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        selectOption(Number(opt.dataset.index));
      }
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
        e.preventDefault();
        const next = (Number(opt.dataset.index) + 1) % options.length;
        options[next].focus();
      }
      if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
        e.preventDefault();
        const prev = (Number(opt.dataset.index) - 1 + options.length) % options.length;
        options[prev].focus();
      }
    });
  });

  nextBtn.addEventListener('click', () => {
    state.answers[state.currentQuestionIndex] = state.selectedOption;
    state.currentQuestionIndex += 1;
    if (state.currentQuestionIndex < questions.length) {
      renderQuestion();
    } else {
      setScreen('results');
    }
  });

  backBtn.addEventListener('click', () => {
    if (state.currentQuestionIndex === 0) {
      setScreen('greIntro');
      return;
    }
    state.answers[state.currentQuestionIndex] = state.selectedOption;
    state.currentQuestionIndex -= 1;
    renderQuestion();
  });
}

function calculateScores() {
  let mainCorrect = 0;
  let bonusCorrect = 0;

  questions.forEach((q, idx) => {
    const answer = state.answers[idx];
    if (answer === null || answer === undefined) {
      return;
    }
    const isCorrect = q.acceptAny ? true : answer === q.correctIndex;
    if (!isCorrect) {
      return;
    }
    if (q.phase === 'main') {
      mainCorrect += 1;
    } else {
      bonusCorrect += 1;
    }
  });

  return {
    mainCorrect,
    bonusCorrect,
    totalCorrect: mainCorrect + bonusCorrect
  };
}

function renderResults() {
  state.currentScreen = 'results';
  const screen = makeScreen();
  const { mainCorrect, bonusCorrect, totalCorrect } = calculateScores();
  const passed = mainCorrect >= MAIN_PASS_SCORE && bonusCorrect >= BONUS_PASS_SCORE;

  screen.innerHTML = `
    <h1 class="title">Final Cut</h1>
    <p class="subtitle">Your luxury instincts have spoken.</p>
    <div class="results-score">Main Score: ${mainCorrect} / 5</div>
    <div class="results-score">Bonus Score: ${bonusCorrect} / 2</div>
    <div class="results-score">Total Score: ${totalCorrect} / 7</div>
    <div class="card">
      <p class="subtitle" style="margin: 0;">
        ${passed ? 'You passed the velvet rope. Ready for the premiere?' : 'You are one scene away from perfection. Want to reroll the spotlight?'}
      </p>
    </div>
    <div class="button-row">
      ${passed ? '<button class="btn" id="valentineBtn">Proceed to Finale</button>' : '<button class="btn" id="retryBtn">Retry the Quiz</button>'}
      <button class="btn secondary" id="homeBtn">Back to Landing</button>
    </div>
  `;

  render(screen);

  const homeBtn = screen.querySelector('#homeBtn');
  homeBtn.addEventListener('click', () => setScreen('landing'));

  const retryBtn = screen.querySelector('#retryBtn');
  if (retryBtn) {
    retryBtn.addEventListener('click', () => {
      resetQuiz();
      setScreen('quiz');
    });
  }

  const valentineBtn = screen.querySelector('#valentineBtn');
  if (valentineBtn) {
    valentineBtn.addEventListener('click', () => setScreen('proposal'));
  }
}

function renderValentine() {
  state.currentScreen = 'proposal';
  const screen = makeScreen();

  screen.innerHTML = `
    <h1 class="title">Finale</h1>
    <p class="subtitle">One last scene before the credits roll.</p>
    <div class="valentine-stage">
      <div class="success" id="valentineMessage">Will you be my Valentine?</div>
      <div class="valentine-actions" id="valentineStage" aria-label="Valentine response area">
        <button class="btn" id="yesBtn" aria-label="Yes">Yes</button>
        <button class="btn no floaty" id="noBtn" aria-label="No">No</button>
      </div>
    </div>
    <div class="button-row">
      <button class="btn secondary" id="restartBtn">Restart</button>
    </div>
  `;

  render(screen);

  const stage = screen.querySelector('#valentineStage');
  const noBtn = screen.querySelector('#noBtn');
  const yesBtn = screen.querySelector('#yesBtn');
  const message = screen.querySelector('#valentineMessage');

  function positionNoButton(initial) {
    const stageRect = stage.getBoundingClientRect();
    const btnRect = noBtn.getBoundingClientRect();
    const padding = 12;
    const maxLeft = stageRect.width - btnRect.width - padding;
    const maxTop = stageRect.height - btnRect.height - padding;
    const left = Math.max(padding, Math.random() * maxLeft);
    const top = Math.max(padding, Math.random() * maxTop);
    noBtn.style.left = `${left}px`;
    noBtn.style.top = `${top}px`;
    if (initial) {
      noBtn.style.transform = 'translate(0, 0)';
    }
  }

  function moveNoButton() {
    positionNoButton(false);
  }

  positionNoButton(true);

  noBtn.addEventListener('mouseenter', moveNoButton);
  noBtn.addEventListener('click', moveNoButton);

  yesBtn.addEventListener('click', () => {
    message.textContent = 'You said YES! Our story premieres now.';
    triggerCelebration();
  });

  screen.querySelector('#restartBtn').addEventListener('click', () => setScreen('landing'));

  window.addEventListener('resize', () => positionNoButton(true));
}

function triggerCelebration() {
  triggerConfetti();
  playChime();
}

function resizeCanvas() {
  confettiCanvas.width = window.innerWidth;
  confettiCanvas.height = window.innerHeight;
}

function triggerConfetti() {
  resizeCanvas();
  const particles = [];
  const colors = ['#e50914', '#ff4b55', '#ffffff', '#f5f5f7'];
  const duration = 2000;
  const end = Date.now() + duration;

  for (let i = 0; i < 120; i += 1) {
    particles.push({
      x: Math.random() * confettiCanvas.width,
      y: -20 - Math.random() * 200,
      vx: (Math.random() - 0.5) * 4,
      vy: 2 + Math.random() * 4,
      size: 4 + Math.random() * 6,
      color: colors[Math.floor(Math.random() * colors.length)],
      rotation: Math.random() * Math.PI
    });
  }

  function animate() {
    ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    particles.forEach((p) => {
      p.x += p.vx;
      p.y += p.vy;
      p.rotation += 0.1;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.8);
      ctx.restore();
    });

    if (Date.now() < end) {
      requestAnimationFrame(animate);
    } else {
      ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    }
  }

  animate();
}

function playChime() {
  try {
    const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const now = audioCtx.currentTime;
    const gain = audioCtx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.2, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.8);

    const osc1 = audioCtx.createOscillator();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(220, now);
    osc1.frequency.exponentialRampToValueAtTime(440, now + 0.2);

    const osc2 = audioCtx.createOscillator();
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(330, now);
    osc2.frequency.exponentialRampToValueAtTime(660, now + 0.25);

    osc1.connect(gain);
    osc2.connect(gain);
    gain.connect(audioCtx.destination);

    osc1.start(now);
    osc2.start(now + 0.02);
    osc1.stop(now + 0.6);
    osc2.stop(now + 0.62);
  } catch (e) {
    // Audio not supported or blocked; fail silently.
  }
}

function playIntroCue() {
  try {
    const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const now = audioCtx.currentTime;
    const master = audioCtx.createGain();
    master.gain.setValueAtTime(0.0001, now);
    master.gain.exponentialRampToValueAtTime(0.25, now + 0.05);
    master.gain.exponentialRampToValueAtTime(0.001, now + 1.1);

    const osc1 = audioCtx.createOscillator();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(110, now);
    osc1.frequency.exponentialRampToValueAtTime(220, now + 0.25);

    const osc2 = audioCtx.createOscillator();
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(165, now + 0.02);
    osc2.frequency.exponentialRampToValueAtTime(330, now + 0.3);

    const osc3 = audioCtx.createOscillator();
    osc3.type = 'sawtooth';
    osc3.frequency.setValueAtTime(55, now);
    osc3.frequency.exponentialRampToValueAtTime(110, now + 0.4);

    const filter = audioCtx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(800, now);
    filter.frequency.exponentialRampToValueAtTime(1200, now + 0.3);

    osc1.connect(filter);
    osc2.connect(filter);
    osc3.connect(filter);
    filter.connect(master);
    master.connect(audioCtx.destination);

    osc1.start(now);
    osc2.start(now + 0.02);
    osc3.start(now + 0.04);
    osc1.stop(now + 0.9);
    osc2.stop(now + 0.95);
    osc3.stop(now + 1.0);
  } catch (e) {
    // Audio not supported or blocked; fail silently.
  }
}

function setScreen(screen) {
  state.currentScreen = screen;
  renderCurrentScreen();
}

function renderCurrentScreen() {
  switch (state.currentScreen) {
    case 'intro':
      renderIntro();
      break;
    case 'landing':
      renderLanding();
      break;
    case 'greIntro':
      renderGreIntro();
      break;
    case 'quiz':
      renderQuestion();
      break;
    case 'results':
      renderResults();
      break;
    case 'proposal':
      renderValentine();
      break;
    default:
      renderLanding();
  }
}

document.addEventListener('DOMContentLoaded', () => {
  // Initial state: show intro unless localStorage.introPlayed === "1".
  let introPlayed = '0';
  try {
    introPlayed = localStorage.getItem('introPlayed') || '0';
  } catch (e) {
    introPlayed = '0';
  }
  state.currentScreen = introPlayed === '1' ? 'landing' : 'intro';
  renderCurrentScreen();
});

window.addEventListener('resize', resizeCanvas);

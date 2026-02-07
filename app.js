document.addEventListener("DOMContentLoaded", () => {
  // ================= CONFIG =================
  const YOUR_NAME = "Gibby";
  const HER_NAME  = "Kutta";

  const BIRTH_YEAR = "1997";
  const EMOJIS = ["💘","🌙","🎬","✨"];
  const TARGET_MONTH = 1; // Feb (0=Jan)
  const TARGET_DAY = 14;

  // ================= SAFE DOM HELPERS =================
  const $ = (id) => document.getElementById(id);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));
  const on = (el, ev, fn, opts) => { if (el) el.addEventListener(ev, fn, opts); };

  // ================= ELEMENTS =================
  const clueFloatLayer = $("clueFloatLayer");
  const globalLoveLayer = $("globalLoveLayer");

  // Audio
  const audioGate = $("audioGate");
  const btnEnableAudio = $("btnEnableAudio");
  const bgMusic = $("bgMusic");
  const voicemail = $("voicemail");
  const scratchSfx = $("scratchSfx");
  const btnMute = $("btnMute");
  const btnRestart = $("btnRestart");

  const songBtns = $$(".songBtn");

  // HUD
  const hudKeys = $("hudKeys");
  const progressFill = $("progressFill");
  const hudCountdown = $("hudCountdown");
  const heroCountdown = $("heroCountdown");

  // Key popup
  const keyPopup = $("keyPopup");
  const keyPopupMsg = $("keyPopupMsg");
  const keyPopupEmoji = $("keyPopupEmoji");
  const btnKeyContinue = $("btnKeyContinue");

  // Intro
  const btnBegin = $("btnBegin");

  // Countdown love behind card
  const countLoveLayer = $("countLoveLayer");

  // Call
  const callName = $("callName");
  const callSub = $("callSub");
  const callTime = $("callTime");
  const answerArea = $("answerArea");
  const btnIgnoreCall = $("btnIgnoreCall");
  const vmBox = $("vmBox");
  const vmText = $("vmText");
  const btnPlayVM = $("btnPlayVM");
  const btnStopVM = $("btnStopVM");
  const btnReplayVM = $("btnReplayVM");
  const btnCallAgain = $("btnCallAgain");
  const btnSkipToChat = $$("#btnSkipToChat");
  const answerSlider = $("answerSlider");
  const answerKnob = $("answerKnob");

  // Chat
  const chatBox = $("chatBox");
  const btnChatContinue = $("btnChatContinue");
  const btnChatGiveUp = $("btnChatGiveUp");

  // GAME 1
  const puzzleGrid = $("puzzleGrid");
  const puzzleCorrect = $("puzzleCorrect");
  const btnPuzzleShuffle = $("btnPuzzleShuffle");
  const btnPuzzleGiveUp = $("btnPuzzleGiveUp");

  // Scratch
  const btnScratchContinue = $("btnScratchContinue");
  const btnScratchGiveUp = $("btnScratchGiveUp");

  // KBC
  const kbcBox = $("kbcBox");
  const btnKbcGiveUp = $("btnKbcGiveUp");

  // Emoji game
  const emojiSlotsBig = $("emojiSlotsBig");
  const emojiPaletteBig = $("emojiPaletteBig");
  const btnEmojiBackBig = $("btnEmojiBackBig");
  const btnEmojiClearBig = $("btnEmojiClearBig");
  const btnEmojiHint = $("btnEmojiHint");
  const btnEmojiGiveUp = $("btnEmojiGiveUp");
  const btnEmojiContinue = $("btnEmojiContinue");
  const emojiMsg = $("emojiMsg");

  // Vault
  const keyTray = $("keyTray");
  const slots = $("slots");
  const btnVaultHint = $("btnVaultHint");
  const yearCode = $("yearCode");
  const btnVaultUnlock = $("btnVaultUnlock");
  const vaultMsg = $("vaultMsg");
  const btnVaultGiveUp = $("btnVaultGiveUp");

  // Final
  const btnYes = $("btnYes");
  const btnNo = $("btnNo");
  const finalBox = $("finalBox");

  // Letter
  const btnOpenLetter = $("btnOpenLetter");
  const paperWrap = $("paperWrap");
  const letterText = $("letterText");
  const btnLetterContinue = $("btnLetterContinue");

  // Selection
  const locGrid = $("locGrid");
  const giftGrid = $("giftGrid");
  const locMsg = $("locMsg");
  const basketText = $("basketText");
  const btnFinish = $("btnFinish");

  // Toronto dinner
  const dinnerGrid = $("dinnerGrid");
  const dinnerPickText = $("dinnerPickText");
  const btnDinnerContinue = $("btnDinnerContinue");
  const dinnerMsg = $("dinnerMsg");

  // End
  const endMsg = $("endMsg");

  // ================= SCENES =================
  const ORDER = [
    "sceneIntro","sceneCall","sceneChat","sceneMemory","sceneScratch",
    "sceneKBC","sceneEmoji","sceneVault","sceneFinal","sceneLetter","sceneLocation","sceneToronto","sceneEnd"
  ];

  const scenes = {};
  ORDER.forEach(id => {
    const el = $(id);
    if (el) scenes[id] = el;
  });

  // ================= KEYS =================
  const KEY_COLORS = [
    { keyNum: 1, name: "pink", label: "PINK", emoji: EMOJIS[0] },
    { keyNum: 2, name: "mint", label: "MINT", emoji: EMOJIS[1] },
    { keyNum: 3, name: "gold", label: "GOLD", emoji: EMOJIS[2] },
    { keyNum: 4, name: "blue", label: "BLUE", emoji: EMOJIS[3] },
  ];

  // ================= STATE =================
  const S = {
    audioEnabled:false,
    muted:false,
    chosenSong:"assets/1.mp3",

    keys:0,
    keyEmojis:[],
    nextSceneAfterPopup:null,
    step:0,

    ringTimer:null,
    callDeclined:false,

    scratchDone:Array(6).fill(false),

    kbcIndex:0,

    placedKeys:{},
    emojiPick:[],

    chosenPlan:null,
    gifts: new Set(),
    chosenDinner:null,

    puzzleSel:null,
    puzzleTiles:[],

    scratchCtx:null,
    scratchOsc:null,

    noMoves:0,
  };

  // ================= HELPERS =================
  const wait = (ms) => new Promise(r => setTimeout(r, ms));

  const shuffle = (arr) => {
    const a = arr.slice();
    for (let i=a.length-1;i>0;i--){
      const j = Math.floor(Math.random()*(i+1));
      [a[i],a[j]] = [a[j],a[i]];
    }
    return a;
  };

  const safeClass = (el, action, cls) => {
    if (!el) return;
    if (action === "add") el.classList.add(cls);
    if (action === "remove") el.classList.remove(cls);
    if (action === "toggle") el.classList.toggle(cls);
  };

  const updateHUD = () => {
    if (hudKeys) hudKeys.textContent = String(S.keys);
    if (progressFill) {
      const pct = Math.round((S.step/(ORDER.length-1))*100);
      progressFill.style.width = `${pct}%`;
    }
  };

  const showScene = (id) => {
    Object.values(scenes).forEach(s => safeClass(s, "remove", "active"));
    if (scenes[id]) safeClass(scenes[id], "add", "active");

    S.step = Math.max(0, ORDER.indexOf(id));
    updateHUD();

    if (id === "sceneCall") resetCallUI();
    if (id === "sceneChat") runChat();
    if (id === "sceneMemory") initPuzzle();
    if (id === "sceneScratch") initScratchAll();
    if (id === "sceneKBC") initKBC();
    if (id === "sceneEmoji") initEmojiGame();
    if (id === "sceneVault") initVault();
    if (id === "sceneFinal") initFinal();
    if (id === "sceneLetter") initLetter();
    if (id === "sceneLocation") initLocations();
    if (id === "sceneToronto") initTorontoDinner();
  };

  const spawnClueFloat = (emoji) => {
    if (!clueFloatLayer) return;
    const el = document.createElement("div");
    el.className = "clueFloat";
    el.textContent = emoji || "✨";
    clueFloatLayer.innerHTML = "";
    clueFloatLayer.appendChild(el);
    setTimeout(() => el.remove(), 2300);
  };

  const openKeyPopup = (keyNumber, emoji, message, nextScene) => {
    S.keys = Math.max(S.keys, keyNumber);
    if (emoji) S.keyEmojis.push(emoji);

    if (keyPopupEmoji) keyPopupEmoji.textContent = emoji || "🗝️";
    if (keyPopupMsg) keyPopupMsg.textContent = message || `Key #${keyNumber} unlocked!`;
    S.nextSceneAfterPopup = nextScene;

    safeClass(keyPopup, "add", "show");
    updateHUD();

    if (emoji) spawnClueFloat(emoji);
  };

  on(btnKeyContinue, "click", () => {
    safeClass(keyPopup, "remove", "show");
    if (S.nextSceneAfterPopup) showScene(S.nextSceneAfterPopup);
  });

  // ================= GLOBAL LOVE FX =================
  function spawnGlobalLove(){
    if (!globalLoveLayer) return;
    const el = document.createElement("div");
    el.className = "globalLove";

    const symbols = ["💘","💖","💕","💗","❤️","✨"];
    el.textContent = symbols[Math.floor(Math.random()*symbols.length)];

    const x = Math.random() * 100;
    const dur = 5 + Math.random()*4;
    const drift = (-60 + Math.random()*120).toFixed(0) + "px";
    const rot = (-30 + Math.random()*60).toFixed(0) + "deg";

    el.style.left = x + "vw";
    el.style.setProperty("--dur", dur + "s");
    el.style.setProperty("--drift", drift);
    el.style.setProperty("--rot", rot);

    globalLoveLayer.appendChild(el);
    setTimeout(()=> el.remove(), dur*1000 + 300);
  }

  setInterval(spawnGlobalLove, 420);
  for (let i=0;i<10;i++) setTimeout(spawnGlobalLove, i*120);

  // ================= COUNTDOWN LOVE FX =================
  function spawnCountLove(){
    if (!countLoveLayer) return;
    const el = document.createElement("div");
    el.className = "loveFloat";
    const symbols = ["💘","💖","💕","💗","❤️","✨"];
    el.textContent = symbols[Math.floor(Math.random()*symbols.length)];

    const x = 8 + Math.random() * 84;
    const dur = 3.6 + Math.random() * 2.2;
    const rot = (-18 + Math.random() * 36).toFixed(1) + "deg";

    el.style.left = x + "%";
    el.style.setProperty("--dur", dur + "s");
    el.style.setProperty("--rot", rot);

    countLoveLayer.appendChild(el);
    setTimeout(() => el.remove(), (dur * 1000) + 200);
  }

  setInterval(spawnCountLove, 520);
  for (let i=0;i<6;i++) setTimeout(spawnCountLove, i*180);

  // ================= COUNTDOWN =================
  const getTarget = () => {
    const now = new Date();
    let t = new Date(now.getFullYear(), TARGET_MONTH, TARGET_DAY, 0,0,0);
    if (now > t) t = new Date(now.getFullYear()+1, TARGET_MONTH, TARGET_DAY, 0,0,0);
    return t;
  };

  const tickCountdown = () => {
    const now = new Date();
    const t = getTarget();
    const s = Math.max(0, Math.floor((t - now)/1000));
    const d = Math.floor(s/86400);
    const h = Math.floor((s%86400)/3600);
    const m = Math.floor((s%3600)/60);
    const sec = s%60;
    const text = `${d}d ${String(h).padStart(2,"0")}h ${String(m).padStart(2,"0")}m ${String(sec).padStart(2,"0")}s`;
    if (heroCountdown) heroCountdown.textContent = text;
    if (hudCountdown) hudCountdown.textContent = text;
  };
  setInterval(tickCountdown, 250);
  tickCountdown();

  // ================= SONG PICKER + AUDIO =================
  const previewAudio = new Audio();
  previewAudio.loop = true;
  previewAudio.volume = 0.25;

  function setActiveSongBtn(btn){
    songBtns.forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
  }

  function stopPreview(){
    try { previewAudio.pause(); previewAudio.currentTime = 0; } catch {}
  }

  function tryPreview(src){
    try {
      previewAudio.src = src;
      previewAudio.currentTime = 0;
      previewAudio.play().catch(()=>{});
    } catch {}
  }

  songBtns.forEach(btn => {
    const src = btn.dataset.song;

    on(btn, "mouseenter", () => {
      if (S.audioEnabled) return;
      stopPreview();
      tryPreview(src);
    });

    on(btn, "mouseleave", () => {
      if (S.audioEnabled) return;
      stopPreview();
    });

    on(btn, "click", async () => {
      S.chosenSong = src;
      setActiveSongBtn(btn);

      // ✅ If audio enabled, switch bg music immediately
      if (S.audioEnabled && !S.muted && bgMusic) {
        try {
          bgMusic.pause();
          bgMusic.src = S.chosenSong;
          bgMusic.load();
          bgMusic.volume = 0.22;
          await bgMusic.play();
        } catch {}
      } else {
        // preview if not enabled yet (may still be blocked by autoplay)
        stopPreview();
        tryPreview(src);
        setTimeout(() => stopPreview(), 900);
      }
    });
  });

  if (voicemail) {
    on(voicemail, "error", () => {
      try {
        voicemail.src = "assets/1.mp3";
        voicemail.load();
      } catch {}
    });
  }

  on(btnEnableAudio, "click", async () => {
    S.audioEnabled = true;
    stopPreview();

    // ✅ Must start audio from this user click (autoplay rule)
    try {
      if (bgMusic) {
        bgMusic.pause();
        bgMusic.src = S.chosenSong;
        bgMusic.load();
        bgMusic.volume = 0.22;
        await bgMusic.play();
      }
    } catch {}

    safeClass(audioGate, "remove", "active");
  });

  on(btnRestart, "click", () => location.reload());

  on(btnMute, "click", () => {
    S.muted = !S.muted;
    if (btnMute) btnMute.textContent = S.muted ? "🔇 Muted" : "🔊 Sound";
    if (S.muted) {
      try { bgMusic?.pause(); } catch {}
      stopScratchSound();
    } else if (S.audioEnabled) {
      try { bgMusic?.play().catch(()=>{}); } catch {}
    }
  });

  // ================= INTRO =================
  on(btnBegin, "click", () => showScene("sceneCall"));

  // ================= CALL =================
  const updateCallTime = () => {
    if (!callTime) return;
    const now = new Date();
    let h = now.getHours();
    let m = String(now.getMinutes()).padStart(2,"0");
    h = h % 12; if (h === 0) h = 12;
    callTime.textContent = `${h}:${m}`;
  };
  setInterval(updateCallTime, 5000);
  updateCallTime();

  const stopRinging = () => {
    if (S.ringTimer) { clearInterval(S.ringTimer); S.ringTimer = null; }
    try { if (!S.muted && bgMusic) bgMusic.volume = 0.22; } catch {}
  };

  const startRinging = () => {
    stopRinging();
    try { if (!S.muted && bgMusic) bgMusic.volume = 0.06; } catch {}

    S.ringTimer = setInterval(() => {
      if (!S.audioEnabled || S.muted) return;

      try {
        const a = new (window.AudioContext || window.webkitAudioContext)();
        const o = a.createOscillator();
        const g = a.createGain();
        o.frequency.value = 523;
        g.gain.value = 0.05;
        o.connect(g); g.connect(a.destination);
        o.start();
        setTimeout(()=>{ o.stop(); a.close(); }, 120);
      } catch {}

      try { navigator.vibrate?.(12); } catch {}
    }, 820);
  };

  const stopVM = () => {
    try {
      voicemail?.pause();
      if (voicemail) voicemail.currentTime = 0;
    } catch {}
    try { if (!S.muted && bgMusic) bgMusic.volume = 0.22; } catch {}
  };

  const resetCallUI = () => {
    S.callDeclined = false;

    if (callName) callName.textContent = YOUR_NAME;
    if (callSub) callSub.textContent = "incoming call…";

    if (answerArea) answerArea.style.display = "flex";
    safeClass(vmBox, "remove", "show");
    stopVM();
    startRinging();

    if (answerKnob) answerKnob.style.left = "6px";
  };

  let draggingCall = false, startX = 0, knobStart = 0;

  on(answerKnob, "pointerdown", (e) => {
    if (S.callDeclined) return;
    if (!answerKnob) return;
    draggingCall = true;
    answerKnob.setPointerCapture(e.pointerId);
    startX = e.clientX;
    knobStart = parseFloat(getComputedStyle(answerKnob).left) || 6;
  });

  on(window, "pointermove", (e) => {
    if (!draggingCall) return;
    if (!answerSlider || !answerKnob) return;

    const rect = answerSlider.getBoundingClientRect();
    const maxLeft = rect.width - 6 - 44;
    const dx = e.clientX - startX;
    let left = Math.max(6, Math.min(maxLeft, knobStart + dx));
    answerKnob.style.left = left + "px";

    if (left >= maxLeft - 2) {
      draggingCall = false;
      stopRinging();
      stopVM();
      showScene("sceneChat");
    }
  });

  on(window, "pointerup", () => { draggingCall = false; });

  on(btnIgnoreCall, "click", () => {
    S.callDeclined = true;
    stopRinging();

    if (answerArea) answerArea.style.display = "none";
    safeClass(vmBox, "add", "show");
    if (callSub) callSub.textContent = "declined… okay 😭 voicemail time.";
    if (vmText) vmText.textContent = "Play it… it’s dramatic 😂";
  });

  on(btnPlayVM, "click", async () => {
    try {
      if (!S.muted && bgMusic) bgMusic.volume = 0.05;
      if (voicemail) {
        voicemail.volume = 1.0;
        await voicemail.play();
      }
      if (vmText) vmText.textContent = "Replay it… or call again 😂";
    } catch {}
  });

  on(btnStopVM, "click", () => stopVM());

  on(btnReplayVM, "click", async () => {
    try {
      if (voicemail) {
        voicemail.currentTime = 0;
        await voicemail.play();
      }
    } catch {}
  });

  on(voicemail, "ended", () => { try { if (!S.muted && bgMusic) bgMusic.volume = 0.22; } catch {} });

  on(btnCallAgain, "click", () => {
    stopVM();
    safeClass(vmBox, "remove", "show");
    if (answerArea) answerArea.style.display = "flex";
    if (callSub) callSub.textContent = "incoming call… (again 😭📞)";
    S.callDeclined = false;
    if (answerKnob) answerKnob.style.left = "6px";
    startRinging();
  });

  btnSkipToChat.forEach(b => on(b, "click", () => {
    stopVM();
    stopRinging();
    showScene("sceneChat");
  }));

  // ================= CHAT =================
  const addBubble = (who, text, typing=false) => {
    if (!chatBox) return null;

    const row = document.createElement("div");
    row.className = "bubbleRow " + (who === "me" ? "me" : "her");

    if (who === "her") {
      const av = document.createElement("img");
      av.className = "miniAv";
      av.src = "assets/kutta.jpg";
      row.appendChild(av);
    }

    const bubble = document.createElement("div");
    bubble.className = "bubble " + (who === "me" ? "me" : "her");
    bubble.innerHTML = typing
      ? `<span class="typingDots"><span class="dot"></span><span class="dot"></span><span class="dot"></span></span>`
      : "";
    if (!typing) bubble.textContent = text;
    row.appendChild(bubble);

    if (who === "me") {
      const av = document.createElement("img");
      av.className = "miniAv";
      av.src = "assets/gibby.jpg";
      row.appendChild(av);
    }

    chatBox.appendChild(row);
    while (chatBox.children.length > 4) chatBox.removeChild(chatBox.firstChild);
    return bubble;
  };

  const runChat = async () => {
    if (!chatBox) return;
    chatBox.innerHTML = "";
    if (btnChatContinue) btnChatContinue.disabled = true;

    const lines = [
      {who:"me",  t:`Hey ${HER_NAME}…`},
      {who:"her", t:`Hi 😌`},
      {who:"me",  t:`I made a mission for you chellamooi.`},
      {who:"her", t:`A mission? 👀`},
      {who:"me",  t:`Yeah a simple game`},
      {who:"her", t:`Okay… what do I do?`},
      {who:"me",  t:`Win the games, collect keys… and remember the emojis okay kutta?.`},
      {who:"her", t:`chellamooi what if I mess up?`},
      {who:"me",  t:`Dw. I added an “I give up” option, and no I won’t judge you kutta.`},
    ];

    for (const line of lines) {
      const bub = addBubble(line.who, "", true);
      await wait(1050);
      if (bub) bub.textContent = line.t;
      await wait(1050);
    }
    if (btnChatContinue) btnChatContinue.disabled = false;
  };

  on(btnChatContinue, "click", () => showScene("sceneMemory"));
  on(btnChatGiveUp, "click", () => showScene("sceneMemory"));

  // ================= GAME 1: PHOTO SCRAMBLE =================
  const PUZZLE_IMAGE = "assets/together.jpg";
  const PUZZLE_SIZE = 3;

  function initPuzzle(){
    if (!puzzleGrid || !puzzleCorrect) return;

    S.puzzleSel = null;
    puzzleGrid.innerHTML = "";
    puzzleCorrect.textContent = "0";

    const pieces = Array.from({length: PUZZLE_SIZE * PUZZLE_SIZE}, (_, idx) => ({ pieceIdx: idx }));
    let shuffled = shuffle(pieces);
    if (isSolved(shuffled)) shuffled = shuffle(pieces);

    S.puzzleTiles = shuffled;

    S.puzzleTiles.forEach((tile, posIdx) => {
      const d = document.createElement("div");
      d.className = "pTile";
      d.draggable = true;
      d.dataset.pos = String(posIdx);

      applyPieceBackground(d, tile.pieceIdx);

      on(d, "click", () => handlePuzzleTap(d));
      on(d, "dragstart", (e) => e.dataTransfer.setData("text/plain", d.dataset.pos));
      on(d, "dragover", (e) => e.preventDefault());
      on(d, "drop", (e) => {
        e.preventDefault();
        const fromPos = parseInt(e.dataTransfer.getData("text/plain"), 10);
        const toPos = parseInt(d.dataset.pos, 10);
        swapPuzzle(fromPos, toPos);
      });

      puzzleGrid.appendChild(d);
    });

    updatePuzzleScore();
  }

  function applyPieceBackground(tileEl, pieceIdx){
    tileEl.style.backgroundImage = `url("${PUZZLE_IMAGE}")`;
    const row = Math.floor(pieceIdx / PUZZLE_SIZE);
    const col = pieceIdx % PUZZLE_SIZE;
    const x = (col / (PUZZLE_SIZE - 1)) * 100;
    const y = (row / (PUZZLE_SIZE - 1)) * 100;
    tileEl.style.backgroundPosition = `${x}% ${y}%`;
  }

  function handlePuzzleTap(tileEl){
    const pos = parseInt(tileEl.dataset.pos, 10);
    if (S.puzzleSel === null){
      S.puzzleSel = pos;
      tileEl.classList.add("selected");
      return;
    }
    const from = S.puzzleSel;
    const to = pos;
    clearPuzzleSelection();
    swapPuzzle(from, to);
  }

  function clearPuzzleSelection(){
    S.puzzleSel = null;
    puzzleGrid?.querySelectorAll(".pTile").forEach(t => t.classList.remove("selected"));
  }

  function swapPuzzle(a, b){
    if (a === b) return;
    const tmp = S.puzzleTiles[a];
    S.puzzleTiles[a] = S.puzzleTiles[b];
    S.puzzleTiles[b] = tmp;

    puzzleGrid?.querySelectorAll(".pTile").forEach((tileEl, idx) => {
      applyPieceBackground(tileEl, S.puzzleTiles[idx].pieceIdx);
    });

    updatePuzzleScore();
  }

  function isSolved(arr){
    return arr.every((t, idx) => t.pieceIdx === idx);
  }

  function updatePuzzleScore(){
    if (!puzzleGrid || !puzzleCorrect) return;

    let correctCount = 0;
    puzzleGrid.querySelectorAll(".pTile").forEach((tileEl, idx) => {
      const ok = (S.puzzleTiles[idx].pieceIdx === idx);
      tileEl.classList.toggle("good", ok);
      if (ok) correctCount++;
    });
    puzzleCorrect.textContent = String(correctCount);

    if (correctCount === PUZZLE_SIZE * PUZZLE_SIZE){
      openKeyPopup(
        1, KEY_COLORS[0].emoji,
        `Key #1 unlocked! (${KEY_COLORS[0].label} key) 💘`,
        "sceneScratch"
      );
    }
  }

  on(btnPuzzleShuffle, "click", () => initPuzzle());
  on(btnPuzzleGiveUp, "click", () => {
    openKeyPopup(1, KEY_COLORS[0].emoji, `Fine… I’ll give you Key #1 😭 (${KEY_COLORS[0].label})`, "sceneScratch");
  });

  // ================= SCRATCH LETTERS =================
  const SCRATCH_TARGET = 55;
  const BRUSH_RADIUS = 22;

  const scratchStates = [
    { topId:"top1", baseId:"base1", pctId:"pct1", idx:0 },
    { topId:"top2", baseId:"base2", pctId:"pct2", idx:1 },
    { topId:"top3", baseId:"base3", pctId:"pct3", idx:2 },
    { topId:"top4", baseId:"base4", pctId:"pct4", idx:3 },
    { topId:"top5", baseId:"base5", pctId:"pct5", idx:4 },
    { topId:"top6", baseId:"base6", pctId:"pct6", idx:5 }
  ];

  const LETTERS = [
    { title:"If you miss me…", body:
`Close your eyes and imagine I’m right next to you.
Breathe slow.
You’re not alone, ${HER_NAME}.
Even in the quiet… I’m with you.` },

    { title:"If you feel sad…", body:
`Sad days don’t last, kutta.
But my love does.( not cringe)
You’re precious.
You’re strong.
And I’m proud of you.` },

    { title:"If you feel anxious…", body:
`5 things you see.4 you touch.
3 you hear.2 you smell.
1 you taste. Then remember: ${YOUR_NAME} believes in you.` },

    { title:"If you feel happy…", body:
`I want to be the reason your smile stays.
Save this moment.
I’m celebrating you… always.` },

    { title:"If you feel excited…", body:
`I love your energy.
I love your sparkle.
Keep going. I’m clapping for you from the front row.` },

    { title:"If you feel overwhelmed…", body:
`Pause.
Drink water.
One step at a time.
You don’t have to carry everything alone.
I’m here.` },
  ];

  function resizeCanvasToBox(canvas) {
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.max(1, Math.floor(rect.width * dpr));
    canvas.height = Math.max(1, Math.floor(rect.height * dpr));
    const ctx = canvas.getContext("2d");
    ctx.setTransform(1,0,0,1,0,0);
    ctx.scale(dpr, dpr);
  }

  function wrapText(ctx, text, x, y, maxWidth, lineHeight, maxY) {
    const lines = text.split("\n");
    for (const line of lines) {
      const words = line.split(" ");
      let cur = "";

      for (let n = 0; n < words.length; n++) {
        const test = cur + words[n] + " ";
        if (ctx.measureText(test).width > maxWidth && n > 0) {
          if (maxY && y > maxY) return;
          ctx.fillText(cur.trim(), x, y);
          cur = words[n] + " ";
          y += lineHeight;
        } else {
          cur = test;
        }
      }

      if (maxY && y > maxY) return;
      ctx.fillText(cur.trim(), x, y);
      y += lineHeight;
    }
  }

  function drawLetter(baseCanvas, title, body) {
    if (!baseCanvas) return;
    const ctx = baseCanvas.getContext("2d");
    const rect = baseCanvas.getBoundingClientRect();
    const w = rect.width, h = rect.height;

    ctx.clearRect(0,0,w,h);

    const g = ctx.createLinearGradient(0,0,w,h);
    g.addColorStop(0, "#f5e9cf");
    g.addColorStop(1, "#e7d1aa");
    ctx.fillStyle = g;
    ctx.fillRect(0,0,w,h);

    ctx.globalAlpha = 0.07;
    ctx.fillStyle = "#000";
    for (let i=0;i<260;i++) ctx.fillRect(Math.random()*w, Math.random()*h, 1, 1);
    ctx.globalAlpha = 1;

    ctx.strokeStyle = "rgba(0,0,0,0.12)";
    ctx.lineWidth = 2;
    ctx.strokeRect(8, 8, w-16, h-16);

    ctx.fillStyle = "#2a1d12";
    ctx.font = "900 16px ui-sans-serif, system-ui";
    ctx.fillText(title, 16, 28);

    ctx.font = "800 13px ui-sans-serif, system-ui";

    const footerSpace = 28;
    const maxBodyY = h - footerSpace;
    wrapText(ctx, body, 16, 54, w - 32, 18, maxBodyY);

    ctx.font = "900 12px ui-sans-serif, system-ui";
    ctx.fillText(`— ${YOUR_NAME} 💌`, 16, h - 12);
  }

  function paintScratchLayer(topCanvas) {
    if (!topCanvas) return;
    const ctx = topCanvas.getContext("2d");
    const rect = topCanvas.getBoundingClientRect();
    const w = rect.width, h = rect.height;

    ctx.globalCompositeOperation = "source-over";
    ctx.clearRect(0,0,w,h);

    const g = ctx.createLinearGradient(0,0,w,h);
    g.addColorStop(0, "rgba(230,230,230,0.97)");
    g.addColorStop(1, "rgba(120,120,120,0.97)");
    ctx.fillStyle = g;
    ctx.fillRect(0,0,w,h);

    ctx.globalAlpha = 0.12;
    ctx.fillStyle = "#000";
    ctx.fillRect(0,0,w,h);
    ctx.globalAlpha = 1;

    ctx.fillStyle = "rgba(255,255,255,0.82)";
    ctx.font = "900 14px ui-sans-serif, system-ui";
    ctx.fillText("Scratch to reveal ✨", 16, 26);
  }

  // ✅ Fixed: calculate percent using the actual canvas pixel size
  function calcPercent(topCanvas) {
    if (!topCanvas) return 0;
    const ctx = topCanvas.getContext("2d");
    const w = topCanvas.width;
    const h = topCanvas.height;
    const img = ctx.getImageData(0,0,w,h).data;

    let cleared = 0;
    let sampled = 0;
    const step = 10;

    for (let y=0; y<h; y+=step) {
      for (let x=0; x<w; x+=step) {
        const i = (y*w + x) * 4 + 3;
        sampled++;
        if (img[i] < 10) cleared++;
      }
    }
    return Math.round((cleared / Math.max(1, sampled)) * 100);
  }

  function startScratchSound(){
    if (!S.audioEnabled || S.muted) return;

    const src = scratchSfx?.querySelector("source")?.getAttribute("src");
    if (src && scratchSfx) {
      try {
        scratchSfx.loop = true;
        scratchSfx.volume = 0.22;
        scratchSfx.play().catch(()=>{});
        return;
      } catch {}
    }

    try{
      if (!S.scratchCtx) S.scratchCtx = new (window.AudioContext || window.webkitAudioContext)();
      const ctx = S.scratchCtx;

      const bufferSize = Math.floor(ctx.sampleRate * 0.25);
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i=0;i<bufferSize;i++){
        data[i] = (Math.random()*2-1) * 0.2;
      }

      const srcNode = ctx.createBufferSource();
      srcNode.buffer = buffer;
      srcNode.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = 900;

      const gain = ctx.createGain();
      gain.gain.value = 0.05;

      srcNode.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      srcNode.start();
      S.scratchOsc = { src: srcNode };
    }catch{}
  }

  function stopScratchSound(){
    try{
      scratchSfx?.pause();
      if (scratchSfx) scratchSfx.currentTime = 0;
    }catch{}

    try{
      if (S.scratchOsc?.src){
        S.scratchOsc.src.stop();
        S.scratchOsc = null;
      }
    }catch{}
  }

  function attachScratch(topCanvas, pctEl, idx) {
    if (!topCanvas || !pctEl) return;
    const ctx = topCanvas.getContext("2d");
    let scratching = false;
    let lastCheck = 0;

    function eraseAt(clientX, clientY) {
      const rect = topCanvas.getBoundingClientRect();
      const x = (clientX - rect.left);
      const y = (clientY - rect.top);

      ctx.globalCompositeOperation = "destination-out";
      ctx.beginPath();
      ctx.arc(x, y, BRUSH_RADIUS, 0, Math.PI*2);
      ctx.fill();
      ctx.globalCompositeOperation = "source-over";
    }

    function forceUpdatePct() {
      const pct = calcPercent(topCanvas);
      pctEl.textContent = `${pct}%`;
      if (pct >= SCRATCH_TARGET) {
        S.scratchDone[idx] = true;
        checkScratchWin();
      }
    }

    function throttledUpdate() {
      const now = performance.now();
      if (now - lastCheck < 120) return;
      lastCheck = now;
      forceUpdatePct();
    }

    topCanvas.onpointerdown = (e) => {
      scratching = true;
      topCanvas.setPointerCapture(e.pointerId);
      startScratchSound();
      eraseAt(e.clientX, e.clientY);
      forceUpdatePct();
    };
    topCanvas.onpointermove = (e) => {
      if (!scratching) return;
      eraseAt(e.clientX, e.clientY);
      throttledUpdate();
    };
    topCanvas.onpointerup = () => {
      scratching = false;
      stopScratchSound();
      forceUpdatePct();
    };
    topCanvas.onpointercancel = () => {
      scratching = false;
      stopScratchSound();
      forceUpdatePct();
    };

    pctEl.textContent = "0%";
  }

  function initScratchAll() {
    stopScratchSound();
    S.scratchDone = Array(6).fill(false);
    if (btnScratchContinue) btnScratchContinue.disabled = true;

    scratchStates.forEach((s, i) => {
      const base = $(s.baseId);
      const top  = $(s.topId);
      const pctEl = $(s.pctId);
      if (!base || !top || !pctEl) return;

      resizeCanvasToBox(base);
      resizeCanvasToBox(top);

      drawLetter(base, LETTERS[i].title, LETTERS[i].body);
      paintScratchLayer(top);

      attachScratch(top, pctEl, i);
    });

    checkScratchWin();
  }

  function checkScratchWin() {
    if (S.scratchDone.every(Boolean)) {
      if (btnScratchContinue) btnScratchContinue.disabled = false;
    }
  }

  on(btnScratchContinue, "click", () => {
    openKeyPopup(
      2, KEY_COLORS[1].emoji,
      `Key #2 unlocked! (${KEY_COLORS[1].label} key) 🌙`,
      "sceneKBC"
    );
  });

  on(btnScratchGiveUp, "click", () => {
    openKeyPopup(
      2, KEY_COLORS[1].emoji,
      `You gave up… 😭 okay Key #2 is yours anyway (${KEY_COLORS[1].label}) 🌙`,
      "sceneKBC"
    );
  });

  // ================= KBC =================
  const KBC_QUESTIONS = [
    { q: "When did Gibby actually propose to you?", a: "Aug 11, 2025",
      opts: ["Aug 11, 2025", "Yesterday at the Library", "During a gym session", "Aug 12, 2025"] },
    { q: "What’s Gibby’s favorite color?", a: "Blue",
      opts: ["Blue", "Transparent", "Brown", "I hate colours"] },
    { q: "What’s Gibby’s favorite food?", a: "amma made cutlet mmm",
      opts: ["amma made cutlet mmm", "puttu irachi kari", "Korean bbq", "Buk chang dao"] },
  ];

  function initKBC() {
    S.kbcIndex = 0;
    renderKBC();
  }

  function renderKBC() {
    if (!kbcBox) return;

    const cur = KBC_QUESTIONS[S.kbcIndex];
    if (!cur) {
      openKeyPopup(3, KEY_COLORS[2].emoji, `Key #3 unlocked! (${KEY_COLORS[2].label} key) 🎬`, "sceneEmoji");
      return;
    }

    const opts = shuffle(cur.opts);
    const letters = ["A","B","C","D"];

    const colors = [
      "linear-gradient(180deg, rgba(255,63,134,.16), rgba(0,0,0,.22))",
      "linear-gradient(180deg, rgba(46,224,176,.14), rgba(0,0,0,.22))",
      "linear-gradient(180deg, rgba(255,210,125,.12), rgba(0,0,0,.22))",
      "linear-gradient(180deg, rgba(140,160,255,.12), rgba(0,0,0,.22))"
    ];

    kbcBox.innerHTML = `
      <div class="kbcQ">Q${S.kbcIndex+1}. ${cur.q}</div>
      <div class="kbcOpts">
        ${opts.map((o, idx) => `
          <div class="kbcOpt" data-opt="${encodeURIComponent(o)}" style="background:${colors[idx]};">
            <div class="optBadge">${letters[idx]}</div>
            <div class="optText">${o}</div>
          </div>
        `).join("")}
      </div>
      <div class="kbcMsg" id="kbcMsg">Choose wisely 😌</div>
    `;

    const msg = $("kbcMsg");

    kbcBox.querySelectorAll(".kbcOpt").forEach(el => {
      on(el, "click", async () => {
        const chosen = decodeURIComponent(el.dataset.opt || "");
        if (!msg) return;

        if (chosen === cur.a) {
          msg.textContent = "Correct 😭💘 okay okay… next one.";
          el.classList.remove("bad");
          el.classList.add("good");
          await wait(1200);
          S.kbcIndex++;
          renderKBC();
        } else {
          msg.textContent = "Wrong 😭 Try again…";
          el.classList.remove("good");
          el.classList.add("bad");
        }
      });
    });
  }

  on(btnKbcGiveUp, "click", () => {
    openKeyPopup(3, KEY_COLORS[2].emoji, `You gave up… 💀 fine Key #3 is yours (${KEY_COLORS[2].label}) 🎬`, "sceneEmoji");
  });

  // ================= EMOJI ORDER GAME =================
  function initEmojiGame(){
    if (!emojiSlotsBig || !emojiPaletteBig) return;

    S.emojiPick = [];
    if (btnEmojiContinue) btnEmojiContinue.disabled = true;
    if (emojiMsg) emojiMsg.textContent = "Fill the slots 😌";

    emojiSlotsBig.querySelectorAll(".eSlotBig").forEach(es => es.textContent = "•");
    emojiPaletteBig.innerHTML = "";

    shuffle(EMOJIS.slice()).forEach(em => {
      const b = document.createElement("button");
      b.className = "btn";
      b.type = "button";
      b.textContent = em;
      b.style.width = "58px";
      b.style.height = "44px";
      b.style.borderRadius = "14px";
      on(b, "click", () => {
        if (S.emojiPick.length >= 4) return;
        S.emojiPick.push(em);
        const idx = S.emojiPick.length - 1;
        emojiSlotsBig.querySelector(`.eSlotBig[data-eslot="${idx}"]`).textContent = em;
        checkEmojiWin();
      });
      emojiPaletteBig.appendChild(b);
    });

    if (btnEmojiBackBig) btnEmojiBackBig.onclick = () => {
      if (S.emojiPick.length === 0) return;
      const idx = S.emojiPick.length - 1;
      S.emojiPick.pop();
      emojiSlotsBig.querySelector(`.eSlotBig[data-eslot="${idx}"]`).textContent = "•";
      checkEmojiWin();
    };

    if (btnEmojiClearBig) btnEmojiClearBig.onclick = () => {
      S.emojiPick = [];
      emojiSlotsBig.querySelectorAll(".eSlotBig").forEach(es => es.textContent = "•");
      checkEmojiWin();
    };

    if (btnEmojiHint) btnEmojiHint.onclick = () => {
      const i = S.emojiPick.length;
      if (i >= 4) return;
      const next = EMOJIS[i];
      S.emojiPick.push(next);
      emojiSlotsBig.querySelector(`.eSlotBig[data-eslot="${i}"]`).textContent = next;
      if (emojiMsg) emojiMsg.textContent = `Hint used 😭 (${i+1}/4)`;
      checkEmojiWin();
    };

    if (btnEmojiGiveUp) btnEmojiGiveUp.onclick = () => {
      S.emojiPick = EMOJIS.slice();
      emojiSlotsBig.querySelectorAll(".eSlotBig").forEach((es, i) => es.textContent = EMOJIS[i]);
      if (emojiMsg) emojiMsg.textContent = "Okay okay 😭";
      if (btnEmojiContinue) btnEmojiContinue.disabled = false;
    };

    if (btnEmojiContinue) btnEmojiContinue.onclick = () => {
      openKeyPopup(4, KEY_COLORS[3].emoji, `Key #4 unlocked! (${KEY_COLORS[3].label} key) ✨`, "sceneVault");
    };
  }

  function checkEmojiWin(){
    if (!btnEmojiContinue) return;

    if (S.emojiPick.length < 4){
      btnEmojiContinue.disabled = true;
      return;
    }
    const ok = S.emojiPick.join("") === EMOJIS.join("");
    if (emojiMsg) emojiMsg.textContent = ok ? "Perfect ✅" : "Not quite 😭 Try again or use Hint.";
    btnEmojiContinue.disabled = !ok;
  }

  // ================= VAULT =================
  function initVault() {
    if (!slots || !keyTray) return;

    if (vaultMsg) vaultMsg.textContent = "Place all 4 keys 😌";
    if (yearCode) {
      yearCode.value = "";
      yearCode.disabled = true;
    }

    slots.classList.remove("slotsShow");
    slots.classList.add("slotsHidden");

    slots.querySelectorAll(".slot").forEach(slot => {
      const color = slot.dataset.slot;
      slot.classList.remove("filled","slot--pink","slot--mint","slot--gold","slot--blue");
      slot.classList.add(`slot--${color}`);
      slot.textContent = "";
    });

    keyTray.innerHTML = "";
    S.placedKeys = {};

    const colorsShuffled = shuffle(KEY_COLORS.map(k => k.name));
    colorsShuffled.forEach(colorName => {
      const meta = KEY_COLORS.find(k => k.name === colorName);
      const k = document.createElement("div");
      k.className = `key key--${colorName}`;
      k.draggable = true;
      k.dataset.key = colorName;
      k.innerHTML = `<div class="keyIcon">🗝️</div><div class="keyLabel">${meta.label}</div>`;
      on(k, "dragstart", (e) => e.dataTransfer.setData("text/plain", colorName));
      keyTray.appendChild(k);
    });

    slots.querySelectorAll(".slot").forEach(slot => {
      on(slot, "dragover", (e) => e.preventDefault());
      on(slot, "drop", (e) => {
        e.preventDefault();
        const keyColor = e.dataTransfer.getData("text/plain");
        const slotColor = slot.dataset.slot;

        if (keyColor !== slotColor) {
          if (vaultMsg) vaultMsg.textContent = `That key doesn’t fit 😭`;
          return;
        }

        S.placedKeys[slotColor] = true;
        slot.classList.add("filled");
        slot.textContent = "🗝️";
        if (vaultMsg) vaultMsg.textContent = `Nice ✅ (${slotColor.toUpperCase()})`;

        checkVaultReady();
      });
    });

    if (btnVaultHint) btnVaultHint.onclick = () => {
      slots.classList.remove("slotsHidden");
      slots.classList.add("slotsShow");
      if (vaultMsg) vaultMsg.textContent = "Hint on ✅ Match colors now 😭";
    };

    if (btnVaultUnlock) btnVaultUnlock.onclick = () => {
      if (!yearCode) return;
      if (!yearCode.disabled) {
        if (yearCode.value.trim() === BIRTH_YEAR) {
          showScene("sceneFinal");
        } else {
          if (vaultMsg) vaultMsg.textContent = "Wrong birth year 😭 try again.";
        }
      } else {
        if (vaultMsg) vaultMsg.textContent = "Not ready yet 😌 Place all keys first.";
      }
    };

    if (btnVaultGiveUp) btnVaultGiveUp.onclick = () => {
      slots.querySelectorAll(".slot").forEach(slot => {
        slot.classList.add("filled");
        slot.textContent = "🗝️";
        S.placedKeys[slot.dataset.slot] = true;
      });
      slots.classList.add("slotsShow");
      if (vaultMsg) vaultMsg.textContent = "Okay 😭 Enter birth year now.";
      if (yearCode) {
        yearCode.disabled = false;
        yearCode.focus();
      }
    };

    checkVaultReady();
  }

  function checkVaultReady() {
    const keysOk =
      S.placedKeys["pink"] &&
      S.placedKeys["mint"] &&
      S.placedKeys["gold"] &&
      S.placedKeys["blue"];

    if (yearCode) {
      if (keysOk) {
        if (vaultMsg) vaultMsg.textContent = "Nice ✅ Now enter birth year.";
        yearCode.disabled = false;
        yearCode.focus();
      } else {
        yearCode.disabled = true;
      }
    }
  }

  // ================= FINAL =================
  function initFinal() {
    S.noMoves = 0;

    if (btnNo) {
      // make sure it's absolute so it doesn't push layout
      btnNo.style.position = "absolute";
    }
    if (btnYes) {
      btnYes.style.position = "absolute";
    }

    const phrases = [
      "No 🙃",
      "Please no 😭",
      "Wait wait 😭",
      "I’ll buy chocolate 🍫",
      "I’ll give you head massage 🧼",
      "Kutta please 😭💘",
      "I’ll bring flowers 🌹",
      "I’ll cook food for you 😭",
      "Please press Yes kutta 📜"
    ];

    const moveNo = () => {
      if (!btnNo || !finalBox) return;
      S.noMoves++;
      btnNo.textContent = phrases[Math.min(phrases.length-1, S.noMoves)];

      const box = finalBox.getBoundingClientRect();
      const no = btnNo.getBoundingClientRect();

      const avoidCX = box.width / 2;
      const avoidCY = box.height / 2;
      const avoidR = 78;

      const pad = 10;
      const maxX = Math.max(pad, box.width - no.width - pad);
      const maxY = Math.max(pad, box.height - no.height - pad);

      let tries = 0;
      let x, y;

      do {
        x = pad + Math.random() * (maxX - pad);
        y = pad + Math.random() * (maxY - pad);

        const cx = x + no.width/2;
        const cy = y + no.height/2;
        const dist = Math.hypot(cx - avoidCX, cy - avoidCY);
        tries++;
        if (dist > avoidR) break;
      } while (tries < 18);

      btnNo.style.left = `${x}px`;
      btnNo.style.top  = `${y}px`;
    };

    if (btnNo) {
      btnNo.onmouseenter = moveNo;
      btnNo.onclick = moveNo;
    }
  }

  on(btnYes, "click", () => showScene("sceneLetter"));

  // ================= LETTER (FIXED) =================
  function initLetter() {
    safeClass(paperWrap, "remove", "show");
    if (btnLetterContinue) btnLetterContinue.disabled = true;

    if (letterText) {
      letterText.textContent = `Hey ${HER_NAME},

Happy Valentine’s Day.

I’m not trying to be cringe hehe; I just genuinely feel lucky to have you. You make my life calmer, funnier, and a lot more worth it. I love how you care, how you try, and how you still stay soft in a world that isn’t always soft back.

I don’t need a perfect day. I just want you. Us. More moments like this.

I’m keeping you.

Yours,
${YOUR_NAME} 💘`;
    }

    if (btnOpenLetter) btnOpenLetter.onclick = () => {
      safeClass(paperWrap, "add", "show");
      setTimeout(() => { if (btnLetterContinue) btnLetterContinue.disabled = false; }, 200);
    };

    if (btnLetterContinue) btnLetterContinue.onclick = () => showScene("sceneLocation");
  }

  // ================= LOCATIONS + GIFTS =================
  const PLANS = [
    { title:"Toronto — Dinner night + cute dress 💃🍽️", sub:"Romantic dinner + photos + dessert", city:"toronto" },
    { title:"London — Drive + movie date 🚗🎬", sub:"Drive vibes + movie + cozy moment", city:"london" },
    { title:"Port Credit — Cafe date ☕🌊", sub:"Cafe + walk by the water", city:"portcredit" }
  ];

  const GIFTS = [
    { emoji:"🌹", name:"Roses Bouquet", price:"free" },
    { emoji:"🍫", name:"Chocolate Box", price:"$1" },
    { emoji:"🧸", name:"Teddy Bear", price:"$2" },
    { emoji:"🕯️", name:"Scented Candle", price:"free" },
    { emoji:"💌", name:"Handwritten Card", price:"$500" },
    { emoji:"💎", name:"Cute Jewelry", price:"$1" },
  ];

  function updateBasketText(){
    if (!basketText) return;
    const plan = S.chosenPlan?.title || "No plan yet";
    const gifts = Array.from(S.gifts);
    const giftsText = gifts.length ? gifts.join(", ") : "No gifts yet";
    basketText.textContent = `Plan: ${plan}  •  Gifts: ${giftsText}`;
  }

  function initLocations() {
    if (!locGrid || !giftGrid) return;

    locGrid.innerHTML = "";
    giftGrid.innerHTML = "";
    if (locMsg) locMsg.textContent = "Pick a plan + gifts 💐";
    S.chosenPlan = null;
    S.gifts = new Set();
    updateBasketText();
    if (btnFinish) btnFinish.disabled = true;

    PLANS.forEach((p) => {
      const card = document.createElement("div");
      card.className = "locCard";
      card.innerHTML = `
        <div class="locTitle">${p.title}</div>
        <div class="locSub">${p.sub}</div>
      `;
      on(card, "click", () => {
        locGrid.querySelectorAll(".locCard").forEach(c => c.classList.remove("selected"));
        card.classList.add("selected");
        S.chosenPlan = p;
        if (locMsg) locMsg.textContent = `Saved ✅ Now add gifts if you want`;
        updateBasketText();
        if (btnFinish) btnFinish.disabled = !(S.chosenPlan);
      });
      locGrid.appendChild(card);
    });

    GIFTS.forEach((g) => {
      const card = document.createElement("div");
      card.className = "giftCard";
      card.innerHTML = `
        <div class="giftTop">
          <div class="giftEmoji">${g.emoji}</div>
          <div class="giftPrice">${g.price}</div>
        </div>
        <div class="giftName">${g.name}</div>
        <div class="muted">Tap to add/remove</div>
      `;

      const label = `${g.emoji} ${g.name}`;
      on(card, "click", () => {
        if (S.gifts.has(label)) {
          S.gifts.delete(label);
          card.classList.remove("selected");
        } else {
          S.gifts.add(label);
          card.classList.add("selected");
        }
        updateBasketText();
        if (btnFinish) btnFinish.disabled = !(S.chosenPlan);
      });

      giftGrid.appendChild(card);
    });

    if (btnFinish) btnFinish.onclick = () => {
      try{
        localStorage.setItem("valentine_plan", S.chosenPlan?.title || "");
        localStorage.setItem("valentine_gifts", JSON.stringify(Array.from(S.gifts)));
      }catch{}

      if (S.chosenPlan?.city === "toronto") {
        showScene("sceneToronto");
      } else {
        showScene("sceneEnd");
        if (endMsg) endMsg.textContent =
          `Alright ${HER_NAME}.\n` +
          `Get ready. We’re going.\n\n` +
          `📍 Plan:\n${S.chosenPlan?.title || "Our date"}\n\n` +
          `🎁 Gifts:\n${Array.from(S.gifts).join(", ") || "Just you. That’s enough 😌"}\n\n` +
          `Be ready. I’m picking you up on Jan 20th at 10 am.\n\n` +
          `— ${YOUR_NAME} 💘`;
      }
    };
  }

  // ================= TORONTO DINNER =================
  const TORONTO_DINNERS = [
    { name:"Alo", area:"Downtown", vibe:"Fine dining",
      website:"https://alorestaurant.com/",
      maps:"https://www.google.com/maps/search/?api=1&query=Alo%20Restaurant%20Toronto"
    },
    { name:"Scaramouche", area:"Midtown", vibe:"Views + classy",
      website:"https://scaramoucherestaurant.com/",
      maps:"https://www.google.com/maps/search/?api=1&query=Scaramouche%20Restaurant%20Toronto"
    },
    { name:"Canoe", area:"Financial District", vibe:"Skyline views",
      website:"https://www.canoerestaurant.com/",
      maps:"https://www.google.com/maps/search/?api=1&query=Canoe%20Restaurant%20Toronto"
    },
    { name:"Richmond Station", area:"Downtown", vibe:"Cozy + modern",
      website:"https://richmondstation.ca/",
      maps:"https://www.google.com/maps/search/?api=1&query=Richmond%20Station%20Toronto"
    },
    { name:"Giulietta", area:"Ossington", vibe:"Italian date",
      website:"https://giulietta.ca/",
      maps:"https://www.google.com/maps/search/?api=1&query=Giulietta%20Toronto"
    },
    { name:"Quetzal", area:"Ossington", vibe:"Fire cooking",
      website:"https://quetzaltoronto.com/",
      maps:"https://www.google.com/maps/search/?api=1&query=Quetzal%20Toronto"
    },
  ];

  function initTorontoDinner(){
    if (!dinnerGrid) return;

    dinnerGrid.innerHTML = "";
    if (dinnerPickText) dinnerPickText.textContent = "Nothing selected yet";
    if (dinnerMsg) dinnerMsg.textContent = "Pick one place 😌";
    if (btnDinnerContinue) btnDinnerContinue.disabled = true;
    S.chosenDinner = null;

    TORONTO_DINNERS.forEach((d) => {
      const card = document.createElement("div");
      card.className = "dinnerCard";
      card.innerHTML = `
        <div class="dinnerTitle">${d.name}</div>
        <div class="dinnerMeta">
          <span class="tag">📍 ${d.area}</span>
          <span class="tag">✨ ${d.vibe}</span>
        </div>
        <div class="dinnerLinks">
          <a href="${d.website}" target="_blank" rel="noopener">Menu</a>
          <a href="${d.maps}" target="_blank" rel="noopener">Directions</a>
        </div>
      `;

      on(card, "click", () => {
        dinnerGrid.querySelectorAll(".dinnerCard").forEach(c => c.classList.remove("selected"));
        card.classList.add("selected");
        S.chosenDinner = d;
        if (dinnerPickText) dinnerPickText.textContent = `${d.name} • ${d.area}`;
        if (dinnerMsg) dinnerMsg.textContent = "Saved ✅";
        if (btnDinnerContinue) btnDinnerContinue.disabled = false;
      });

      dinnerGrid.appendChild(card);
    });

    if (btnDinnerContinue) btnDinnerContinue.onclick = () => {
      try{
        localStorage.setItem("valentine_dinner", S.chosenDinner?.name || "");
      }catch{}

      showScene("sceneEnd");
      if (endMsg) endMsg.textContent =
        `Alright ${HER_NAME}.\n` +
        `Get ready. We’re going.\n\n` +
        `📍 Plan:\n${S.chosenPlan?.title || "Our date"}\n\n` +
        `🎁 Gifts:\n${Array.from(S.gifts).join(", ") || "Just you. That’s enough 😌"}\n\n` +
        `🍽️ Dinner:\n${S.chosenDinner?.name || "Somewhere special"}\n\n` +
        `Be ready. I’m picking you up.\n\n` +
        `— ${YOUR_NAME} 💘`;
    };
  }

  // ================= START =================
  updateHUD();
  showScene("sceneIntro");
});

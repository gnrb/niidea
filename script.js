/* =========================================================
   PARA VALE — configuración editable
   ========================================================= */

const PACKET_TITLE = "Para Vale";

const SONG_TITLE = "Vienna";
const SONG_ARTIST = "Billy Joel";
const SONG_SRC = "assets/Vienna - Billy Joel.mp3";
const SONG_LOOP = false;

const LETTER_PAGE_A_IMAGE = "assets/carta-cara-a.jpg";
const LETTER_PAGE_B_IMAGE = "assets/carta-cara-b.jpg";

/* ========================================================= */

(function () {
  "use strict";

  const STATE = {
    packet: "FOLDED", // FOLDED -> UNFOLDING -> LETTER_VISIBLE
    face: "LETTER_FACE_A",
    audio: "AUDIO_IDLE",
  };

  let packetBusy = false;
  let letterBusy = false;

  const packetWrap = document.getElementById("packetWrap");
  const packetBtn = document.getElementById("packetBtn");
  const packetTitle = document.getElementById("packetTitle");
  const waxSeal = document.getElementById("waxSeal");
  const flapTop = document.getElementById("flapTop");
  const flapBottom = document.getElementById("flapBottom");

  const letter = document.getElementById("letter");
  const letterInner = document.getElementById("letterInner");
  const letterPhotoA = document.getElementById("letterPhotoA");
  const letterPhotoB = document.getElementById("letterPhotoB");

  const playerToggle = document.getElementById("playerToggle");
  const playerPanel = document.getElementById("playerPanel");
  const btnMinimize = document.getElementById("btnMinimize");

  const playerAsk = document.getElementById("playerAsk");
  const playerFull = document.getElementById("playerFull");
  const btnListen = document.getElementById("btnListen");
  const btnSkip = document.getElementById("btnSkip");
  const playerSongTitle = document.getElementById("playerSongTitle");
  const playerSongArtist = document.getElementById("playerSongArtist");
  const playerError = document.getElementById("playerError");

  const audio = document.getElementById("audio");
  const btnPlayPause = document.getElementById("btnPlayPause");
  const iconPlay = document.getElementById("iconPlay");
  const iconPause = document.getElementById("iconPause");
  const btnBack5 = document.getElementById("btnBack5");
  const btnFwd5 = document.getElementById("btnFwd5");
  const timeCurrent = document.getElementById("timeCurrent");
  const timeDuration = document.getElementById("timeDuration");
  const progressTrack = document.getElementById("progressTrack");
  const progressFill = document.getElementById("progressFill");
  const progressThumb = document.getElementById("progressThumb");

  /* ---------- contenido editable ---------- */
  packetTitle.textContent = PACKET_TITLE;
  letterPhotoA.src = encodeURI(LETTER_PAGE_A_IMAGE);
  letterPhotoB.src = encodeURI(LETTER_PAGE_B_IMAGE);
  playerSongTitle.textContent = SONG_TITLE;
  playerSongArtist.textContent = SONG_ARTIST;
  audio.loop = SONG_LOOP;

  /* =========================================================
     APERTURA: romper sello -> desdoblar -> mostrar carta
     ========================================================= */

  function openPacket() {
    if (packetBusy || STATE.packet !== "FOLDED") return;
    packetBusy = true;
    STATE.packet = "UNFOLDING";

    packetBtn.setAttribute("aria-disabled", "true");
    waxSeal.setAttribute("data-broken", "true");

    // 1. Se desprende el sello y abre la solapa superior
    window.setTimeout(() => {
      flapTop.setAttribute("data-open", "true");
    }, 280);

    // 2. Se despliega la solapa inferior
    window.setTimeout(() => {
      flapBottom.setAttribute("data-open", "true");
    }, 520);

    // 3. Aparece la carta manuscrita centrada y el pliegue se desvanece
    window.setTimeout(() => {
      packetWrap.classList.add("is-hidden");
      letter.setAttribute("data-visible", "true");
      letter.setAttribute("aria-hidden", "false");
      letter.setAttribute("tabindex", "0");

      STATE.packet = "LETTER_VISIBLE";
      packetBusy = false;
      enableLetterFlip();
      letter.focus({ preventScroll: true });
    }, 1220);
  }

  packetBtn.addEventListener("click", openPacket);
  packetBtn.addEventListener("keydown", function (e) {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      openPacket();
    }
  });

  /* =========================================================
     CARTA — voltear entre Cara A y Cara B (protegido contra zoom)
     ========================================================= */

  function flipLetter() {
    if (letterBusy || STATE.packet !== "LETTER_VISIBLE") return;
    letterBusy = true;

    const goingToB = STATE.face === "LETTER_FACE_A";
    STATE.face = goingToB ? "LETTER_FACE_B" : "LETTER_FACE_A";
    letterInner.setAttribute("data-face", goingToB ? "b" : "a");

    onTransitionEnd(letterInner, () => {
      letterBusy = false;
    });
  }

  function enableLetterFlip() {
    letter.addEventListener("click", handleLetterClick);
    letter.addEventListener("touchstart", handleTouchStart, { passive: true });
    letter.addEventListener("touchend", handleTouchEnd, { passive: true });
    letter.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " " || e.key === "ArrowLeft" || e.key === "ArrowRight") {
        e.preventDefault();
        flipLetter();
      }
    });
  }

  let touchStartX = 0;
  let touchStartY = 0;
  let suppressNextClick = false;
  let multiTouch = false;

  function handleLetterClick() {
    if (suppressNextClick) {
      suppressNextClick = false;
      return;
    }
    flipLetter();
  }

  function handleTouchStart(e) {
    if (e.touches.length > 1) {
      multiTouch = true;
      return;
    }
    multiTouch = false;

    const t = e.changedTouches[0];
    touchStartX = t.clientX;
    touchStartY = t.clientY;
  }

  function handleTouchEnd(e) {
    if (multiTouch) {
      suppressNextClick = true;
      return;
    }

    const t = e.changedTouches[0];
    const dx = t.clientX - touchStartX;
    const dy = t.clientY - touchStartY;
    const distance = Math.sqrt(dx * dx + dy * dy);
    const scale = window.visualViewport ? window.visualViewport.scale : 1;

    if (distance > 15) {
      suppressNextClick = true;
      if (scale <= 1.05) {
        if (Math.abs(dx) > 36 && Math.abs(dx) > Math.abs(dy) * 1.3) {
          flipLetter();
        }
      }
    }
  }

  /* =========================================================
     REPRODUCTOR DE MÚSICA
     ========================================================= */

  let isPlayerOpen = false;

  function togglePlayer(forceOpen) {
    isPlayerOpen = typeof forceOpen === "boolean" ? forceOpen : !isPlayerOpen;
    playerPanel.hidden = !isPlayerOpen;
  }

  playerToggle.addEventListener("click", () => togglePlayer());
  btnMinimize.addEventListener("click", () => togglePlayer(false));
  btnSkip.addEventListener("click", () => togglePlayer(false));

  btnListen.addEventListener("click", function () {
    playerError.hidden = true;
    audio.src = encodeURI(SONG_SRC);
    playerAsk.hidden = true;
    playerFull.hidden = false;
    attemptPlay();
  });

  function attemptPlay() {
    const playPromise = audio.play();
    if (playPromise && typeof playPromise.catch === "function") {
      playPromise
        .then(() => {
          STATE.audio = "AUDIO_PLAYING";
          setPlayIcon(true);
        })
        .catch(() => {
          setPlayIcon(false);
        });
    }
  }

  function setPlayIcon(isPlaying) {
    iconPlay.hidden = isPlaying;
    iconPause.hidden = !isPlaying;
    btnPlayPause.setAttribute("aria-label", isPlaying ? "Pausar" : "Reproducir");
  }

  btnPlayPause.addEventListener("click", function () {
    if (audio.paused) {
      attemptPlay();
    } else {
      audio.pause();
      STATE.audio = "AUDIO_PAUSED";
      setPlayIcon(false);
    }
  });

  btnBack5.addEventListener("click", function () {
    audio.currentTime = Math.max(0, audio.currentTime - 5);
  });

  btnFwd5.addEventListener("click", function () {
    const dur = isFinite(audio.duration) ? audio.duration : audio.currentTime + 5;
    audio.currentTime = Math.min(dur, audio.currentTime + 5);
  });

  audio.addEventListener("play", function () {
    STATE.audio = "AUDIO_PLAYING";
    setPlayIcon(true);
  });

  audio.addEventListener("pause", function () {
    if (STATE.audio !== "AUDIO_IDLE") STATE.audio = "AUDIO_PAUSED";
    setPlayIcon(false);
  });

  audio.addEventListener("ended", function () {
    STATE.audio = "AUDIO_IDLE";
    setPlayIcon(false);
    updateProgress(0);
  });

  audio.addEventListener("loadedmetadata", function () {
    timeDuration.textContent = formatTime(audio.duration);
  });

  audio.addEventListener("timeupdate", function () {
    timeCurrent.textContent = formatTime(audio.currentTime);
    if (isFinite(audio.duration) && audio.duration > 0) {
      updateProgress(audio.currentTime / audio.duration);
    }
  });

  audio.addEventListener("error", function () {
    playerError.hidden = false;
  });

  function updateProgress(ratio) {
    const pct = Math.max(0, Math.min(1, ratio)) * 100;
    progressFill.style.width = pct + "%";
    progressThumb.style.left = pct + "%";
  }

  function formatTime(seconds) {
    if (!isFinite(seconds) || seconds < 0) return "0:00";
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return m + ":" + String(s).padStart(2, "0");
  }

  let draggingProgress = false;

  function seekFromEvent(clientX) {
    const rect = progressTrack.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    if (isFinite(audio.duration) && audio.duration > 0) {
      audio.currentTime = ratio * audio.duration;
      updateProgress(ratio);
    }
  }

  progressTrack.addEventListener("pointerdown", function (e) {
    draggingProgress = true;
    progressTrack.setPointerCapture(e.pointerId);
    seekFromEvent(e.clientX);
  });

  progressTrack.addEventListener("pointermove", function (e) {
    if (draggingProgress) seekFromEvent(e.clientX);
  });

  progressTrack.addEventListener("pointerup", function (e) {
    draggingProgress = false;
    progressTrack.releasePointerCapture(e.pointerId);
  });

  progressTrack.addEventListener("pointercancel", function () {
    draggingProgress = false;
  });

  function onTransitionEnd(el, callback) {
    let done = false;
    function finish() {
      if (done) return;
      done = true;
      el.removeEventListener("transitionend", finish);
      window.clearTimeout(fallback);
      callback();
    }
    el.addEventListener("transitionend", finish);
    const fallback = window.setTimeout(finish, 1200);
  }
})();
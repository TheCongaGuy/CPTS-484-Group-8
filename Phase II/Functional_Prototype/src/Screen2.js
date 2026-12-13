import "./style.css";

// Controls
const hapticToggleBtn = document.querySelector("#haptic-toggle-btn");
const warningToggleBtn = document.querySelector("#warning-toggle-btn");
const ttsToggleBtn = document.querySelector("#tts-toggle-btn");
const rateChoiceButtons = document.querySelectorAll(".rate-choice");

// Camera & Hazard elements
const simulateHazardBtn = document.querySelector("#simulate-hazard-btn");
const cameraToggleBtn = document.querySelector("#camera-toggle-btn");
const cameraFeed = document.querySelector("#camera-feed");
const cameraPlaceholder = document.querySelector("#camera-placeholder");
const hazardBanner = document.querySelector("#hazard-banner");
const hazardOutput = document.querySelector("#hazard-output");

// State
let hapticActive = true;
let audioWarningOn = true;
let ttsEnabled = true;
let speechRate = 1.0;
let cameraStream = null;

// Sample hazards to cycle through when clicking "Simulate Hazard"
const sampleHazards = [
  {
    banner: "⚠️ Hazard Detected: Maintenance Cart Ahead",
    guidance: "Stop. Simulated maintenance cart ahead. Ask for assistance if the path is blocked.",
  },
  {
    banner: "⚠️ Hazard Detected: Wet Floor Sign Ahead",
    guidance: "Stop. Simulated wet floor sign ahead. Safe passage is unconfirmed.",
  },
  {
    banner: "⚠️ Hazard Detected: Downward Staircase Ahead",
    guidance: "Stop. Simulated descending stairs ahead. Check for an accessible alternative.",
  },
];
let hazardIndex = -1;

// Plays a two-tone proximity alert beep using Web Audio API (no audio file needed)
function playWarningTone() {
  if (!audioWarningOn) return;

  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return;

  const ctx = new AudioCtx();
  const now = ctx.currentTime;

  [660, 880].forEach((freq, i) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, now + i * 0.14);
    gain.gain.setValueAtTime(0.15, now + i * 0.14);
    gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.14 + 0.12);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + i * 0.14);
    osc.stop(now + i * 0.14 + 0.13);
  });
}

// Speaks text if TTS is enabled
function speakText(text) {
  if (!ttsEnabled || !("speechSynthesis" in window)) return;

  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.rate = speechRate;
  window.speechSynthesis.speak(utterance);
}

// Reads the full Screen 2 status when TTS is toggled ON
function readWholePage() {
  const bannerText = hazardBanner?.textContent.trim() || "";
  const guidanceText = hazardOutput?.textContent.trim() || "";
  speakText(`THEIA Obstacle Scan. ${bannerText}. ${guidanceText}`);
}

// 1. Toggle Haptic Pulse (UI state only, as requested)
hapticToggleBtn.addEventListener("click", () => {
  hapticActive = !hapticActive;

  if (hapticActive) {
    hapticToggleBtn.textContent = "📳 Haptic Pulse: ACTIVE";
    hapticToggleBtn.classList.add("haptic-active");
    hapticToggleBtn.setAttribute("aria-pressed", "true");
    speakText("Haptic pulse active.");
  } else {
    hapticToggleBtn.textContent = "📴 Haptic Pulse: OFF";
    hapticToggleBtn.classList.remove("haptic-active");
    hapticToggleBtn.setAttribute("aria-pressed", "false");
    speakText("Haptic pulse off.");
  }
});

// 2. Toggle Audio Warning ON / OFF
warningToggleBtn.addEventListener("click", () => {
  audioWarningOn = !audioWarningOn;

  if (audioWarningOn) {
    warningToggleBtn.textContent = "🔔 Audio Warning: ON";
    warningToggleBtn.classList.add("active");
    warningToggleBtn.setAttribute("aria-pressed", "true");
    playWarningTone();
    speakText("Audio warning on.");
  } else {
    warningToggleBtn.textContent = "🔕 Audio Warning: OFF";
    warningToggleBtn.classList.remove("active");
    warningToggleBtn.setAttribute("aria-pressed", "false");
    speakText("Audio warning off.");
  }
});

// 3. Toggle Text-to-Speech ON / OFF (reads page aloud when turned ON)
ttsToggleBtn.addEventListener("click", () => {
  ttsEnabled = !ttsEnabled;

  if (ttsEnabled) {
    ttsToggleBtn.textContent = "🔊 Text-to-Speech: ON";
    ttsToggleBtn.classList.add("active");
    ttsToggleBtn.setAttribute("aria-pressed", "true");
    readWholePage();
  } else {
    ttsToggleBtn.textContent = "🔇 Text-to-Speech: OFF";
    ttsToggleBtn.classList.remove("active");
    ttsToggleBtn.setAttribute("aria-pressed", "false");
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
  }
});

// 4. Two-choice Speech Rate selector
rateChoiceButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    speechRate = parseFloat(btn.dataset.rate);

    rateChoiceButtons.forEach((b) => {
      const isSelected = b === btn;
      b.classList.toggle("active", isSelected);
      b.setAttribute("aria-pressed", String(isSelected));
    });

    speakText(`Speech rate set to ${btn.textContent.trim()}.`);
  });
});

// 5. Simulate Hazard Detection button (triggers beep + spoken guidance)
simulateHazardBtn.addEventListener("click", () => {
  hazardIndex = (hazardIndex + 1) % sampleHazards.length;
  const current = sampleHazards[hazardIndex];

  hazardBanner.textContent = current.banner;
  hazardOutput.textContent = current.guidance;

  playWarningTone();
  speakText(current.guidance);
});

// 6. Optional Live Webcam Toggle (stays blank/placeholder unless clicked)
cameraToggleBtn.addEventListener("click", async () => {
  if (cameraStream) {
    cameraStream.getTracks().forEach((track) => track.stop());
    cameraStream = null;
    cameraFeed.hidden = true;
    cameraPlaceholder.hidden = false;
    cameraToggleBtn.textContent = "Enable Live Camera";
    return;
  }

  try {
    cameraStream = await navigator.mediaDevices.getUserMedia({ video: true });
    cameraFeed.srcObject = cameraStream;
    cameraFeed.hidden = false;
    cameraPlaceholder.hidden = true;
    cameraToggleBtn.textContent = "Disable Camera";
  } catch {
    cameraPlaceholder.textContent =
      "[ Camera unavailable or permission denied — simulated view active ]";
  }
});

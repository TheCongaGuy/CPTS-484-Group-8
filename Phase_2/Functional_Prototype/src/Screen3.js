import "./style.css";

// Controls
const p2pToggleBtn = document.querySelector("#p2p-toggle-btn");
const ttsToggleBtn = document.querySelector("#tts-toggle-btn");
const rateChoiceButtons = document.querySelectorAll(".rate-choice");

// Emergency monitor elements
const emergencyOval = document.querySelector("#emergency-oval");
const safetyOutput = document.querySelector("#safety-output");
const cancelAlertBtn = document.querySelector("#cancel-alert-btn");

// State
let p2pActive = true;
let ttsEnabled = true;
let speechRate = 1.0;
let alertTriggered = true;

// Speaks text if Text-to-Speech is enabled
function speakText(text) {
  if (!ttsEnabled || !("speechSynthesis" in window)) return;

  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.rate = speechRate;
  window.speechSynthesis.speak(utterance);
}

// Reads the visible Screen 3 status aloud when TTS is toggled ON
function readWholePage() {
  const alertTitle = emergencyOval?.textContent.trim() || "";
  const message = safetyOutput?.textContent.trim() || "";
  speakText(`THEIA Safety Monitor. ${alertTitle}. ${message}`);
}

// 1. Toggle Peer-to-Peer Link ACTIVE / OFF
p2pToggleBtn.addEventListener("click", () => {
  p2pActive = !p2pActive;

  if (p2pActive) {
    p2pToggleBtn.textContent = "🔗 Peer-to-Peer Link: ACTIVE";
    p2pToggleBtn.classList.add("p2p-active");
    p2pToggleBtn.setAttribute("aria-pressed", "true");
    speakText("Peer-to-peer link active.");
  } else {
    p2pToggleBtn.textContent = "⛓️‍💥 Peer-to-Peer Link: OFF";
    p2pToggleBtn.classList.remove("p2p-active");
    p2pToggleBtn.setAttribute("aria-pressed", "false");
    speakText("Peer-to-peer link off.");
  }
});

// 2. Toggle Text-to-Speech ON / OFF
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

// 3. Two-choice Speech Rate selector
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

// Helper to switch between Triggered and Safe/Cancelled states
function setEmergencyState(isTriggered) {
  alertTriggered = isTriggered;

  if (alertTriggered) {
    emergencyOval.classList.add("triggered");
    emergencyOval.classList.remove("safe");
    emergencyOval.textContent = "⚠️ EMERGENCY ALERT TRIGGERED";

    safetyOutput.classList.add("hazard-output");
    safetyOutput.textContent =
      "Sudden hard fall and rapid deceleration detected by device accelerometer.";

    cancelAlertBtn.textContent = "[ I'm Okay — Cancel Alert ]";
    cancelAlertBtn.classList.remove("retrigger");

    speakText(
      "Emergency alert triggered. Sudden hard fall and rapid deceleration detected by device accelerometer."
    );
  } else {
    emergencyOval.classList.remove("triggered");
    emergencyOval.classList.add("safe");
    emergencyOval.textContent = "✅ MONITORING ACTIVE — NO EMERGENCY";

    safetyOutput.classList.remove("hazard-output");
    safetyOutput.textContent =
      "Emergency alert cancelled. User confirmed okay. Safety monitoring resumed.";

    cancelAlertBtn.textContent = "[ Simulate Fall Alert ]";
    cancelAlertBtn.classList.add("retrigger");

    speakText("Alert cancelled. User confirmed okay. Safety monitoring resumed.");
  }
}

// 4. Cancel Alert button (also lets you re-trigger a simulated fall for testing)
cancelAlertBtn.addEventListener("click", () => {
  setEmergencyState(!alertTriggered);
});

// Clicking the oval itself also toggles between simulated fall and safe state
emergencyOval.addEventListener("click", () => {
  setEmergencyState(!alertTriggered);
});
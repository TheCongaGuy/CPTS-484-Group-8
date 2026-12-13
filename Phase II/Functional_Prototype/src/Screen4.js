import "./style.css";

// Controls
const ttsToggleBtn = document.querySelector("#tts-toggle-btn");
const rateChoiceButtons = document.querySelectorAll(".rate-choice");

// Schedule & Feature elements
const scheduleCards = document.querySelectorAll(".schedule-card");
const proactiveToggleBtn = document.querySelector("#proactive-toggle-btn");
const caretakerToggleBtn = document.querySelector("#caretaker-toggle-btn");
const routineOutput = document.querySelector("#routine-output");

// State
let ttsEnabled = true;
let speechRate = 1.0;
let proactiveEnabled = false;
let caretakerSyncEnabled = false;

// Speaks text if Text-to-Speech is enabled
function speakText(text) {
  if (!ttsEnabled || !("speechSynthesis" in window)) return;

  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.rate = speechRate;
  window.speechSynthesis.speak(utterance);
}

// Reads the full Screen 4 schedule and active preview when TTS is toggled ON
function readWholePage() {
  const items = Array.from(scheduleCards)
    .map((card) => card.querySelector(".schedule-title")?.textContent.trim())
    .filter(Boolean)
    .join(". ");

  const currentPreview = routineOutput?.textContent.trim() || "";
  speakText(
    `THEIA Daily Routine. Scheduled stops: ${items}. Current alert: ${currentPreview}`
  );
}

// 1. Toggle Text-to-Speech ON / OFF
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

// 2. Two-choice Speech Rate selector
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

// 3. Interactive Schedule Cards
scheduleCards.forEach((card) => {
  card.addEventListener("click", () => {
    scheduleCards.forEach((c) => {
      const isSelected = c === card;
      c.classList.toggle("active", isSelected);
      c.setAttribute("aria-selected", String(isSelected));
    });

    const announcement = card.dataset.announcement || "";
    routineOutput.textContent = announcement;
    speakText(announcement);
  });
});

// 4. Toggle Proactive Time-Based Route Suggestions
proactiveToggleBtn.addEventListener("click", () => {
  proactiveEnabled = !proactiveEnabled;
  proactiveToggleBtn.classList.toggle("active", proactiveEnabled);
  proactiveToggleBtn.setAttribute("aria-pressed", String(proactiveEnabled));
  proactiveToggleBtn.textContent = proactiveEnabled
    ? "✓ Proactive Time-Based Route Suggestions"
    : "✕ Proactive Time-Based Route Suggestions (Off)";

  speakText(
    proactiveEnabled
      ? "Proactive time-based route suggestions enabled."
      : "Proactive time-based route suggestions disabled."
  );
});

// 5. Toggle Caretaker-Managed Mapping Sync
caretakerToggleBtn.addEventListener("click", () => {
  caretakerSyncEnabled = !caretakerSyncEnabled;
  caretakerToggleBtn.classList.toggle("active", caretakerSyncEnabled);
  caretakerToggleBtn.setAttribute("aria-pressed", String(caretakerSyncEnabled));
  caretakerToggleBtn.textContent = caretakerSyncEnabled
    ? "✓ Caretaker-Managed Mapping Sync"
    : "✕ Caretaker-Managed Mapping Sync (Off)";

  speakText(
    caretakerSyncEnabled
      ? "Caretaker-managed mapping sync enabled."
      : "Caretaker-managed mapping sync disabled."
  );
});

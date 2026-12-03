import "./style.css";

const listenBtn = document.querySelector("#listen-btn");
const destinationForm = document.querySelector("#destination-form");
const roomInput = document.querySelector("#room-input");
const routeOutput = document.querySelector("#route-output");
const ttsToggleBtn = document.querySelector("#tts-toggle-btn");
const rateChoiceButtons = document.querySelectorAll(".rate-choice");

const SpeechRecognition =
  window.SpeechRecognition || window.webkitSpeechRecognition;

// State for Text-to-Speech and Speed
let ttsEnabled = true;
let speechRate = 1.0;

// Core speech helper
function speakText(text) {
  if (!ttsEnabled || !("speechSynthesis" in window)) return;

  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.rate = speechRate;
  window.speechSynthesis.speak(utterance);
}

// Reads the visible content of Screen 1 aloud
function readWholePage() {
  const heading = document.querySelector("h2")?.textContent.trim() || "";
  const intro = document.querySelector(".intro")?.textContent.trim() || "";
  const status = routeOutput?.textContent.trim() || "";

  const fullPageText = `THEIA Navigation. ${heading} ${intro} Current status: ${status}`;
  speakText(fullPageText);
}

// 1. Toggle Text-to-Speech ON / OFF
ttsToggleBtn.addEventListener("click", () => {
  ttsEnabled = !ttsEnabled;

  if (ttsEnabled) {
    ttsToggleBtn.textContent = "🔊 Text-to-Speech: ON";
    ttsToggleBtn.classList.add("active");
    ttsToggleBtn.setAttribute("aria-pressed", "true");
    readWholePage(); // Automatically reads the page when toggled ON
  } else {
    ttsToggleBtn.textContent = "🔇 Text-to-Speech: OFF";
    ttsToggleBtn.classList.remove("active");
    ttsToggleBtn.setAttribute("aria-pressed", "false");
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel(); // Immediately stops talking
    }
  }
});

// 2. Two-choice Speech Rate selector (1.0x Normal vs 1.5x Fast)
rateChoiceButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    speechRate = parseFloat(btn.dataset.rate);

    // Update active visual and accessibility state
    rateChoiceButtons.forEach((b) => {
      const isSelected = b === btn;
      b.classList.toggle("active", isSelected);
      b.setAttribute("aria-pressed", String(isSelected));
    });

    // Give immediate audio feedback at the newly chosen speed if TTS is ON
    speakText(`Speech rate set to ${btn.textContent.trim()}.`);
  });
});

// 3. Announce and display route preview
function announceRoute(destination) {
  const message = `Destination set to ${destination}. Route successfully calculated! Walk ahead 10 steps, then turn right.`;
  routeOutput.textContent = message;
  speakText(message);
}

function resetListenButton() {
  listenBtn.classList.remove("listening");
  listenBtn.setAttribute("aria-pressed", "false");
  listenBtn.textContent = "Listening for Destination...";
}

// 4. Voice button listener
listenBtn.addEventListener("click", () => {
  if (!SpeechRecognition) {
    const fallbackMsg =
      "Voice recognition is not supported in this browser. Please type your destination below.";
    routeOutput.textContent = fallbackMsg;
    speakText(fallbackMsg);
    roomInput.focus();
    return;
  }

  const recognition = new SpeechRecognition();
  recognition.lang = "en-US";
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;

  listenBtn.classList.add("listening");
  listenBtn.setAttribute("aria-pressed", "true");
  listenBtn.textContent = "Listening... (Speak now)";
  routeOutput.textContent = "Listening for voice command...";

  recognition.onresult = (event) => {
    const spokenText = event.results[0][0].transcript.trim();
    roomInput.value = spokenText;
    announceRoute(spokenText);
  };

  recognition.onerror = (event) => {
    const errorMsg = `Could not hear a destination (${event.error}). Try again or type it below.`;
    routeOutput.textContent = errorMsg;
    speakText(errorMsg);
  };

  recognition.onend = () => {
    resetListenButton();
  };

  recognition.start();
});

// 5. Manual destination form submission
destinationForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const destination = roomInput.value.trim();
  if (!destination) return;
  announceRoute(destination);
});
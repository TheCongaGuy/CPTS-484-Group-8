import "./style.css";

const demoButton = document.querySelector("#demo-button");
const status = document.querySelector("#status");

demoButton.addEventListener("click", () => {
  status.textContent = "JavaScript is working.";
});

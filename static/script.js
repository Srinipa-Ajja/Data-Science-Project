/* =====================================================
   script.js  –  Dropout Risk Predictor
   ===================================================== */

// ---- Config for result display ----
// CHANGE: update descriptions or icons here
const RISK_CONFIG = {
  "Low Risk": {
    cls:  "low",
    icon: "✅",
    desc: "This student shows strong engagement and is likely to complete the course. Keep monitoring to maintain momentum.",
  },
  "Medium Risk": {
    cls:  "medium",
    icon: "⚠️",
    desc: "This student shows moderate engagement. Early intervention — such as reminders or check-ins — is recommended.",
  },
  "High Risk": {
    cls:  "high",
    icon: "🚨",
    desc: "This student shows low engagement and is at high risk of dropping out. Immediate outreach and support is advised.",
  },
};

// ---- DOM References ----
const form       = document.getElementById("predictForm");
const submitBtn  = document.getElementById("submitBtn");
const btnText    = document.getElementById("btnText");
const spinner    = document.getElementById("spinner");
const resultCard = document.getElementById("resultCard");
const resultIcon = document.getElementById("resultIcon");
const resultText = document.getElementById("resultText");
const resultProb = document.getElementById("resultProb");
const resultDesc = document.getElementById("resultDesc");
const errorCard  = document.getElementById("errorCard");
const errorText  = document.getElementById("errorText");


// ---- Helper: show / hide loading state ----
function setLoading(isLoading) {
  submitBtn.disabled = isLoading;
  btnText.textContent = isLoading ? "Analysing..." : "Predict Dropout Risk";
  spinner.classList.toggle("hidden", !isLoading);
}

// ---- Helper: hide both result and error cards ----
function resetCards() {
  resultCard.className = "result-card hidden";
  errorCard.classList.add("hidden");
}

// ---- Helper: display prediction result ----
function showResult(risk, probability) {
  const cfg = RISK_CONFIG[risk] || RISK_CONFIG["High Risk"];

  // Apply colour class
  resultCard.className = `result-card ${cfg.cls}`;

  resultIcon.textContent = cfg.icon;
  resultText.textContent = risk;
  resultDesc.textContent = cfg.desc;
  resultProb.textContent =
    `Certification probability: ${(probability * 100).toFixed(1)}%`;

  // Scroll smoothly into view
  resultCard.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

// ---- Helper: display error ----
function showError(message) {
  errorText.textContent = message;
  errorCard.classList.remove("hidden");
  errorCard.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

// ---- Helper: read checkbox as 0 / 1 ----
function checkVal(id) {
  return document.getElementById(id).checked ? 1 : 0;
}

// ---- Helper: read numeric input ----
function numVal(id) {
  return parseFloat(document.getElementById(id).value) || 0;
}


// ---- Form Submit ----
form.addEventListener("submit", async (event) => {
  event.preventDefault();   // prevent page reload
  resetCards();
  setLoading(true);

  // -------------------------------------------------------
  // Build request payload
  // CHANGE: add/remove fields here to match app.py features
  // -------------------------------------------------------
  const payload = {
    YoB:               numVal("YoB"),
    LoE_DI:            document.getElementById("LoE_DI").value,
    final_cc_cname_DI: document.getElementById("final_cc_cname_DI").value,
    registered:        checkVal("registered"),
    viewed:            checkVal("viewed"),
    explored:          checkVal("explored"),
    nevents:           numVal("nevents"),
    ndays_act:         numVal("ndays_act"),
    nplay_video:       numVal("nplay_video"),
    nchapters:         numVal("nchapters"),
    nforum_posts:      numVal("nforum_posts"),
  };

  try {
    const response = await fetch("/predict", {
      method:  "POST",
      headers: { "Content-Type": "application/json" },
      body:    JSON.stringify(payload),
    });

    const data = await response.json();

    if (!response.ok) {
      // Server returned an error (4xx / 5xx)
      showError(data.error || "Server error. Please try again.");
      return;
    }

    showResult(data.risk, data.probability);

  } catch (err) {
    // Network error or JSON parse failure
    showError("Could not reach the server. Make sure Flask is running.");
  } finally {
    setLoading(false);
  }
});

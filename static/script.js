/* =====================================================
   script.js  –  EduRetention AI Interactive Dashboard
   ===================================================== */

const RISK_CONFIG = {
  "Low Risk": {
    cls:  "risk-low",
    desc: "Strong Student Retention. This student exhibits high course engagement across multiple dimensions and is highly likely to earn a certificate. Maintain normal support and encourage peer mentorship roles.",
  },
  "Medium Risk": {
    cls:  "risk-medium",
    desc: "Moderate Retention Risk. Engagement is inconsistent. Early intervention — such as target reminder emails, checking in on discussion forums, or suggesting study schedules — is recommended to prevent dropping out.",
  },
  "High Risk": {
    cls:  "risk-high",
    desc: "Critical Dropout Risk. Extremely low engagement levels detected. Immediate proactive outreach is highly advised. Offer direct academic support, check for technical barriers, or provide course-mapping guidance.",
  },
};

// ---- DOM References ----
const form        = document.getElementById("predictForm");
const submitBtn  = document.getElementById("submitBtn");
const btnText    = document.getElementById("btnText");
const spinner    = document.getElementById("spinner");

// States
const blankState  = document.getElementById("blankState");
const resultCard  = document.getElementById("resultCard");
const errorCard   = document.getElementById("errorCard");

// Result Elements
const resultText      = document.getElementById("resultText");
const resultProbText  = document.getElementById("resultProbText");
const resultDesc      = document.getElementById("resultDesc");
const gaugeFill       = document.getElementById("gaugeFill");
const errorText       = document.getElementById("errorText");

// Benchmark Elements
const eventBenchBar   = document.getElementById("eventBenchBar");
const eventBenchText  = document.getElementById("eventBenchText");
const daysBenchBar    = document.getElementById("daysBenchBar");
const daysBenchText   = document.getElementById("daysBenchText");

// ---- Helper: Set Loading State ----
function setLoading(isLoading) {
  submitBtn.disabled = isLoading;
  btnText.textContent = isLoading ? "Computing Risk Metrics..." : "Compute Retention Analytics";
  spinner.classList.toggle("hidden", !isLoading);
}

// ---- Helper: Reset Display States ----
function resetDisplay() {
  blankState.classList.add("hidden");
  resultCard.classList.add("hidden");
  errorCard.classList.add("hidden");
}

// ---- Helper: Animate SVG Gauge ----
function animateGauge(probability) {
  const radius = 50;
  const circumference = 2 * Math.PI * radius; // ~314.159
  
  // Set stroke-dasharray
  gaugeFill.style.strokeDasharray = `${circumference}`;
  
  // Calculate offset based on probability
  // 1.0 prob = offset 0 (full circle)
  // 0.0 prob = offset circumference (empty circle)
  const offset = circumference - (probability * circumference);
  
  // Apply offset after a slight delay to trigger CSS transition
  setTimeout(() => {
    gaugeFill.style.strokeDashoffset = offset;
  }, 50);
}

// ---- Helper: Render Benchmarks ----
function updateBenchmarks(events, days) {
  // We define standard upper limits for visualization purposes
  const maxEventsVal = 3000;
  const maxDaysVal   = 60;
  
  const eventPct = Math.min((events / maxEventsVal) * 100, 100);
  const daysPct  = Math.min((days / maxDaysVal) * 100, 100);
  
  eventBenchBar.style.width = `${eventPct}%`;
  eventBenchText.textContent = `${events.toLocaleString()} events (${eventPct.toFixed(0)}% of benchmark)`;
  
  daysBenchBar.style.width = `${daysPct}%`;
  daysBenchText.textContent = `${days} days (${daysPct.toFixed(0)}% of benchmark)`;
}

// ---- Helper: Display Prediction Result ----
function showResult(risk, probability, payload) {
  const cfg = RISK_CONFIG[risk] || RISK_CONFIG["High Risk"];

  // Reset classes and add risk class
  resultCard.className = "result-container";
  resultCard.classList.add(cfg.cls);

  // Set values
  resultText.textContent = risk;
  resultProbText.textContent = `${(probability * 100).toFixed(1)}%`;
  resultDesc.textContent = cfg.desc;

  // Animate Gauge & progress bars
  animateGauge(probability);
  updateBenchmarks(payload.nevents, payload.ndays_act);

  // Reveal results
  resultCard.classList.remove("hidden");
  resultCard.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

// ---- Helper: Display Error ----
function showError(message) {
  errorText.textContent = message;
  errorCard.classList.remove("hidden");
  errorCard.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

// ---- Helper Inputs ----
function checkVal(id) {
  return document.getElementById(id).checked ? 1 : 0;
}

function numVal(id) {
  return parseFloat(document.getElementById(id).value) || 0;
}

// ---- Form Submit Event ----
form.addEventListener("submit", async (event) => {
  event.preventDefault();
  resetDisplay();
  setLoading(true);

  // Build payload (exactly matching app.py features)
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
      showError(data.error || "Inference failed. Check inputs.");
      return;
    }

    showResult(data.risk, data.probability, payload);

  } catch (err) {
    showError("Could not reach API server. Ensure Flask application is running on port 5000.");
  } finally {
    setLoading(false);
  }
});

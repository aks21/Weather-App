// Your API key (as provided). If you later replace it, update this constant.
const API_KEY = "70707ccba8f94aafb6b110707252410";

const input = document.getElementById("locationInput");
const btn = document.getElementById("searchBtn");
const loadingEl = document.getElementById("loading");
const errorEl = document.getElementById("error");
const output = document.getElementById("output");
const locName = document.getElementById("locName");
const localTime = document.getElementById("localTime");
const condIcon = document.getElementById("condIcon");
const metrics = document.getElementById("metrics");
const extra = document.getElementById("extra");

btn.addEventListener("click", () => {
  const q = input.value.trim();
  if (!q) {
    showError("Please enter a location.");
    return;
  }
  fetchWeather(q);
});

input.addEventListener("keydown", (e) => {
  if (e.key === "Enter") btn.click();
});

function showError(msg) {
  errorEl.textContent = msg;
  errorEl.style.display = "block";
  output.style.display = "none";
}
function clearError() {
  errorEl.style.display = "none";
}

async function fetchWeather(query) {
  clearError();
  loadingEl.style.display = "block";
  btn.disabled = true;

  const url = `http://api.weatherapi.com/v1/current.json?key=${API_KEY}&q=${encodeURIComponent(
    query
  )}&aqi=yes`;

  try {
    const res = await fetch(url);
    if (!res.ok) {
      const text = await res.text();
      throw new Error(`API error: ${res.status} ${res.statusText} ${text}`);
    }
    const data = await res.json();
    render(data);
  } catch (err) {
    console.error(err);
    showError("Could not fetch weather. " + (err.message || ""));
  } finally {
    loadingEl.style.display = "none";
    btn.disabled = false;
  }
}

function render(data) {
  if (!data || !data.current) {
    showError("No weather data returned.");
    return;
  }
  output.style.display = "block";
  locName.textContent = `${data.location.name}, ${
    data.location.region || data.location.country
  }`;
  localTime.textContent = `Local time: ${data.location.localtime}`;

  condIcon.src = "https:" + data.current.condition.icon;
  condIcon.alt = data.current.condition.text;

  // Build metrics
  metrics.innerHTML = "";
  addMetric(`${data.current.temp_c}°C`, "Temperature");
  addMetric(`${data.current.temp_f}°F`, "Temperature (F)");
  addMetric(`${data.current.feelslike_c}°C`, "Feels like");
  addMetric(`${data.current.humidity}%`, "Humidity");
  addMetric(`${data.current.wind_kph} kph`, "Wind");

  // AQI if available
  if (data.current.air_quality) {
    const aqi = data.current.air_quality;
    const aqiSummary = `AQI (US): ${Math.round(
      aqi["us-epa-index"] || 0
    )} — PM2.5: ${round(aqi.pm2_5)} µg/m³`;
    extra.innerHTML = `<div class="small">${data.current.condition.text} — ${aqiSummary}</div>`;
  } else {
    extra.innerHTML = `<div class="small">${data.current.condition.text}</div>`;
  }
}

function addMetric(value, label) {
  const el = document.createElement("div");
  el.className = "metric";
  el.innerHTML = `<div class="small">${escapeHtml(label)}</div><b>${escapeHtml(
    value
  )}</b>`;
  metrics.appendChild(el);
}

function round(v) {
  return Math.round((v + Number.EPSILON) * 100) / 100;
}

function escapeHtml(str) {
  if (typeof str !== "string") return String(str);
  return str.replace(
    /[&<>"']/g,
    (c) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      }[c])
  );
}

// Small nicety: try a default location (optional). Comment out if you don't want it.
// input.value = 'London'; fetchWeather('London');

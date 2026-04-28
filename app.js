const form = document.getElementById("calc-form");
const resultCard = document.getElementById("result-card");
const resultDiv = document.getElementById("result");

const A = 17.62;
const B = 243.12;

function dewPoint(tempC, rh) {
  const gamma = Math.log(rh / 100) + (A * tempC) / (B + tempC);
  return (B * gamma) / (A - gamma);
}

function saturationGamma(tempC) {
  return (A * tempC) / (B + tempC);
}

function criticalRh(indoorTemp, surfaceTemp) {
  const value = 100 * Math.exp(saturationGamma(surfaceTemp) - saturationGamma(indoorTemp));
  return Math.min(100, Math.max(0, value));
}

function interiorSurfaceTemp(indoorTemp, outdoorTemp, uValue, hi) {
  return indoorTemp - (uValue / hi) * (indoorTemp - outdoorTemp);
}

function format(value, digits = 1) {
  return Number(value).toFixed(digits);
}

form.addEventListener("submit", (e) => {
  e.preventDefault();

  const outdoorTemp = Number(document.getElementById("outdoorTemp").value);
  const outdoorRh = Number(document.getElementById("outdoorRh").value);
  const indoorTemp = Number(document.getElementById("indoorTemp").value);
  const indoorRh = Number(document.getElementById("indoorRh").value);
  const wallU = Number(document.getElementById("wallU").value);
  const windowU = Number(document.getElementById("windowU").value);
  const hi = Number(document.getElementById("hi").value);

  if (
    [outdoorTemp, outdoorRh, indoorTemp, indoorRh, wallU, windowU, hi].some(Number.isNaN) ||
    indoorRh <= 0 ||
    outdoorRh <= 0
  ) {
    alert("입력값을 확인해 주세요. 상대습도는 0보다 커야 합니다.");
    return;
  }

  const indoorDewPoint = dewPoint(indoorTemp, indoorRh);
  const outdoorDewPoint = dewPoint(outdoorTemp, outdoorRh);

  const wallSurface = interiorSurfaceTemp(indoorTemp, outdoorTemp, wallU, hi);
  const windowSurface = interiorSurfaceTemp(indoorTemp, outdoorTemp, windowU, hi);

  const rhCriticalWindow = criticalRh(indoorTemp, windowSurface);
  const rhCriticalWall = criticalRh(indoorTemp, wallSurface);

  const isCondensationRisk = indoorDewPoint >= windowSurface;

  resultDiv.innerHTML = `
    <div class="result-grid">
      <div class="metric">
        <h3>창호 실내측 표면온도</h3>
        <p>${format(windowSurface)} °C</p>
      </div>
      <div class="metric">
        <h3>벽체 실내측 표면온도</h3>
        <p>${format(wallSurface)} °C</p>
      </div>
      <div class="metric">
        <h3>현재 실내 이슬점</h3>
        <p>${format(indoorDewPoint)} °C</p>
      </div>
      <div class="metric">
        <h3>외기 이슬점 (참고)</h3>
        <p>${format(outdoorDewPoint)} °C</p>
      </div>
      <div class="metric">
        <h3>창호 결로 시작 임계 실내 RH</h3>
        <p>${format(rhCriticalWindow)} %</p>
      </div>
      <div class="metric">
        <h3>벽체 결로 시작 임계 실내 RH</h3>
        <p>${format(rhCriticalWall)} %</p>
      </div>
    </div>
    <div class="status ${isCondensationRisk ? "risk" : "safe"}">
      ${
        isCondensationRisk
          ? "⚠️ 현재 조건에서 창호 실내측 표면 결로 위험이 있습니다. (실내 이슬점 ≥ 창호 표면온도)"
          : "✅ 현재 조건에서 창호 실내측 표면 결로 위험은 낮습니다."
      }
    </div>
  `;

  resultCard.hidden = false;
});

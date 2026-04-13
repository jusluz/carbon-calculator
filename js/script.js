// Fatores de emissão oficiais solicitados (kg CO2 por km).
const EMISSION_FACTORS = {
  bike: 0,
  bus: 0.089,
  car: 0.12,
  truck: 0.96
};

// Parâmetros para créditos de carbono (mercado voluntário BR 2024).
const KG_PER_CREDIT = 1000;
const DEFAULT_CREDIT_PRICE = 45;

// Constantes de equivalência ambiental (valores médios para tornar os dados tangíveis).
const TREE_ABSORPTION_KG_YEAR = 21; // 1 árvore absorve ~21 kg CO2/ano
const GRID_EMISSION_KG_PER_KWH = 0.084; // fator médio aproximado do SIN (kg CO2/kWh)
const LED_KW = 0.01; // 10W = 0.01kW
const HOT_SHOWER_KW = 5.5;
const SHOWER_HOURS = 10 / 60; // banho de 10 min

// 28 cidades brasileiras com coordenadas para cálculo aproximado de distância.
const CITY_COORDS = {
  "Aracaju": [-10.9472, -37.0731],
  "Belém": [-1.4558, -48.4902],
  "Belo Horizonte": [-19.9167, -43.9345],
  "Blumenau": [-26.9194, -49.0661],
  "Boa Vista": [2.8235, -60.6758],
  "Brasília": [-15.7939, -47.8828],
  "Campinas": [-22.9099, -47.0626],
  "Campo Grande": [-20.4697, -54.6201],
  "Cuiabá": [-15.6014, -56.0979],
  "Curitiba": [-25.4284, -49.2733],
  "Florianópolis": [-27.5949, -48.5482],
  "Fortaleza": [-3.7319, -38.5267],
  "Goiânia": [-16.6869, -49.2648],
  "João Pessoa": [-7.1195, -34.8450],
  "Macapá": [0.0349, -51.0694],
  "Maceió": [-9.6658, -35.7353],
  "Manaus": [-3.1190, -60.0217],
  "Natal": [-5.7945, -35.2110],
  "Palmas": [-10.1844, -48.3336],
  "Porto Alegre": [-30.0346, -51.2177],
  "Porto Velho": [-8.7608, -63.8999],
  "Recife": [-8.0476, -34.8770],
  "Rio Branco": [-9.9754, -67.8249],
  "Rio de Janeiro": [-22.9068, -43.1729],
  "Salvador": [-12.9777, -38.5016],
  "São Luís": [-2.5387, -44.2825],
  "São Paulo": [-23.5505, -46.6333],
  "Vitória": [-20.3155, -40.3128]
};

const cities = Object.keys(CITY_COORDS).sort((a, b) => a.localeCompare(b, "pt-BR"));

// Constrói uma matriz de distâncias aproximadas entre todas as cidades.
const DISTANCE_MATRIX = buildDistanceMatrix(CITY_COORDS);

const els = {
  origin: document.getElementById("origin"),
  destination: document.getElementById("destination"),
  manualDistance: document.getElementById("manualDistance"),
  selectedTransport: document.getElementById("selectedTransport"),
  creditPrice: document.getElementById("creditPrice"),
  priceDisplay: document.getElementById("priceDisplay"),
  distanceInfo: document.getElementById("distanceInfo"),
  selectedEmission: document.getElementById("selectedEmission"),
  barBike: document.getElementById("barBike"),
  barBus: document.getElementById("barBus"),
  barCar: document.getElementById("barCar"),
  barTruck: document.getElementById("barTruck"),
  valueBike: document.getElementById("valueBike"),
  valueBus: document.getElementById("valueBus"),
  valueCar: document.getElementById("valueCar"),
  valueTruck: document.getElementById("valueTruck"),
  savingsValue: document.getElementById("savingsValue"),
  savingsText: document.getElementById("savingsText"),
  creditsNeeded: document.getElementById("creditsNeeded"),
  offsetCost: document.getElementById("offsetCost"),
  eqTrees: document.getElementById("eqTrees"),
  eqLedHours: document.getElementById("eqLedHours"),
  eqShowers: document.getElementById("eqShowers")
};

init();

function init() {
  populateCitySelects();
  els.creditPrice.value = String(DEFAULT_CREDIT_PRICE);
  els.priceDisplay.textContent = formatCurrency(DEFAULT_CREDIT_PRICE);

  els.origin.addEventListener("change", handleAutoModeInput);
  els.destination.addEventListener("change", handleAutoModeInput);
  els.manualDistance.addEventListener("input", handleManualModeInput);
  els.selectedTransport.addEventListener("change", render);
  els.creditPrice.addEventListener("input", () => {
    els.priceDisplay.textContent = formatCurrency(Number(els.creditPrice.value));
    render();
  });

  render();
}

function populateCitySelects() {
  const options = cities.map((city) => `<option value="${city}">${city}</option>`).join("");
  els.origin.insertAdjacentHTML("beforeend", options);
  els.destination.insertAdjacentHTML("beforeend", options);
}

function handleManualModeInput() {
  const hasManualDistance = Number(els.manualDistance.value) > 0;
  els.origin.disabled = hasManualDistance;
  els.destination.disabled = hasManualDistance;
  render();
}

function handleAutoModeInput() {
  if (els.origin.value && els.destination.value) {
    els.manualDistance.value = "";
    els.origin.disabled = false;
    els.destination.disabled = false;
  }
  render();
}

function getDistanceKm() {
  const manualDistance = Number(els.manualDistance.value);
  if (manualDistance > 0) {
    return {
      mode: "manual",
      distanceKm: manualDistance,
      label: `Distância atual: ${formatNumber(manualDistance, 0)} km (modo manual)`
    };
  }

  const from = els.origin.value;
  const to = els.destination.value;

  if (!from || !to) {
    return { mode: "none", distanceKm: 0, label: "Distância atual: 0 km (selecione origem e destino)" };
  }

  if (from === to) {
    return { mode: "auto", distanceKm: 0, label: "Distância atual: 0 km (origem e destino iguais)" };
  }

  const distance = DISTANCE_MATRIX[from][to];
  return {
    mode: "auto",
    distanceKm: distance,
    label: `Distância atual: ${formatNumber(distance, 0)} km (${from} → ${to})`
  };
}

function render() {
  const distanceData = getDistanceKm();
  const distanceKm = distanceData.distanceKm;
  const selectedMode = els.selectedTransport.value;
  const pricePerCredit = Number(els.creditPrice.value);

  const emissions = {
    bike: distanceKm * EMISSION_FACTORS.bike,
    bus: distanceKm * EMISSION_FACTORS.bus,
    car: distanceKm * EMISSION_FACTORS.car,
    truck: distanceKm * EMISSION_FACTORS.truck
  };

  // Atualiza texto de distância e emissões numéricas.
  els.distanceInfo.innerHTML = `${distanceData.label}`;
  els.valueBike.textContent = `${formatNumber(emissions.bike)} kg`;
  els.valueBus.textContent = `${formatNumber(emissions.bus)} kg`;
  els.valueCar.textContent = `${formatNumber(emissions.car)} kg`;
  els.valueTruck.textContent = `${formatNumber(emissions.truck)} kg`;

  // Atualiza barras com animação fluida de largura proporcional ao maior impacto.
  const maxEmission = Math.max(...Object.values(emissions), 1);
  setBarWidth(els.barBike, emissions.bike / maxEmission);
  setBarWidth(els.barBus, emissions.bus / maxEmission);
  setBarWidth(els.barCar, emissions.car / maxEmission);
  setBarWidth(els.barTruck, emissions.truck / maxEmission);

  const selectedEmission = emissions[selectedMode];
  els.selectedEmission.textContent = `${formatNumber(selectedEmission)} kg CO₂`;

  const savings = emissions.car - selectedEmission;
  const isWorseThanCar = savings < 0;
  els.savingsValue.textContent = `${formatNumber(Math.abs(savings))} kg CO₂ ${isWorseThanCar ? "a mais que o carro" : "evitados"}`;
  els.savingsValue.classList.toggle("danger", isWorseThanCar);
  els.savingsText.textContent = transportSummary(selectedMode, isWorseThanCar);

  const credits = selectedEmission / KG_PER_CREDIT;
  const offsetCost = credits * pricePerCredit;
  els.creditsNeeded.textContent = formatNumber(credits, 4);
  els.offsetCost.textContent = formatCurrency(offsetCost);

  const ledEmissionPerHour = LED_KW * GRID_EMISSION_KG_PER_KWH;
  const showerEmission = HOT_SHOWER_KW * SHOWER_HOURS * GRID_EMISSION_KG_PER_KWH;

  const treeCount = selectedEmission / TREE_ABSORPTION_KG_YEAR;
  const ledHours = ledEmissionPerHour > 0 ? selectedEmission / ledEmissionPerHour : 0;
  const showers = showerEmission > 0 ? selectedEmission / showerEmission : 0;

  els.eqTrees.textContent = `${formatNumber(treeCount, 2)} árvores`;
  els.eqLedHours.textContent = `${formatNumber(ledHours, 1)} h`;
  els.eqShowers.textContent = `${formatNumber(showers, 1)} banhos`;
}

function setBarWidth(element, normalizedValue) {
  const percentage = Math.max(0, Math.min(1, normalizedValue)) * 100;
  element.style.width = `${percentage}%`;
}

function transportSummary(mode, worse) {
  const map = {
    bike: "A bicicleta tem emissão operacional zero no trajeto.",
    bus: "O ônibus costuma reduzir o impacto por passageiro em rotas urbanas e rodoviárias.",
    car: "Este é o valor de referência para comparação de economia.",
    truck: "O caminhão é o modal com maior emissão por km entre os analisados."
  };

  if (worse) {
    return `${map[mode]} Neste cenário, ele emite mais que o carro.`;
  }

  return map[mode];
}

function buildDistanceMatrix(cityCoords) {
  const matrix = {};
  const keys = Object.keys(cityCoords);

  for (const cityA of keys) {
    matrix[cityA] = {};
    for (const cityB of keys) {
      if (cityA === cityB) {
        matrix[cityA][cityB] = 0;
        continue;
      }

      const [lat1, lon1] = cityCoords[cityA];
      const [lat2, lon2] = cityCoords[cityB];
      matrix[cityA][cityB] = Math.round(haversineKm(lat1, lon1, lat2, lon2));
    }
  }

  return matrix;
}

// Distância entre coordenadas geográficas usando fórmula de Haversine.
function haversineKm(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const toRad = (deg) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function formatNumber(value, fractionDigits = 2) {
  return Number(value).toLocaleString("pt-BR", {
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits
  });
}

function formatCurrency(value) {
  return Number(value).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL"
  });
}

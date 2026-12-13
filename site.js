"use strict";

const pageLocale = document.documentElement.lang === "en" ? "en-IE" : "sk-SK";
const translate = text => window.domSmartEnglish?.messages[text] ?? text;

function updateLanguageLinks() {
  const section = location.hash;
  document.querySelectorAll(".language-switch a").forEach(link => {
    const target = new URL(link.href);
    target.hash = section;
    link.href = target.pathname + target.hash;
  });
}
window.addEventListener("hashchange", updateLanguageLinks);
updateLanguageLinks();

const demos = {
  home: {
    title: translate("Domácnosť"),
    initial: { lights: true, kitchen: false, climate: true, temperature: 22, shades: 70, media: false, alarm: false, socket: true, desk: false, watering: false, lawn: false },
    scene: { lights: false, kitchen: false, climate: true, temperature: 18, shades: 0, media: false, alarm: true, socket: false, desk: false, watering: false, lawn: false },
    sceneName: translate("Scéna Odchod"),
    description: translate("Zhasne svetlá, vypne zásuvky a médiá, stiahne žalúzie, nastaví klimatizáciu na 18 °C a zapne alarm."),
    groups: [
      [translate("Svetlá a zásuvky"), translate("4 ovládače"), [
        ["lights", "☀", translate("Svetlo v obývačke"), translate("Osvetlenie"), translate("Zapnuté"), translate("Vypnuté")],
        ["kitchen", "☀", translate("Kuchynské svetlo"), translate("Osvetlenie"), translate("Zapnuté"), translate("Vypnuté")],
        ["socket", "ϟ", translate("Zásuvka v obývačke"), translate("Spotrebiče"), translate("Zapnutá"), translate("Vypnutá")],
        ["desk", "ϟ", translate("Zásuvka pri stole"), translate("Pracovňa"), translate("Zapnutá"), translate("Vypnutá")],
      ]],
      [translate("Klimatizácia, žalúzie a médiá"), translate("Teplota a tienenie"), [
        ["climate", "°C", translate("Klimatizácia"), translate("Obývačka"), translate("Aktívna"), translate("Vypnutá")],
        ["shades", "▤", translate("Žalúzie"), translate("Poloha 0–100 %")],
        ["media", "▶", translate("TV a audio"), translate("Obývačka"), translate("Zapnuté"), translate("Vypnuté")],
        ["sensors", "CO₂", translate("Kvalita vzduchu"), translate("Senzor v izbe"), "620 ppm"],
      ]],
      [translate("Alarm a závlaha"), translate("Stráženie a zóny záhrady"), [
        ["alarm", "♢", "Alarm", translate("Režim domu"), translate("Stráži"), translate("Vypnutý")],
        ["watering", "◉", translate("Záhon"), translate("Závlaha · zóna A"), translate("Polieva"), translate("Vypnutá")],
        ["lawn", "◉", translate("Trávnik"), translate("Závlaha · zóna B"), translate("Polieva"), translate("Vypnutá")],
        ["vacuum", "◎", translate("Robotický vysávač"), translate("Stav robota"), translate("V doku")],
      ]],
    ],
  },
  office: {
    title: translate("Firma"),
    initial: { lights: true, kitchen: true, climate: true, temperature: 22, shades: 45, media: true, alarm: false },
    scene: { lights: false, kitchen: false, climate: true, temperature: 17, shades: 0, media: false, alarm: true },
    sceneName: translate("Scéna Zatvorenie"),
    description: translate("Zhasne svetlá, vypne obrazovku, zatiahne žalúzie, nastaví klimatizáciu na 17 °C a zapne alarm."),
    groups: [
      [translate("Prevádzka"), translate("Svetlá, klimatizácia a alarm"), [
        ["lights", "☀", translate("Svetlá predajne"), translate("Osvetlenie"), translate("Zapnuté"), translate("Vypnuté")],
        ["kitchen", "☀", translate("Svetlá skladu"), translate("Osvetlenie"), translate("Zapnuté"), translate("Vypnuté")],
        ["climate", "°C", translate("Klimatizácia"), translate("Otvorená kancelária"), translate("Aktívna"), translate("Vypnutá")],
        ["shades", "▤", translate("Žalúzie"), translate("Poloha 0–100 %")],
        ["media", "▶", translate("Obrazovka"), translate("Recepcia"), translate("Zapnutá"), translate("Vypnutá")],
        ["alarm", "♢", "Alarm", translate("Režim prevádzky"), translate("Stráži"), translate("Vypnutý")],
      ]],
      [translate("Technika a senzory"), translate("Sieť, tlač a zálohy"), [
        ["printer", "IP", translate("Tlačiareň"), "Toner", "18 %"],
        ["server", "IT", "Server", translate("Posledná záloha"), translate("Úspešná")],
        ["computer", "PC", translate("Počítač"), translate("Stav siete"), translate("Dostupný")],
        ["sensors", "CO₂", translate("Kvalita vzduchu"), translate("Otvorená kancelária"), "720 ppm"],
        ["network", translate("SI"), translate("Sieť"), translate("DNS a dostupnosť"), translate("Bez výpadku")],
        ["charger", "EV", translate("Firemné nabíjanie"), translate("Aktívne nabíjačky"), translate("2 zo 4")],
      ]],
    ],
  },
};

const $ = selector => document.querySelector(selector);
const tabs = [...document.querySelectorAll("[role=tab]")];
const deviceGrid = $("#device-grid");
const panel = $("#device-panel");
const deviceStatus = $("#device-status");
let mode = "home";
const deviceStates = Object.fromEntries(Object.entries(demos).map(([key, demo]) => [key, { ...demo.initial }]));
let devices = deviceStates[mode];
const openedGroups = { home: new Set([0]), office: new Set([0]) };

function element(tag, className, content) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (content != null) node.textContent = content;
  return node;
}

function control(key, label, content, className) {
  const button = element("button", className, content);
  button.type = "button";
  button.dataset.control = key;
  button.setAttribute("aria-label", label);
  return button;
}

function renderDevice([key, icon, name, subtitle, on, off]) {
  const card = element("article", "device");
  const symbol = element("span", "device-icon", icon);
  symbol.setAttribute("aria-hidden", "true");
  const bottom = element("div", "device-bottom");
  const value = off == null ? on : devices[key] ? on : off;
  const display = {
    climate: devices.climate ? devices.temperature + " °C" : value,
    shades: devices.shades + " %",
  };
  if (devices[key] === true || (key === "shades" && devices.shades > 0)) card.classList.add("device-active");
  bottom.append(element("span", "device-value", display[key] ?? value));
  if (off != null) {
    const button = control(key, name, null, "toggle");
    button.setAttribute("role", "switch");
    button.setAttribute("aria-checked", String(devices[key]));
    bottom.append(button);
  }
  card.append(symbol, element("h4", null, name), element("p", null, subtitle), bottom);
  if (key === "climate" && devices.climate) {
    const stepper = element("div", "stepper");
    stepper.append(control("temperature-down", translate("Znížiť teplotu klimatizácie"), "−", "device-button"),
      control("temperature-up", translate("Zvýšiť teplotu klimatizácie"), "+", "device-button"));
    card.append(stepper);
  }
  if (key === "shades") {
    const slider = element("input", "shade-slider");
    slider.type = "range";
    slider.min = "0";
    slider.max = "100";
    slider.value = devices.shades;
    slider.setAttribute("aria-label", translate("Poloha žalúzií"));
    slider.addEventListener("input", () => {
      devices.shades = slider.valueAsNumber;
      bottom.firstChild.textContent = devices.shades + " %";
      card.classList.toggle("device-active", devices.shades > 0);
    });
    card.append(slider);
  }
  return card;
}

function renderDevices(restoreFocus) {
  const currentMode = mode;
  const open = openedGroups[currentMode];
  deviceGrid.replaceChildren(...demos[mode].groups.map(([title, subtitle, entries], index) => {
    const group = element("details", "demo-fold");
    group.open = open.has(index);
    if (entries.some(([key]) => key === "alarm")) group.id = "demo-alarm";
    if (mode === "home" && entries.some(([key]) => key === "climate")) group.id = "demo-climate";
    group.addEventListener("toggle", () => {
      if (!group.isConnected) return;
      if (group.open) open.add(index);
      else open.delete(index);
    });
    const label = element("summary");
    label.append(element("span", null, title), element("small", null, subtitle));
    const cards = element("div", "device-grid");
    cards.append(...entries.map(renderDevice));
    group.append(label, cards);
    return group;
  }));
  $("#overview-alarm").textContent = devices.alarm ? translate("Stráži") : translate("Vypnutý");
  if (restoreFocus) {
    [...deviceGrid.querySelectorAll("button")].find(button => button.dataset.control === restoreFocus)?.focus();
  }
}

function selectDemo(tab, focus = false) {
  mode = tab.dataset.mode;
  const demo = demos[mode];
  devices = deviceStates[mode];
  tabs.forEach(candidate => {
    candidate.setAttribute("aria-selected", String(tab === candidate));
    candidate.tabIndex = tab === candidate ? 0 : -1;
  });
  panel.setAttribute("aria-labelledby", tab.id);
  $("#console-title").textContent = demo.title;
  $("#scene-title").textContent = demo.sceneName;
  $("#scene-description").textContent = demo.description;
  deviceStatus.textContent = "";
  renderDevices();
  if (focus) tab.focus();
}

tabs.forEach((tab, index) => {
  tab.addEventListener("click", () => selectDemo(tab));
  tab.addEventListener("keydown", event => {
    const targets = { ArrowLeft: (index + tabs.length - 1) % tabs.length, ArrowRight: (index + 1) % tabs.length, Home: 0, End: tabs.length - 1 };
    if (!Object.hasOwn(targets, event.key)) return;
    event.preventDefault();
    selectDemo(tabs[targets[event.key]], true);
  });
});

deviceGrid.addEventListener("click", event => {
  const button = event.target.closest("button[data-control]");
  if (!button) return;
  const key = button.dataset.control;
  if (key.startsWith("temperature-")) {
    devices.temperature = Math.max(16, Math.min(28, devices.temperature + (key === "temperature-up" ? 1 : -1)));
    deviceStatus.textContent = translate("Nastavená teplota ") + devices.temperature + " °C.";
  } else {
    devices[key] = !devices[key];
    const [, , name, , on, off] = demos[mode].groups.flatMap(group => group[2]).find(device => device[0] === key);
    deviceStatus.textContent = name + " · " + (devices[key] ? on : off);
  }
  renderDevices(key);
});

function applyScene() {
  Object.assign(devices, demos[mode].scene);
  renderDevices();
  deviceStatus.textContent = demos[mode].sceneName + translate(" je v ukážke aktívna.");
}

$("#apply-scene").addEventListener("click", applyScene);
$("#reset-demo").addEventListener("click", () => {
  Object.assign(devices, demos[mode].initial);
  renderDevices();
  deviceStatus.textContent = translate("Ukážka je v pôvodnom stave.");
});
$("#showcase-office").addEventListener("click", () => {
  selectDemo($("#demo-office"));
  applyScene();
  $("#overview-alarm").closest("a").focus();
});
$("#showcase-climate").addEventListener("click", () => {
  selectDemo($("#demo-home"));
  const climateGroup = $("#demo-climate");
  climateGroup.open = true;
  climateGroup.querySelector("summary").focus();
});
selectDemo(tabs[0]);

const presets = {
  office: [3, 3, 260, .22, 16000, 8, .13, 12000, 40, .22, .07],
  home: [.25, 2, 320, .20, 5000, 7, .15, 3000, 35, .20, .06],
};
const fields = ["lightPower", "lightHours", "days", "electric", "heating", "heatPercent", "heatPrice", "ev", "evPercent", "evBefore", "evAfter"];
const euro = new Intl.NumberFormat(pageLocale, { style: "currency", currency: "EUR" });
const kwh = new Intl.NumberFormat(pageLocale, { maximumFractionDigits: 1 });
const calculator = $("#calculator");
const presetButtons = [...document.querySelectorAll("[data-preset]")];

function computeSavings() {
  const inputs = fields.map(key => calculator.elements.namedItem(key));
  const valid = inputs.every(input => input.validity.valid && Number.isFinite(input.valueAsNumber));
  if (!valid) {
    ["#savings-total", "#out-light", "#out-heat", "#out-ev"].forEach(selector => { $(selector).textContent = "—"; });
    $("#energy-note").textContent = translate("Skontrolujte zadané hodnoty. Percentá musia byť od 0 do 100 a deň má najviac 24 hodín.");
    return;
  }
  const [power, hours, days, electric, heating, heatPercent, heatPrice, ev, evPercent, evBefore, evAfter] = inputs.map(input => input.valueAsNumber);
  const lightEnergy = power * hours * days;
  const heatEnergy = heating * heatPercent / 100;
  const evShift = ev * evPercent / 100;
  const cents = euroAmount => Math.round(euroAmount * 100);
  const estimates = [cents(lightEnergy * electric), cents(heatEnergy * heatPrice), cents(evShift * (evBefore - evAfter))];
  ["#out-light", "#out-heat", "#out-ev"].forEach((selector, index) => {
    $(selector).textContent = euro.format(estimates[index] / 100);
  });
  $("#savings-total").textContent = euro.format(estimates.reduce((sum, amount) => sum + amount, 0) / 100);
  $("#energy-note").textContent = translate("Svetlá a kúrenie spolu ušetria približne ") + kwh.format(lightEnergy + heatEnergy)
    + translate(" kWh ročne. Pri nabíjaní sa presunie ") + kwh.format(evShift) + translate(" kWh a zmení sa cena za energiu.");
}

calculator.addEventListener("submit", event => event.preventDefault());
calculator.addEventListener("input", () => {
  presetButtons.forEach(button => button.setAttribute("aria-pressed", "false"));
  computeSavings();
});
presetButtons.forEach(button => {
  button.addEventListener("click", () => {
    presetButtons.forEach(candidate => candidate.setAttribute("aria-pressed", String(candidate === button)));
    fields.forEach((key, index) => { calculator.elements.namedItem(key).value = presets[button.dataset.preset][index]; });
    computeSavings();
  });
});
computeSavings();

const cameras = {
  entrance: { name: translate("Vstup"), image: "/smart-home.jpg", alt: translate("Ilustračný pohľad na exteriér domu"), active: true },
  interior: { name: translate("Interiér"), image: "/office-lighting.jpg", alt: translate("Ilustračný pohľad do interiéru"), active: true },
};
let selectedCamera = "entrance";
let motionTimeout;
const cameraButtons = [...document.querySelectorAll("[data-camera]")];

function renderCamera() {
  const camera = cameras[selectedCamera];
  const view = $("#camera-view");
  const image = view.querySelector("img");
  image.src = camera.image;
  image.alt = camera.alt;
  image.hidden = !camera.active;
  view.classList.remove("motion");
  $("#camera-name").textContent = camera.name;
  $("#camera-feedback").textContent = camera.active ? translate("Bez pohybu") : translate("Náhľad vypnutý");
  $("#camera-power").textContent = camera.active ? translate("Vypnúť náhľad") : translate("Zapnúť náhľad");
  $("#camera-power").setAttribute("aria-pressed", String(camera.active));
  $("#camera-motion").disabled = !camera.active;
  cameraButtons.forEach(button => button.setAttribute("aria-pressed", String(button.dataset.camera === selectedCamera)));
}

cameraButtons.forEach(button => button.addEventListener("click", () => {
  clearTimeout(motionTimeout);
  selectedCamera = button.dataset.camera;
  renderCamera();
  $("#camera-event").textContent = translate("Vybraná kamera ") + cameras[selectedCamera].name.toLowerCase() + ".";
}));
$("#camera-power").addEventListener("click", () => {
  clearTimeout(motionTimeout);
  const camera = cameras[selectedCamera];
  camera.active = !camera.active;
  renderCamera();
  $("#camera-event").textContent = camera.active ? translate("Náhľad je zapnutý.") : translate("Náhľad je vypnutý.");
});
$("#camera-motion").addEventListener("click", () => {
  clearTimeout(motionTimeout);
  $("#camera-view").classList.add("motion");
  $("#camera-feedback").textContent = translate("Zachytený pohyb");
  $("#camera-event").textContent = translate("Zachytený pohyb · ") + cameras[selectedCamera].name + (devices.alarm ? translate(" · Alarm v deme upozornil.") : translate(" · Alarm je vypnutý."));
  motionTimeout = setTimeout(renderCamera, 4800);
});
$("#reset-demo").addEventListener("click", () => {
  clearTimeout(motionTimeout);
  Object.values(cameras).forEach(camera => { camera.active = true; });
  selectedCamera = "entrance";
  renderCamera();
  $("#camera-event").textContent = translate("Pripravené na simuláciu.");
});

const tripExamples = [
  ["2026-12-12", "14:20", translate("Domov"), translate("Nákupná zóna"), 17.4, 25, 2.8, 1],
  ["2026-12-12", "09:05", translate("Športovisko"), translate("Domov"), 22.8, 32, 3.9, 2],
  ["2026-12-12", "07:55", translate("Domov"), translate("Športovisko"), 23.1, 33, 4.1, 3],
  ["2026-12-09", "17:47", translate("Kancelária"), translate("Domov"), 34.6, 43, 6.1, 1],
  ["2026-12-09", "07:40", translate("Domov"), translate("Kancelária"), 34.3, 41, 5.7, 2],
  ["2026-11-27", "16:12", translate("Návšteva"), translate("Domov"), 71.8, 61, 12.4, 3],
  ["2026-11-27", "10:28", translate("Domov"), translate("Návšteva"), 72.1, 65, 12.8, 1],
  ["2026-10-04", "08:40", translate("Domov"), translate("Výlet"), 134.5, 116, 22.1, 2],
  ["2025-12-19", "12:02", translate("Domov"), translate("Servis"), 58.2, 60, 10.1, 3],
];
const tripDates = new Intl.DateTimeFormat(pageLocale, { day: "numeric", month: "numeric", year: "numeric", timeZone: "UTC" });
const tripMonths = new Intl.DateTimeFormat(pageLocale, { month: "long", year: "numeric", timeZone: "UTC" });
const rangeButtons = [...document.querySelectorAll("[data-trip-range]")];
const tripAnchors = { day: new Date("2026-12-12"), month: new Date("2026-12-01"), year: new Date("2026-01-01") };
let tripRange = "month";

function demoRoute(kind) {
  const canvas = element("canvas", "trip-route");
  canvas.width = 640;
  canvas.height = 240;
  canvas.setAttribute("role", "img");
  canvas.setAttribute("aria-label", translate("Schéma modelovej trasy od štartu po cieľ"));
  const ctx = canvas.getContext("2d");
  const trace = (points, color, width) => {
    ctx.beginPath();
    points.forEach(([x, y], i) => { if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); });
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke();
  };
  ctx.fillStyle = "#182c29";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  trace([[310, 0], [345, 45], [290, 83], [292, 132], [350, 240]], "#223c46", 33);
  for (let x = 20; x < canvas.width; x += 44) trace([[x, 0], [x + 60, 240]], "#263f38", 2);
  for (let y = 16; y < canvas.height; y += 38) trace([[0, y + 32], [640, y]], "#263f38", 2);
  const points = [[50, 178], [133, 170 - kind * 12], [174, 145], [247, 151], [278, 115], [387, 88 + kind * 7], [410, 75], [565, 49 - kind * 5]];
  trace(points, "#111e20", 15);
  trace(points, "#76e5cf", 7);
  [[points[0], "A"], [points.at(-1), "B"]].forEach(([[x, y], label]) => {
    ctx.fillStyle = "#dbfff2";
    ctx.beginPath();
    ctx.arc(x, y, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#142a23";
    ctx.font = "bold 15px system-ui";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(label, x, y);
  });
  return canvas;
}

function renderTrips() {
  const anchor = tripAnchors[tripRange];
  const fullPeriod = tripRange === "all";
  const prefixLength = { day: 10, month: 7, year: 4 }[tripRange];
  const prefix = anchor?.toISOString().slice(0, prefixLength);
  const matches = tripExamples.filter(([date]) => fullPeriod || date.startsWith(prefix));
  $("#trip-period").hidden = fullPeriod;
  if (anchor) {
    $("#trip-label").textContent = { day: tripDates.format(anchor), month: tripMonths.format(anchor), year: anchor.getUTCFullYear() }[tripRange];
  }
  const total = index => matches.reduce((sum, trip) => sum + trip[index], 0);
  $("#trip-totals").replaceChildren(...[
    [translate("Jazdy"), matches.length], [translate("Vzdialenosť"), kwh.format(total(4)) + " km"],
    [translate("Čas jazdy"), Math.floor(total(5) / 60) + " h " + total(5) % 60 + " min"], [translate("Odhad energie"), kwh.format(total(6)) + " kWh"],
  ].map(([label, amount]) => {
    const card = element("div");
    card.append(element("span", null, label), element("strong", null, amount));
    return card;
  }));
  const rows = matches.map(([date, time, from, to, km, minutes, energy, kind]) => {
    const trip = element("details", "trip-row");
    const header = element("summary");
    header.append(element("span", null, from + " → " + to), element("small", null, kwh.format(km) + " km"));
    const body = element("div", "trip-detail");
    body.append(element("p", null, [tripDates.format(new Date(date)) + translate(" o ") + time, minutes + " min", kwh.format(energy) + translate(" kWh z batérie"), kwh.format(energy / km * 100) + " kWh/100 km"].join(" · ")));
    trip.addEventListener("toggle", () => {
      if (trip.open && !body.querySelector("canvas")) body.append(demoRoute(kind));
    });
    trip.append(header, body);
    return trip;
  });
  $("#trip-list").replaceChildren(...(rows.length ? rows : [element("p", "trip-empty", translate("V tomto období nie sú ukážkové jazdy."))]));
}

rangeButtons.forEach(button => button.addEventListener("click", () => {
  tripRange = button.dataset.tripRange;
  rangeButtons.forEach(candidate => candidate.setAttribute("aria-pressed", String(candidate === button)));
  renderTrips();
}));
[["#trip-prev", -1], ["#trip-next", 1]].forEach(([selector, step]) => {
  $(selector).addEventListener("click", () => {
    const date = tripAnchors[tripRange];
    if (tripRange === "day") date.setUTCDate(date.getUTCDate() + step);
    if (tripRange === "month") date.setUTCMonth(date.getUTCMonth() + step);
    if (tripRange === "year") date.setUTCFullYear(date.getUTCFullYear() + step);
    renderTrips();
  });
});
const dayBlocks = [
  ["00–04", 0, 1.8, 0],
  ["04–08", 0.5, 2.4, 0],
  ["08–12", 8.2, 6.4, 2.6],
  ["12–16", 17.4, 12.1, 7.8],
  ["16–20", 8.7, 4.3, 1.1],
  ["20–24", 0.1, 2.1, 0],
];
const dayKwh = value => kwh.format(value) + " kWh";
const dayTotal = index => dayBlocks.reduce((sum, block) => sum + block[index], 0);
$("#energy-totals").replaceChildren(...[
  [translate("Vyrobené z FV"), dayTotal(1)], [translate("Dom a Tesla"), dayTotal(2)], [translate("Dom"), dayTotal(2) - dayTotal(3)], [translate("Nabíjanie Tesly"), dayTotal(3)],
].map(([label, amount]) => {
  const stat = element("div");
  stat.append(element("span", null, label), element("strong", null, dayKwh(amount)));
  return stat;
}));
const dayPeak = Math.max(...dayBlocks.flatMap(([, pv, load]) => [pv, load]));
const dayButtons = dayBlocks.map(([label, pv, load, tesla], index) => {
  const button = element("button");
  const bars = element("span", "day-block-bars");
  const values = [pv, load].map((amount, series) => {
    const bar = element("i", series === 0 ? "day-pv" : "day-load");
    bar.style.height = (amount / dayPeak * 100) + "%";
    return bar;
  });
  const description = label + translate(" h · FV ") + dayKwh(pv) + translate(" · Dom ") + dayKwh(load - tesla) + " · Tesla " + dayKwh(tesla);
  bars.setAttribute("aria-hidden", "true");
  bars.append(...values);
  button.type = "button";
  button.title = description;
  button.setAttribute("aria-label", description);
  button.setAttribute("aria-pressed", "false");
  button.append(bars, element("span", null, label));
  button.addEventListener("click", () => selectDayBlock(index));
  return button;
});
function selectDayBlock(index) {
  dayButtons.forEach((button, block) => button.setAttribute("aria-pressed", String(block === index)));
  $("#energy-block").textContent = dayButtons[index].title;
}
$("#energy-bars").append(...dayButtons);
selectDayBlock(3);

function openDemoSection() {
  const id = location.hash.slice(1);
  const box = document.getElementById(id);
  if (box instanceof HTMLDetailsElement && box.matches(".demo-fold")) box.open = true;
}
window.addEventListener("hashchange", openDemoSection);
openDemoSection();
renderTrips();

const dialog = $("#photo-dialog");
document.querySelectorAll("[data-photo]").forEach(button => {
  button.addEventListener("click", () => {
    $("#dialog-image").src = button.dataset.photo;
    $("#dialog-image").alt = button.querySelector("img").alt;
    $("#dialog-caption").textContent = button.dataset.caption;
    dialog.showModal();
  });
});

const brief = $("#brief-form");
document.querySelectorAll("[data-offer]").forEach(link => {
  link.addEventListener("click", () => {
    brief.elements.namedItem("offer").value = link.dataset.offer;
    if (link.dataset.space) brief.elements.namedItem("space").value = link.dataset.space;
    $("#form-status").textContent = "";
  });
});

const contactAddress = $("#contact-address").textContent.trim();
const briefSubmit = brief.querySelector('button[type="submit"]');
briefSubmit.disabled = false;

brief.addEventListener("submit", async event => {
  event.preventDefault();
  const values = new FormData(brief);
  const description = String(values.get("description")).trim();
  const status = $("#form-status");
  if (!description) {
    status.textContent = translate("Napíšte krátky opis toho, čo potrebujete.");
    brief.elements.namedItem("description").focus();
    return;
  }
  const offer = brief.elements.namedItem("offer").selectedOptions[0].textContent;
  const space = brief.elements.namedItem("space").selectedOptions[0].textContent;
  const email = values.get("email");
  const subject = "DomSmart – " + offer;
  const payload = new URLSearchParams({
    _subject: subject,
    email,
    _replyto: email,
    _captcha: "false",
    _honey: values.get("_honey"),
    [translate("Typ priestoru")]: space,
    [translate("Služba")]: offer,
    [translate("Opis dopytu")]: description,
  });
  briefSubmit.disabled = true;
  status.textContent = translate("Odosielame dopyt…");
  try {
    const response = await fetch("https://formsubmit.co/ajax/" + contactAddress, {
      method: "POST",
      headers: { Accept: "application/json" },
      body: payload,
      signal: AbortSignal.timeout(15000),
    });
    const data = await response.json();
    if (!response.ok || ![true, "true"].includes(data.success)) throw new Error(translate("Odoslanie zlyhalo"));
    brief.reset();
    status.textContent = translate("Dopyt bol odoslaný. Odpovieme na e-mail, ktorý ste uviedli.");
  } catch {
    status.textContent = translate("Doručenie sa nepodarilo potvrdiť. Dopyt môžete poslať priamo e-mailom.");
    const fallback = element("a", "text-link", translate("Otvoriť dopyt v e-maile"));
    const body = [
      translate("Typ priestoru") + ": " + space,
      translate("Služba") + ": " + offer,
      translate("Váš e-mail") + ": " + email,
      "",
      description
    ].join("\n");
    fallback.href = "mailto:" + contactAddress + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
    status.append(" ", fallback);
  } finally {
    briefSubmit.disabled = false;
  }
});

const energyScenarios = {
  solar: {
    pv: 6.40, grid: -.30, tesla: 4.20, battery: .80, house: 1.10,
    detail: translate("Tesla nabíja výkonom 4,20 kW iba z fotovoltiky. Prebytok 0,30 kW ide do siete."),
  },
  mixed: {
    pv: 2.60, grid: 4.10, tesla: 5.50, battery: 0, house: 1.20,
    detail: translate("Tesla nabíja výkonom 5,50 kW. Z fotovoltiky ide do auta 1,40 kW a zo siete 4,10 kW."),
  },
  evening: {
    pv: 0, grid: .55, tesla: 0, battery: -1.30, house: 1.85,
    detail: translate("Dom odoberá 1,85 kW. Batéria dodáva 1,30 kW a sieť pokrýva zostávajúcich 0,55 kW."),
  },
};
const energyMap = $("#flow-map");
const flowCanvas = energyMap.querySelector("canvas");
const flowContext = flowCanvas.getContext("2d");
const flowNumbers = new Intl.NumberFormat(pageLocale, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const energyButtons = [...document.querySelectorAll("[data-flow-scenario]")];
const energyLabels = {
  pv: watts => watts ? translate("Vyrába") : translate("Nevyrába"),
  grid: watts => watts > 0 ? translate("Odber") : watts < 0 ? translate("Export") : translate("Bez toku"),
  tesla: watts => watts ? translate("Nabíjanie") : translate("Nenabíja"),
  battery: watts => watts > 0 ? translate("Nabíja sa") : watts < 0 ? translate("Vybíja sa") : translate("V pokoji"),
  house: () => translate("Spotreba"),
};
const cableColors = { pv: "#ffc568", grid: "#d0a6fb", tesla: "#68b9ff", battery: "#7ce3b9", house: "#96c9fd" };
const flowMotion = matchMedia("(prefers-reduced-motion: reduce)");
let activeEnergy = energyScenarios.solar;
let liveDrawing = null;
let frameRequest = 0;
let flowInView = false;

function centerInMap(icon, bounds) {
  const box = icon.getBoundingClientRect();
  return { x: box.left - bounds.left + box.width / 2, y: box.top - bounds.top + box.height / 2 };
}

function measureFlowDrawing(map) {
  const canvas = map.querySelector("canvas");
  const context = canvas.getContext("2d");
  if (!context) return null;
  const bounds = canvas.getBoundingClientRect();
  const scale = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.round(bounds.width * scale);
  canvas.height = Math.round(bounds.height * scale);
  context.setTransform(scale, 0, 0, scale, 0, 0);
  const endpoints = Object.fromEntries([...map.querySelectorAll("[data-flow-node]")].map(node =>
    [node.dataset.flowNode, centerInMap(node.querySelector("i"), bounds)]
  ));
  return { canvas, context, endpoints };
}

function measureFlow() {
  liveDrawing = measureFlowDrawing(energyMap);
  drawFlow(0);
}

function cubicCoordinate(start, control1, control2, end, t) {
  const inverse = 1 - t;
  return inverse ** 3 * start + 3 * inverse ** 2 * t * control1 + 3 * inverse * t ** 2 * control2 + t ** 3 * end;
}

function drawFlow(time, drawing = liveDrawing, energy = activeEnergy, still = false) {
  if (!drawing) return;
  const { canvas, context, endpoints } = drawing;
  context.clearRect(0, 0, canvas.width, canvas.height);
  context.lineCap = "round";
  const hub = endpoints.hub;
  Object.keys(cableColors).forEach((key, index) => {
    const power = energy[key];
    const inward = key === "pv" || key === "grid" && power > 0 || key === "battery" && power < 0;
    const node = endpoints[key];
    const [start, end] = inward ? [node, hub] : [hub, node];
    const midX = (start.x + end.x) / 2;
    const color = cableColors[key];
    context.beginPath();
    context.moveTo(start.x, start.y);
    context.bezierCurveTo(midX, start.y, midX, end.y, end.x, end.y);
    context.strokeStyle = power ? color + "66" : "#54716d55";
    context.lineWidth = power ? 3.2 : 2;
    context.stroke();
    if (!power) return;
    const speed = 1800 + 800 / Math.max(1, Math.abs(power));
    const offset = (time / speed + index * .21) % 1;
    const t = still || flowMotion.matches ? .52 : offset;
    const x = cubicCoordinate(start.x, midX, midX, end.x, t);
    const y = cubicCoordinate(start.y, start.y, end.y, end.y, t);
    context.beginPath();
    context.arc(x, y, 4, 0, Math.PI * 2);
    context.fillStyle = color;
    context.fill();
  });
}

function paintFlowFrame(time) {
  frameRequest = 0;
  drawFlow(time);
  requestFlowFrame();
}

function requestFlowFrame() {
  if (flowContext && flowInView && !flowMotion.matches && !document.hidden && !frameRequest) {
    frameRequest = requestAnimationFrame(paintFlowFrame);
  }
}

function selectEnergyScenario(button) {
  activeEnergy = energyScenarios[button.dataset.flowScenario];
  energyButtons.forEach(candidate => candidate.setAttribute("aria-pressed", String(candidate === button)));
  for (const [key, getLabel] of Object.entries(energyLabels)) {
    const value = activeEnergy[key];
    const node = energyMap.querySelector('[data-flow-node="' + key + '"]');
    node.querySelector("strong").textContent = flowNumbers.format(Math.abs(value)) + " kW";
    node.querySelector("small").textContent = getLabel(value);
    node.toggleAttribute("data-off", !value);
  }
  $("#flow-detail").textContent = activeEnergy.detail;
  $("#overview-pv").textContent = flowNumbers.format(activeEnergy.pv) + " kW";
  $("#overview-tesla").textContent = flowNumbers.format(activeEnergy.tesla) + " kW";
  drawFlow(performance.now());
}

energyButtons.forEach(button => button.addEventListener("click", () => selectEnergyScenario(button)));
new ResizeObserver(measureFlow).observe(energyMap);
new IntersectionObserver(([entry]) => {
  flowInView = entry.isIntersecting;
  requestFlowFrame();
}).observe(energyMap);
document.addEventListener("visibilitychange", requestFlowFrame);
flowMotion.addEventListener("change", () => {
  drawFlow(performance.now());
  requestFlowFrame();
});

const flowPreview = $("#flow-preview");
const previewEnergy = { pv: 10.50, grid: -.30, tesla: 8.40, battery: .80, house: 1.00 };
new ResizeObserver(() => drawFlow(0, measureFlowDrawing(flowPreview), previewEnergy, true)).observe(flowPreview);

const hvacDemo = $("#hvac-demo");
const hvacMaster = $("#hvac-master");
let activeHvacInfo = null;
let pinnedHvacInfo = null;

function showHvacInfo(trigger) {
  if (activeHvacInfo) {
    activeHvacInfo.setAttribute("aria-expanded", "false");
    document.getElementById(activeHvacInfo.getAttribute("aria-controls")).hidden = true;
  }
  activeHvacInfo = trigger;
  if (trigger) {
    trigger.setAttribute("aria-expanded", "true");
    document.getElementById(trigger.getAttribute("aria-controls")).hidden = false;
  }
}

hvacDemo.querySelectorAll(".hvac-info").forEach(trigger => {
  const row = trigger.closest(".hvac-row");
  trigger.addEventListener("pointerenter", event => {
    if (event.pointerType === "mouse" && !pinnedHvacInfo) showHvacInfo(trigger);
  });
  row.addEventListener("pointerleave", () => {
    if (!pinnedHvacInfo && activeHvacInfo === trigger && !trigger.matches(":focus-visible")) showHvacInfo(null);
  });
  trigger.addEventListener("focus", () => {
    if (trigger.matches(":focus-visible")) {
      pinnedHvacInfo = null;
      showHvacInfo(trigger);
    }
  });
  trigger.addEventListener("blur", () => {
    if (!pinnedHvacInfo && activeHvacInfo === trigger) showHvacInfo(null);
  });
  trigger.addEventListener("click", () => {
    pinnedHvacInfo = pinnedHvacInfo === trigger ? null : trigger;
    showHvacInfo(pinnedHvacInfo);
  });
});

hvacDemo.addEventListener("click", event => {
  const toggle = event.target.closest(".hvac-switch");
  if (!toggle) return;
  const enabled = toggle.getAttribute("aria-checked") === "false";
  toggle.setAttribute("aria-checked", String(enabled));
  if (toggle === hvacMaster) {
    hvacDemo.querySelectorAll(".hvac-switch:not(#hvac-master)").forEach(rule => { rule.disabled = !enabled; });
  }
});
document.addEventListener("click", event => {
  if (activeHvacInfo && !event.target.closest(".hvac-row")?.contains(activeHvacInfo)) {
    pinnedHvacInfo = null;
    showHvacInfo(null);
  }
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && activeHvacInfo) {
    pinnedHvacInfo = null;
    showHvacInfo(null);
  }
});

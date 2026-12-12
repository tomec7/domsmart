"use strict";

const demos = {
  home: {
    title: "Domácnosť",
    initial: { lights: true, climate: true, temperature: 22, shades: true, media: false, alarm: false, socket: true, watering: false },
    scene: { lights: false, climate: true, temperature: 18, shades: false, media: false, alarm: true, socket: false, watering: false },
    sceneName: "Scéna Odchod",
    description: "Vypne svetlá, zásuvku a médiá, stiahne žalúzie, nastaví klímu na 18 °C a zapne režim stráženia v ukážke.",
    devices: [
      ["lights", "SV", "Svetlá", "Obývačka", "Zapnuté", "Vypnuté"],
      ["climate", "°C", "Klíma", "Teplotná zóna", "Aktívna", "Vypnutá"],
      ["shades", "ŽA", "Žalúzie", "Tienenie", "Vytiahnuté", "Stiahnuté"],
      ["media", "AV", "Médiá", "TV a audio", "Zapnuté", "Vypnuté"],
      ["alarm", "AL", "Alarm", "Režim domu", "Stráži", "Vypnutý"],
      ["socket", "ZÁ", "Zásuvka", "Vybraný okruh", "Zapnutá", "Vypnutá"],
      ["sensors", "CO₂", "Senzory", "Kvalita vzduchu", "620 ppm"],
      ["energy", "FV", "Fotovoltika", "Okamžitý výkon", "4,8 kW"],
      ["camera", "KA", "Kamery", "Stav pripojenia", "Dostupné"],
      ["vacuum", "RO", "Vysávač", "Stav robota", "V dokovacej stanici"],
      ["watering", "ZA", "Závlaha", "Zóna záhrady", "Zapnutá", "Vypnutá"],
      ["car", "EV", "Nabíjanie auta", "Z prebytku FV", "3,6 kW"],
    ],
  },
  office: {
    title: "Firma",
    initial: { lights: true, climate: true, temperature: 22, shades: true, media: true, alarm: false },
    scene: { lights: false, climate: true, temperature: 17, shades: false, media: false, alarm: true },
    sceneName: "Scéna Zatvorenie",
    description: "Vypne vybrané svetlá a obrazovky, zatiahne žalúzie, nastaví klímu na 17 °C a zapne režim stráženia v ukážke.",
    devices: [
      ["lights", "SV", "Svetlá", "Predajná zóna", "Zapnuté", "Vypnuté"],
      ["climate", "°C", "Klíma", "Otvorená kancelária", "Aktívna", "Vypnutá"],
      ["shades", "ŽA", "Žalúzie", "Okná na slnečnej strane", "Vytiahnuté", "Stiahnuté"],
      ["media", "AV", "Médiá", "Obrazovka na recepcii", "Zapnutá", "Vypnutá"],
      ["alarm", "AL", "Alarm", "Režim prevádzky", "Stráži", "Vypnutý"],
      ["printer", "IP", "Tlačiareň", "Toner", "18 %"],
      ["server", "IT", "Server", "Posledná záloha", "Úspešná"],
      ["computer", "PC", "Počítač", "Stav siete", "Dostupný"],
      ["sensors", "CO₂", "Senzory", "Kvalita vzduchu", "720 ppm"],
      ["camera", "KA", "Kamery", "Stav pripojenia", "Dostupné"],
      ["network", "SI", "Sieť", "DNS a dostupnosť", "Bez výpadku"],
      ["charger", "EV", "Firemné nabíjanie", "Aktívne nabíjačky", "2 zo 4"],
    ],
  },
};

const $ = selector => document.querySelector(selector);
const tabs = [...document.querySelectorAll("[role=tab]")];
const deviceGrid = $("#device-grid");
const panel = $("#device-panel");
const deviceStatus = $("#device-status");
let mode = "home";
let devices = { ...demos[mode].initial };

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

function renderDevices(restoreFocus) {
  deviceGrid.replaceChildren(...demos[mode].devices.map(([key, icon, name, subtitle, on, off]) => {
    const card = element("article", "device");
    const symbol = element("span", "device-icon", icon);
    symbol.setAttribute("aria-hidden", "true");
    const bottom = element("div", "device-bottom");
    const value = off == null ? on : devices[key] ? on : off;
    bottom.append(element("span", "device-value", key === "climate" && devices.climate ? devices.temperature + " °C" : value));
    if (off != null) {
      const button = control(key, name, null, "toggle");
      button.setAttribute("role", "switch");
      button.setAttribute("aria-checked", String(devices[key]));
      bottom.append(button);
    }
    card.append(symbol, element("h4", null, name), element("p", null, subtitle), bottom);
    if (key === "climate" && devices.climate) {
      const stepper = element("div", "stepper");
      stepper.append(control("temperature-down", "Znížiť teplotu klímy", "−", "device-button"),
        control("temperature-up", "Zvýšiť teplotu klímy", "+", "device-button"));
      card.append(stepper);
    }
    return card;
  }));
  if (restoreFocus) {
    [...deviceGrid.querySelectorAll("button")].find(button => button.dataset.control === restoreFocus)?.focus();
  }
}

function selectDemo(tab, focus = false) {
  mode = tab.dataset.mode;
  const demo = demos[mode];
  devices = { ...demo.initial };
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
    deviceStatus.textContent = "Nastavená teplota " + devices.temperature + " °C.";
  } else {
    devices[key] = !devices[key];
    const [, , name, , on, off] = demos[mode].devices.find(device => device[0] === key);
    deviceStatus.textContent = name + " · " + (devices[key] ? on : off);
  }
  renderDevices(key);
});

$("#apply-scene").addEventListener("click", () => {
  devices = { ...demos[mode].scene };
  renderDevices();
  deviceStatus.textContent = demos[mode].sceneName + " je v ukážke aktívna.";
});
$("#reset-demo").addEventListener("click", () => {
  devices = { ...demos[mode].initial };
  renderDevices();
  deviceStatus.textContent = "Ukážka je v pôvodnom stave.";
});
renderDevices();

const presets = {
  office: [3, 3, 260, .22, 16000, 8, .13, 12000, 40, .22, .07],
  home: [.25, 2, 320, .20, 5000, 7, .15, 3000, 35, .20, .06],
};
const fields = ["lightPower", "lightHours", "days", "electric", "heating", "heatPercent", "heatPrice", "ev", "evPercent", "evBefore", "evAfter"];
const euro = new Intl.NumberFormat("sk-SK", { style: "currency", currency: "EUR" });
const kwh = new Intl.NumberFormat("sk-SK", { maximumFractionDigits: 1 });
const calculator = $("#calculator");
const presetButtons = [...document.querySelectorAll("[data-preset]")];

function computeSavings() {
  const inputs = fields.map(key => calculator.elements.namedItem(key));
  const valid = inputs.every(input => input.validity.valid && Number.isFinite(input.valueAsNumber));
  if (!valid) {
    ["#savings-total", "#out-light", "#out-heat", "#out-ev"].forEach(selector => { $(selector).textContent = "—"; });
    $("#energy-note").textContent = "Skontrolujte zadané hodnoty. Percentá musia byť od 0 do 100 a deň má najviac 24 hodín.";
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
  $("#energy-note").textContent = "Svetlá a kúrenie spolu ušetria približne " + kwh.format(lightEnergy + heatEnergy)
    + " kWh ročne. Pri nabíjaní sa presunie " + kwh.format(evShift) + " kWh a zmení sa cena za energiu.";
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
    if (link.dataset.offer.includes("Firma")) brief.elements.namedItem("space").value = "Firma";
    if (link.dataset.offer.includes("Domácnosť")) brief.elements.namedItem("space").value = "Domácnosť";
  });
});

brief.addEventListener("submit", event => {
  event.preventDefault();
  const values = new FormData(brief);
  const description = String(values.get("description")).trim();
  const status = $("#form-status");
  if (!description) {
    status.textContent = "Napíšte krátky opis toho, čo potrebujete.";
    brief.elements.namedItem("description").focus();
    return;
  }
  const text = ["Podklady ku konzultácii – Smart Dom Servis", "", "Typ priestoru: " + values.get("space"),
    "Mám záujem o: " + values.get("offer"), "", description].join("\n");
  const url = URL.createObjectURL(new Blob([text], { type: "text/plain;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = "smart-dom-servis-konzultacia.txt";
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
  status.textContent = "Podklady sa stiahli ako textový súbor.";
});

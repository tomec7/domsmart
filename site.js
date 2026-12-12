"use strict";

const examples = {
  home: {
    title: "Energia a nabíjanie",
    metrics: [["Výroba FV", "4,8", "kW"], ["Dom", "0,9", "kW"], ["Nabíjanie auta", "3,6", "kW"]],
    chart: "Výroba fotovoltiky počas dňa",
    bars: [3, 5, 9, 15, 23, 30, 43, 55, 69, 82, 91, 95, 92, 82, 71, 51, 42, 34, 24, 14, 8, 4, 3, 2],
    rule: "Nabíjanie z prebytku FV",
    explanation: "Upozornenie, keď je dosť energie na nabíjanie auta.",
  },
  office: {
    title: "Energia a prostredie prevádzky",
    metrics: [["Odber zo siete", "2,4", "kW"], ["Teplota", "22,1", "°C"], ["Koncentrácia CO₂", "620", "ppm"]],
    chart: "Odber zo siete počas prevádzky",
    bars: [10, 10, 15, 23, 60, 72, 81, 76, 80, 83, 58, 61, 68, 73, 71, 92, 79, 63, 53, 44, 26, 22, 16, 11],
    rule: "Ovládanie podľa otváracích hodín",
    explanation: "Po zatvorení prevádzky sa vypnú vybrané svetlá a upraví sa kúrenie.",
  },
};

const tabs = [...document.querySelectorAll("[role=tab]")];
const panel = document.querySelector("#sample-panel");
const bars = document.querySelector("#chart-bars");
const title = document.querySelector("#sample-title");
const metrics = document.querySelector("#sample-metrics");

function selectSample(tab, focus = false) {
  const sample = examples[tab.dataset.mode];
  for (const candidate of tabs) {
    candidate.setAttribute("aria-selected", String(tab === candidate));
    candidate.tabIndex = tab === candidate ? 0 : -1;
  }
  panel.setAttribute("aria-labelledby", tab.id);
  panel.dataset.mode = tab.dataset.mode;
  title.textContent = sample.title;
  document.querySelector("#chart-title").textContent = sample.chart;
  document.querySelector("#rule-title").textContent = sample.rule;
  document.querySelector("#rule-text").textContent = sample.explanation;
  metrics.replaceChildren(...sample.metrics.map(([label, amount, unit]) => {
    const card = document.createElement("div");
    const caption = document.createElement("span");
    const number = document.createElement("strong");
    const suffix = document.createElement("small");
    card.className = "metric";
    caption.textContent = label;
    number.textContent = amount + " ";
    suffix.textContent = unit;
    number.append(suffix);
    card.append(caption, number);
    return card;
  }));
  bars.setAttribute("aria-label", sample.chart + " v kW. Ilustračné údaje.");
  bars.replaceChildren(...sample.bars.map(height => {
    const bar = document.createElement("i");
    bar.style.setProperty("--height", height + "%");
    return bar;
  }));
  if (focus) tab.focus();
}

tabs.forEach((tab, index) => {
  tab.addEventListener("click", () => selectSample(tab));
  tab.addEventListener("keydown", event => {
    const targets = {ArrowLeft: (index + tabs.length - 1) % tabs.length, ArrowRight: (index + 1) % tabs.length, Home: 0, End: tabs.length - 1};
    if (!Object.hasOwn(targets, event.key)) return;
    event.preventDefault();
    selectSample(tabs[targets[event.key]], true);
  });
});
selectSample(tabs[0]);

document.querySelector("#brief-form").addEventListener("submit", event => {
  event.preventDefault();
  const values = new FormData(event.currentTarget);
  const description = String(values.get("description")).trim();
  const status = document.querySelector("#form-status");
  if (!description) {
    status.textContent = "Napíšte krátky opis toho, čo potrebujete.";
    document.querySelector("#description").focus();
    return;
  }
  const text = ["Dopyt pre Smart Dom Servis", "", "Typ priestoru: " + values.get("space"),
    "Čo potrebujem: " + values.get("need"), "", description].join("\n");
  const url = URL.createObjectURL(new Blob([text], {type: "text/plain;charset=utf-8"}));
  const link = document.createElement("a");
  link.href = url;
  link.download = "smart-dom-servis-dopyt.txt";
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
  status.textContent = "Dopyt je pripravený na stiahnutie.";
});

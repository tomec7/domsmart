"use strict";

(() => {
  const panel = document.querySelector("#smarty-panel");
  const launch = document.querySelector("#smarty-launch");
  const close = document.querySelector("#smarty-close");
  const log = document.querySelector("#smarty-log");
  const form = document.querySelector("#smarty-form");
  const input = document.querySelector("#smarty-question");
  const send = form.querySelector("button");
  const status = document.querySelector("#smarty-status");
  const suggestionButtons = [...document.querySelectorAll("[data-smarty-question]")];
  const plans = [...document.querySelectorAll("#cennik .plan")];
  const questions = [];
  let previousTopic = "";
  let busy = false;

  function price(part, includeTiming = false) {
    return plans.filter(part).map(plan => {
      const title = plan.querySelector("h4").textContent;
      const amount = plan.querySelector(".price").textContent.trim().replace(/\s+/g, " ");
      const timing = plan.querySelector(".term")?.textContent;
      return `${title} — ${amount}${includeTiming && timing ? ` (${timing.toLowerCase()})` : ""}`;
    }).join("\n");
  }

  const english = window.domSmartEnglish?.smarty;
  const installation = timing => price(plan => !plan.classList.contains("monthly"), timing);
  const maintenance = () => price(plan => plan.classList.contains("monthly"));
  const business = () => price(plan => plan.querySelector("[data-offer]")?.dataset.offer === "Firma Pilot", true);
  const topics = english?.topics({ installation, maintenance, business }) ?? {
    prices: { terms: ["cen", "stoj", "kolko", "rozpocet", "balik", "poplat"], link: ["Cenník", "#cennik"], answer: () => `${installation(false)}\n\nKonečnú cenu potvrdíme po konzultácii. Hardvér a elektroinštalácia sa naceňujú samostatne. Ide o domácnosť alebo firmu?` },
    timing: { terms: ["termin", "trva", "pracovn", "rychlo", "dodani", "kedy"], link: ["Cenník a termíny", "#cennik"], answer: () => `${installation(true)}\n\nTermín počítame od potvrdenia rozsahu a sprístupnenia pripravených zariadení.` },
    support: { terms: ["pausal", "sprav", "servis", "udrzb", "podpor", "mesac", "aktualiz", "zaloh", "mam home assistant", "existujuci"], link: ["Mesačná správa", "#cennik"], answer: () => `Vieme prevziať aj existujúci Home Assistant. Začneme prehliadkou konfigurácie a záloh. Mesačná správa je voliteľná.\n\n${maintenance()}` },
    energy: { terms: ["fotovolt", "solarn", "menic", "prebyt", "elektromobil", "wallbox", "nabij", "tesl", "bateri", "spotreb"], link: ["Interaktívna ukážka", "#ukazky"], answer: () => "Pri kompatibilnom meniči vieme zobraziť výrobu fotovoltiky, spotrebu a odber zo siete. Pri kompatibilnom wallboxe sa dá riadiť nabíjanie podľa prebytku po odrátaní spotreby domu. Pri nabíjačke bez rozhrania na ovládanie môžeme zobraziť merania alebo nastaviť upozornenie. Aký model meniča a nabíjačky máte?" },
    climate: { terms: ["klim", "kuren", "vykur", "termost", "tepelne cerpad", "vetran", "tienen"], link: ["Ukážka riadenia klimatizácie", "#hvac-demo"], answer: () => "Kompatibilnú klimatizáciu alebo vykurovanie vieme riadiť podľa teploty, rozvrhu, obsadenosti alebo dostupného prebytku z fotovoltiky. Pri návrhu rátame aj s ručným ovládaním. Aký model klimatizácie alebo termostatu používate?" },
    company: { terms: ["firma", "firmy", "prevadzk", "kancel", "sklad", "prevadzke", "pilot", "zasadack", "zony"], link: ["Firemný pilot", "#cennik"], answer: () => `Na začiatok sa dá vybrať jedna prevádzka a do troch zón. Môžeme riešiť svetlá podľa obsadenosti, útlm kúrenia či upozornenia zo senzorov.\n\n${business()}. Ktorá zóna alebo úloha vám dnes berie najviac času?` },
    compatibility: { terms: ["kompat", "zariad", "znack", "model", "zigbee", "zigbe", "matter", "shelly", "tuya", "aqara", "ikea", "philips", "hue", "tapo", "sonoff", "reolink", "onvif", "apple"], link: ["Prehľad integrácií", "#integracie"], answer: () => "Začíname zoznamom presných modelov a tým, čo má každé zariadenie robiť. Rovnaká značka môže mať rôzne možnosti podľa modelu a spôsobu pripojenia. Napíšte typ zariadenia a model. Ak otázka vyžaduje overenie konkrétneho modelu, môžete ho priložiť k dopytu." },
    home: { terms: ["domacn", "svetl", "zasuv", "zaluz", "zavlah", "smart home", "media", "kamera", "alarm", "senzor", "tlaciaren", "tlaciarn", "server", "pocitac"], link: ["Vyskúšať ovládanie", "#ukazky"], answer: () => "Svetlá, zásuvky, žalúzie, kúrenie, senzory a ďalšie kompatibilné zariadenia sa dajú spojiť do jedného ovládania. Napríklad scéna Odchod zhasne svetlá, vypne vybrané zásuvky a stíši kúrenie. Čo chcete ovládať ako prvé?" },
    access: { terms: ["vzdial", "pristup", "internet", "offline", "bezpec", "sukrom", "hesl", "lokal"], link: ["Praktické otázky", "#faq-title"], answer: () => "Prístup na diaľku a jeho rozsah sa dohodnú pri nasadení. Účet vlastníka ostáva u vás a servisný prístup môžete odobrať. Základné ručné ovládanie kompatibilných lokálnych zariadení môže fungovať aj bez internetu. Prihlasovacie údaje do chatu neposielajte." },
    contact: { terms: ["kontakt", "konzult", "ozvat", "zavolat", "mail", "ponuku", "dopyt", "clovek"], link: ["Bezplatná konzultácia", "#konzultacia"], answer: () => "Prvých 30 minút konzultácie je bezplatných. Stačí uviesť typ priestoru, čo chcete zlepšiť a ktoré zariadenia už máte. Tlačidlom Pripraviť dopyt presuniem vaše otázky do formulára. Tam ich môžete upraviť a odoslať." },
    demo: { terms: ["ukazk", "demo", "vyskus", "dashboard", "ovladaci panel"], link: ["Interaktívny dashboard", "#ukazky"], answer: () => "V ukážke si môžete vyskúšať domácnosť aj firmu. Ovládajte virtuálne svetlá, zásuvky, kúrenie či žalúzie a pozrite si animáciu fotovoltiky a nabíjania. Hodnoty a zariadenia v deme sú modelové." }
  };

  function normalize(value) {
    return value.toLocaleLowerCase(pageLocale).normalize("NFD").replace(/\p{Diacritic}/gu, "");
  }

  function ranked(question) {
    const text = normalize(question);
    return Object.entries(topics).map(([id, topic]) => ({
      id,
      score: topic.terms.reduce((score, term) => score + (text.includes(term) ? term.includes(" ") ? 3 : 1 : 0), 0)
    })).filter(result => result.score > 0).sort((a, b) => b.score - a.score);
  }

  async function localModelRoute(question, candidates) {
    if (!window.LanguageModel || candidates.length < 2) return [];
    const model = window.LanguageModel;
    const options = {
      expectedInputs: [{ type: "text", languages: english ? ["en"] : ["en", "sk"] }],
      expectedOutputs: [{ type: "text", languages: ["en"] }]
    };
    let session;
    const timeout = AbortSignal.timeout(2500);
    try {
      if (await model.availability(options) !== "available") return [];
      session = await model.create({ ...options, signal: timeout });
      const ids = candidates.map(candidate => candidate.id);
      const result = await session.prompt(
        `Choose up to two labels from this list for the customer's DomSmart question. Return only the matching label IDs in order, comma-separated. Use none if unsure. Labels: ${ids.map(id => id + " (" + topics[id].link[0] + ")").join(", ")}. Customer text: ${JSON.stringify(question)}`,
        { signal: timeout }
      );
      return [...new Set(result.toLowerCase().split(/[^a-z]+/).filter(id => ids.includes(id)))].slice(0, 2);
    } catch {
      return [];
    } finally {
      session?.destroy();
    }
  }

  function addMessage(role, text, links = []) {
    const message = document.createElement("article");
    message.className = "smarty-message " + role;
    const author = document.createElement("span");
    author.className = "smarty-sr";
    author.textContent = role === "visitor" ? (english?.ui.you ?? "Vy: ") : "Smarty: ";
    const content = document.createElement("p");
    content.textContent = text;
    message.append(author, content);
    for (const [label, url] of links) {
      const link = document.createElement("a");
      link.href = url;
      link.textContent = label;
      link.addEventListener("click", () => toggle(false, false));
      message.append(link);
    }
    log.append(message);
    log.scrollTop = log.scrollHeight;
  }

  function toggle(open, restoreFocus = true) {
    panel.hidden = !open;
    launch.setAttribute("aria-expanded", String(open));
    if (open) panel.querySelector("h2").focus();
    else if (restoreFocus) launch.focus();
  }

  async function respond(question) {
    if (busy) return;
    busy = true;
    send.disabled = true;
    questions.push(question);
    if (questions.length > 10) questions.shift();
    addMessage("visitor", question);
    status.textContent = english?.ui.searching ?? "Smarty hľadá odpoveď…";
    try {
      const text = normalize(question);
      const results = ranked(question);
      const related = (english?.related ?? /\b(a|aj|to|este|tam|ten|tom|tento|funguje)\b/).test(text);
      let ids = await localModelRoute(question, results);
      if (!ids.length) {
        ids = results.slice(0, 2).filter(result => result === results[0] || result.score >= 2).map(result => result.id);
      }
      if (!ids.length && related && previousTopic) ids = [previousTopic];
      if (ids.length) {
        previousTopic = ids[0];
        addMessage("assistant", ids.map(id => topics[id].answer()).join("\n\n"), ids.map(id => topics[id].link));
      } else {
        const greeting = (english?.greeting ?? /^(ahoj|dobry den|dobry vecer|cau|zdravim)[ !.]*$/).test(text);
        const thanks = (english?.thanks ?? /^(dakujem|vdaka|dik)[ !.]*$/).test(text);
        if (greeting) addMessage("assistant", english?.ui.greetings ?? "Dobrý deň! Čo chcete ovládať alebo zlepšiť? Môžem vám pomôcť vybrať ďalší krok pre domácnosť aj firmu.");
        else if (thanks) addMessage("assistant", english?.ui.thankYou ?? "Rado sa stalo. Ak chcete prejsť konkrétny projekt, pripravíme krátky dopyt na konzultáciu.", [topics.contact.link]);
        else addMessage("assistant", english?.ui.unknown ?? "Toto neviem spoľahlivo potvrdiť z informácií DomSmart. Skúste doplniť, čo chcete dosiahnuť, a označenie zariadenia. Ak potrebujete konkrétne overenie, pripravte dopyt.", [topics.contact.link]);
      }
    } finally {
      status.textContent = "";
      send.disabled = false;
      busy = false;
    }
  }

  launch.hidden = false;
  launch.addEventListener("click", () => toggle(panel.hidden));
  close.addEventListener("click", () => toggle(false));
  panel.addEventListener("keydown", event => {
    if (event.key === "Escape") toggle(false);
  });
  form.addEventListener("submit", event => {
    event.preventDefault();
    const question = input.value.trim();
    if (!question || busy) return;
    input.value = "";
    void respond(question);
    input.focus();
  });
  for (const button of suggestionButtons) {
    button.addEventListener("click", () => { void respond(button.dataset.smartyQuestion); });
  }
  document.querySelector("#smarty-contact").addEventListener("click", () => {
    const request = document.querySelector("#brief-form textarea[name=description]");
    if (questions.length) {
      const brief = (english?.ui.briefTitle ?? "Otázky zo Smartyho:") + "\n" + questions.slice(-4).map(question => "• " + question).join("\n");
      if (!request.value.trim()) request.value = brief.slice(0, request.maxLength);
    }
    toggle(false, false);
    window.location.hash = "konzultacia";
    request.focus({ preventScroll: true });
    document.querySelector("#konzultacia").scrollIntoView();
  });
})();

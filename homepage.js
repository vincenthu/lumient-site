"use strict";

document.documentElement.classList.add("enhanced");

const nav = document.querySelector("#primary-nav");
const navBar = document.querySelector(".nav");
const navToggle = document.querySelector(".nav-toggle");

function setMenu(open) {
  nav.classList.toggle("open", open);
  navToggle.setAttribute("aria-expanded", String(open));
}
navToggle.addEventListener("click", () => setMenu(!nav.classList.contains("open")));
document.addEventListener("click", event => {
  if (event.target.closest("a") || !navBar.contains(event.target)) setMenu(false);
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && nav.classList.contains("open")) {
    setMenu(false);
    navToggle.focus();
  }
});
navBar.addEventListener("focusout", event => {
  if (!navBar.contains(event.relatedTarget)) setMenu(false);
});
matchMedia("(max-width: 760px)").addEventListener("change", () => setMenu(false));

function setupHomepageContent(root) {
  for (const example of root.querySelectorAll(".example")) {
    const figures = example.querySelectorAll(".figure-value");

    function showEvidence(selected) {
      for (const figure of figures) {
        const active = figure === selected;
        figure.setAttribute("aria-pressed", String(active));
        root.getElementById(figure.getAttribute("aria-controls")).hidden = !active;
      }
    }

    showEvidence(example.querySelector('.figure-value[aria-pressed="true"]'));
    for (const figure of figures) {
      figure.disabled = false;
      figure.addEventListener("click", () => showEvidence(figure));
    }
  }

  const activatePanel = new Map();
  for (const group of root.querySelectorAll("[data-tabs]")) {
    const strip = group.querySelector(":scope > [role=tablist]");
    const tabs = Array.from(strip.querySelectorAll("[role=tab]"));
    const panels = tabs.map(tab => root.getElementById(tab.getAttribute("aria-controls")));
    const isDemo = group.hasAttribute("data-demo");
    const player = isDemo ? group.querySelector("[data-demo-play]") : null;
    const progress = isDemo ? group.querySelector("[data-demo-progress]") : null;
    let current = 0;
    let timer;

    function select(index) {
      current = index;
      tabs.forEach((tab, i) => {
        const selected = i === index;
        tab.setAttribute("aria-selected", String(selected));
        tab.tabIndex = selected ? 0 : -1;
        panels[i].hidden = !selected;
      });
      if (progress) progress.textContent = `Step ${index + 1} of ${tabs.length}`;
    }

    function stop() {
      if (!player) return;
      clearInterval(timer);
      timer = undefined;
      group.classList.remove("is-playing");
      player.textContent = current === tabs.length - 1 ? "Replay walkthrough" : "Play walkthrough";
    }

    function choose(index) {
      select(index);
      stop();
    }

    tabs.forEach((tab, index) => {
      activatePanel.set(panels[index], () => choose(index));
      tab.addEventListener("click", () => choose(index));
      tab.addEventListener("keydown", event => {
        const targets = {
          ArrowLeft: (index + tabs.length - 1) % tabs.length,
          ArrowRight: (index + 1) % tabs.length,
          Home: 0,
          End: tabs.length - 1
        };
        if (!(event.key in targets)) return;
        event.preventDefault();
        const target = targets[event.key];
        choose(target);
        tabs[target].focus();
      });
    });
    choose(Math.max(0, tabs.findIndex(tab => tab.getAttribute("aria-selected") === "true")));

    if (player) {
      const approval = group.querySelector("[data-demo-approve]");
      const status = group.querySelector("[data-demo-status]");
      player.addEventListener("click", () => {
        if (timer !== undefined) {
          stop();
          return;
        }
        if (current === tabs.length - 1) {
          approval.disabled = false;
          approval.textContent = "Approve example";
          status.textContent = "Ready for review";
          select(0);
        }
        group.classList.add("is-playing");
        player.textContent = "Pause walkthrough";
        timer = setInterval(() => {
          if (group.closest("[hidden]")) {
            stop();
            return;
          }
          select(current + 1);
          if (current === tabs.length - 1) stop();
        }, 2500);
      });
      approval.addEventListener("click", () => {
        approval.disabled = true;
        approval.textContent = "Example approved";
        status.textContent = "Approved figures are ready for the lender report and your internal dashboard.";
      });
    }
  }

  return id => {
    const target = root.getElementById(id);
    const panels = [];
    for (let panel = target?.closest("[role=tabpanel]"); panel; panel = panel.parentElement.closest("[role=tabpanel]")) {
      panels.unshift(panel);
    }
    for (const panel of panels) activatePanel.get(panel)?.();
    return target;
  };
}

const revealHomepageSection = setupHomepageContent(document);
function followHomepageHash() {
  if (!location.hash) return;
  revealHomepageSection(location.hash.slice(1))?.scrollIntoView();
}
window.addEventListener("hashchange", followHomepageHash);
followHomepageHash();

if (new URLSearchParams(location.search).get("sent") === "1") {
  document.getElementById("df-sent").hidden = false;
}

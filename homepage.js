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
matchMedia("(max-width: 680px)").addEventListener("change", () => setMenu(false));

for (const example of document.querySelectorAll(".example")) {
  const figures = example.querySelectorAll(".figure-value");

  function showEvidence(selected) {
    for (const figure of figures) {
      const active = figure === selected;
      figure.setAttribute("aria-pressed", String(active));
      document.getElementById(figure.getAttribute("aria-controls")).hidden = !active;
    }
  }

  showEvidence(example.querySelector('.figure-value[aria-pressed="true"]'));
  for (const figure of figures) {
    figure.disabled = false;
    figure.addEventListener("click", () => showEvidence(figure));
  }
}

if (new URLSearchParams(location.search).get("sent") === "1") {
  document.getElementById("df-sent").hidden = false;
}

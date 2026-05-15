import { WizardApp } from "./wizard.js";

function injectButton(root) {
  // Soporta jQuery (html[0]) y HTMLElement plano (V14)
  const el = root instanceof HTMLElement ? root : root[0];
  if (!el) return;
  const actions = el.querySelector(".header-actions");
  if (!actions) return;
  // Evitar duplicados
  if (actions.querySelector(".character-wizard-btn")) return;
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "character-wizard-btn";
  btn.innerHTML = '<i class="fas fa-hat-wizard"></i> Nuevo Personaje';
  btn.addEventListener("click", () => new WizardApp().render({ force: true }));
  actions.prepend(btn);
}

Hooks.once("ready", () => {
  // Inyectar en el directory ya renderizado
  const existing = document.querySelector("#actors .header-actions");
  if (existing && !existing.querySelector(".character-wizard-btn")) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "character-wizard-btn";
    btn.innerHTML = '<i class="fas fa-hat-wizard"></i> Nuevo Personaje';
    btn.addEventListener("click", () => new WizardApp().render({ force: true }));
    existing.prepend(btn);
  }

  // Hook para re-renders futuros (cambio de tab, refresh, etc.)
  Hooks.on("renderActorDirectory", (_app, html) => injectButton(html));
});

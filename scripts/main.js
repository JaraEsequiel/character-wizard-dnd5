import { WizardApp } from "./wizard.js";
import { LevelUpWizardApp } from "./levelup.js";

// ── Configuración ─────────────────────────────────────────────────────────────

Hooks.once("init", () => {
  game.settings.register("character-wizard", "shopActorId", {
    name: "ID del Actor Tienda",
    hint: "Creado automáticamente por el módulo.",
    scope: "world",
    config: false,
    type: String,
    default: "",
  });
});

// ── Inyección del botón ───────────────────────────────────────────────────────

function injectButton(root) {
  const el = root instanceof HTMLElement ? root : root[0];
  if (!el) return;
  const actions = el.querySelector(".header-actions");
  if (!actions) return;
  if (actions.querySelector(".character-wizard-btn")) return;
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "character-wizard-btn";
  btn.innerHTML = '<i class="fas fa-hat-wizard"></i> Nuevo Personaje';
  btn.addEventListener("click", () => new WizardApp().render({ force: true }));
  actions.prepend(btn);
}

Hooks.on("getActorSheetHeaderButtons", (sheet, buttons) => {
  const actor = sheet.actor;
  if (!actor || actor.type !== "character") return;
  if (!actor.isOwner) return;
  const classItem = actor.items.find(i => i.type === "class");
  if (!classItem) return;
  buttons.unshift({
    label: "Subir de Nivel",
    class: "character-wizard-levelup-btn",
    icon: "fas fa-arrow-up",
    onclick: () => new LevelUpWizardApp(actor).render({ force: true })
  });
});

Hooks.once("tidy5e-sheet.ready", (api) => {
  api.registerActorHeaderControls({
    controls: [
      {
        icon: "fas fa-arrow-up",
        label: "Subir de Nivel",
        visible() {
          const actor = this.actor ?? this.document;
          if (!actor || actor.type !== "character") return false;
          if (!actor.isOwner) return false;
          return !!actor.items.find(i => i.type === "class");
        },
        async onClickAction() {
          const actor = this.actor ?? this.document;
          if (actor) {
            new LevelUpWizardApp(actor).render({ force: true });
          }
        }
      }
    ]
  });
});

Hooks.once("ready", async () => {
  const existing = document.querySelector("#actors .header-actions");
  if (existing && !existing.querySelector(".character-wizard-btn")) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "character-wizard-btn";
    btn.innerHTML = '<i class="fas fa-hat-wizard"></i> Nuevo Personaje';
    btn.addEventListener("click", () => new WizardApp().render({ force: true }));
    existing.prepend(btn);
  }
  Hooks.on("renderActorDirectory", (_app, html) => injectButton(html));

  // Auto-crear tienda de equipo (solo GM)
  if (game.user.isGM) {
    _ensureShopActor().catch(err => console.error("Character Wizard | Error creando tienda:", err));
  }
});

// ── Tienda de equipo ──────────────────────────────────────────────────────────

async function _ensureShopActor() {
  // Buscar por flag de módulo para sobrevivir renombres
  let shopActor = game.actors.find(a => a.getFlag("character-wizard", "isShop") === true);

  if (!shopActor) {
    console.log("Character Wizard | Creando actor de tienda...");

    shopActor = await Actor.create({
      name: "Tienda de Equipo Inicial",
      type: "npc",
      img: "icons/environment/settlement/market-stall.webp",
      flags: {
        "character-wizard": { isShop: true },
        "item-piles": {
          data: {
            enabled: true,
            type: "merchant",
            displayTokenType: false,
            activePlayers: false,
            infiniteQuantity: true,
            keepZeroQuantity: false,
            purchaseOnly: false,
            hideItemsWithZeroCost: true,
            logMerchantActivity: false,
            tax: 0,
          },
        },
      },
    });

    await _populateShopItems(shopActor);
    ui.notifications.info(`Character Wizard | Tienda "${shopActor.name}" creada y equipada.`);
  }

  await game.settings.set("character-wizard", "shopActorId", shopActor.id);
  return shopActor;
}

async function _populateShopItems(actor) {
  const VALID_TYPES = new Set(["weapon", "equipment", "tool", "consumable", "backpack"]);
  const items = [];

  for (const pack of game.packs) {
    if (pack.metadata.packageName !== "dnd5e") continue;
    if (pack.metadata.type !== "Item") continue;
    try {
      const docs = await pack.getDocuments();
      for (const doc of docs) {
        if (!VALID_TYPES.has(doc.type)) continue;
        const obj = doc.toObject();
        delete obj._id;
        items.push(obj);
      }
    } catch (_) {}
  }

  if (!items.length) return;

  // Crear en lotes para no saturar la request
  const BATCH = 100;
  for (let i = 0; i < items.length; i += BATCH) {
    await actor.createEmbeddedDocuments("Item", items.slice(i, i + BATCH));
  }
  console.log(`Character Wizard | Tienda equipada con ${items.length} ítems.`);
}

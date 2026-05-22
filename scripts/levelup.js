// scripts/levelup.js
import { WizardApp } from "./wizard.js";

const { ApplicationV2, HandlebarsApplicationMixin } = foundry.applications.api;

const SKILL_ES = {
  acr: "Acrobacias",      ani: "Trato con Animales", arc: "Arcano",
  ath: "Atletismo",       dec: "Engaño",             his: "Historia",
  ins: "Perspicacia",     itm: "Intimidación",       inv: "Investigación",
  med: "Medicina",        nat: "Naturaleza",          prc: "Percepción",
  prf: "Actuación",       per: "Persuasión",          rel: "Religión",
  slt: "Juego de Manos", ste: "Sigilo",              sur: "Supervivencia",
};

export class LevelUpWizardApp extends HandlebarsApplicationMixin(ApplicationV2) {
  
  constructor(actor, options = {}) {
    super(options);
    this.actor = actor;
    
    // Buscar la clase embebida en el actor
    const classItem = actor.items.find(i => i.type === "class");
    if (!classItem) {
      ui.notifications.error("Este personaje no posee un item de clase asignado.");
      throw new Error("No class item found on actor.");
    }

    const currentLevel = classItem.system.levels ?? 1;
    const newLevel = currentLevel + 1;
    const hitDie = classItem.system.hitDie ?? 8;
    const conMod = actor.system.abilities?.con?.mod ?? 0;
    const hpAverage = Math.ceil(hitDie / 2) + 1;

    // Inicializar el estado de la subida de nivel
    this.#state = {
      step: 1,
      totalSteps: 3,
      actorName: actor.name,
      actorImg: actor.img || "icons/svg/mystery-man.svg",
      className: classItem.name,
      classIdentifier: classItem.system.identifier || classItem.name.toLowerCase().replace(/\s+/g, "-"),
      currentLevel,
      newLevel,
      hitDie,
      conMod,
      hpAverage,
      hpMode: "average", // "average" o "roll"
      rolledHP: null,
      hpResultAverage: hpAverage + conMod,
      hpResultRoll: 0,
      hpResult: hpAverage + conMod, // Se actualiza según el modo
      currentMaxHP: actor.system.attributes?.hp?.max ?? 10,
      newMaxHP: (actor.system.attributes?.hp?.max ?? 10) + (hpAverage + conMod),
      
      classAdvancements: {
        grantedItems: [],
        traitChoices: [],
        itemChoices: []
      },
      subclassChoice: {
        needed: false,
        chosen: null,
        options: []
      },
      subclassAdvancements: {
        grantedItems: [],
        traitChoices: [],
        itemChoices: []
      },
      spellsToLearn: 0,
      chosenSpells: [],
      chosenExpertise: [],
      
      _spellSearch: "",
      _cache: {
        spells: null
      },
      _loading: false
    };
  }

  static DEFAULT_OPTIONS = {
    id: "character-levelup-wizard",
    classes: ["character-wizard", "levelup-wizard"],
    window: { title: "Subida de Nivel", icon: "fas fa-arrow-alt-circle-up", resizable: false, minimizable: false },
    position: { width: 800, height: 600 },
    actions: {
      nextStep: LevelUpWizardApp.#nextStep,
      prevStep: LevelUpWizardApp.#prevStep,
      setHPMode: LevelUpWizardApp.#setHPMode,
      rollHP: LevelUpWizardApp.#rollHP,
      pickSubclass: LevelUpWizardApp.#pickSubclass,
      toggleExpertise: LevelUpWizardApp.#toggleExpertise,
      toggleLevelUpTrait: LevelUpWizardApp.#toggleLevelUpTrait,
      toggleLevelUpItemChoice: LevelUpWizardApp.#toggleLevelUpItemChoice,
      toggleLevelUpSpell: LevelUpWizardApp.#toggleLevelUpSpell,
      previewSpell: LevelUpWizardApp.#previewSpell,
      confirmLevelUp: LevelUpWizardApp.#confirmLevelUp
    }
  };

  static PARTS = {
    wizard: { template: "modules/character-wizard/templates/levelup.hbs", scrollable: [".wizard-body"] }
  };

  #state = {};

  // ── Contexto ──────────────────────────────────────────────────────────────

  async _prepareContext(_options) {
    const s = this.#state;

    // Cargar advancements y conjuros en el Paso 2 si no están cargados
    if (s.step === 2 && s.classAdvancements.grantedItems.length === 0 && s.classAdvancements.traitChoices.length === 0 && s.classAdvancements.itemChoices.length === 0) {
      s._loading = true;
      await this._loadSubclassChoice();
      await this._loadLevelUpAdvancements();
      await this._loadSpellcastingDetails();
      s._loading = false;
    }

    // Calcular HP dinámicamente según el modo seleccionado
    s.hpResult = s.hpMode === "average" ? s.hpResultAverage : s.hpResultRoll;
    s.newMaxHP = s.currentMaxHP + s.hpResult;

    // Generar dots de progreso
    const progressDots = [
      { step: 1, active: s.step === 1, done: s.step > 1, title: "Puntos de Golpe" },
      { step: 2, active: s.step === 2, done: s.step > 2, title: "Elecciones de Clase" },
      { step: 3, active: s.step === 3, done: s.step > 3, title: "Resumen y Confirmación" }
    ];

    // Preparar el contexto de Expertise si existe
    const expertiseData = this._buildExpertiseContext();

    // Comprobar si hay alguna elección en este paso
    const hasAnyChoices = (expertiseData !== null) || 
                          (s.classAdvancements.traitChoices.length > 0) || 
                          (s.classAdvancements.itemChoices.length > 0) || 
                          (s.subclassChoice.needed) ||
                          (s.subclassAdvancements.traitChoices.length > 0) ||
                          (s.subclassAdvancements.itemChoices.length > 0) ||
                          (s.spellsToLearn > 0);

    // Preparar etiquetas de resumen para el paso 3
    const chosenExpertiseLabels = s.chosenExpertise.map(k => SKILL_ES[k] || k);
    const chosenTraitLabels = [
      ...s.classAdvancements.traitChoices.flatMap(tc => 
        tc.options.filter(o => tc.chosen.includes(o.key)).map(o => o.label)
      ),
      ...s.subclassAdvancements.traitChoices.flatMap(tc => 
        tc.options.filter(o => tc.chosen.includes(o.key)).map(o => o.label)
      )
    ];
    const chosenItemChoiceLabels = [
      ...s.classAdvancements.itemChoices.flatMap(ic => 
        ic.poolItems.filter(p => ic.chosen.includes(p.uuid)).map(p => p.name)
      ),
      ...s.subclassAdvancements.itemChoices.flatMap(ic => 
        ic.poolItems.filter(p => ic.chosen.includes(p.uuid)).map(p => p.name)
      )
    ];

    // Enrich class traitChoices
    const enrichedTraitChoices = s.classAdvancements.traitChoices.map(tc => {
      const full = tc.chosen.length >= tc.count;
      const options = tc.options.map(opt => {
        const chosen = tc.chosen.includes(opt.key);
        const alreadyOwned = this.actor.system.skills?.[opt.key]?.value >= 1;
        return { 
          ...opt, 
          chosen, 
          alreadyOwned, 
          disabled: alreadyOwned || (full && !chosen) 
        };
      });
      return { ...tc, full, options };
    });

    // Enrich class itemChoices
    const enrichedItemChoices = s.classAdvancements.itemChoices.map(ic => {
      const full = ic.chosen.length >= ic.count;
      const poolItems = ic.poolItems.map(p => {
        const chosen = ic.chosen.includes(p.uuid);
        return { 
          ...p, 
          chosen, 
          disabled: p.alreadyOwned || (full && !chosen) 
        };
      });
      return { ...ic, full, poolItems };
    });

    // Enrich subclass traitChoices
    const enrichedSubclassTraitChoices = s.subclassAdvancements.traitChoices.map(tc => {
      const full = tc.chosen.length >= tc.count;
      const options = tc.options.map(opt => {
        const chosen = tc.chosen.includes(opt.key);
        const alreadyOwned = this.actor.system.skills?.[opt.key]?.value >= 1;
        return { 
          ...opt, 
          chosen, 
          alreadyOwned, 
          disabled: alreadyOwned || (full && !chosen) 
        };
      });
      return { ...tc, full, options };
    });

    // Enrich subclass itemChoices
    const enrichedSubclassItemChoices = s.subclassAdvancements.itemChoices.map(ic => {
      const full = ic.chosen.length >= ic.count;
      const poolItems = ic.poolItems.map(p => {
        const chosen = ic.chosen.includes(p.uuid);
        return { 
          ...p, 
          chosen, 
          disabled: p.alreadyOwned || (full && !chosen) 
        };
      });
      return { ...ic, full, poolItems };
    });

    // Fusionar para la interfaz
    const mergedGrantedItems = [
      ...s.classAdvancements.grantedItems,
      ...s.subclassAdvancements.grantedItems
    ];
    const mergedTraitChoices = [
      ...enrichedTraitChoices,
      ...enrichedSubclassTraitChoices
    ];
    const mergedItemChoices = [
      ...enrichedItemChoices,
      ...enrichedSubclassItemChoices
    ];

    // Cargar el nombre de la subclase elegida para el resumen
    let chosenSubclassName = "";
    if (s.subclassChoice.chosen) {
      const chosenOpt = s.subclassChoice.options.find(o => o.uuid === s.subclassChoice.chosen);
      chosenSubclassName = chosenOpt ? chosenOpt.name : "";
    }

    return {
      step: s.step,
      totalSteps: s.totalSteps,
      stepLabel: s.step === 1 ? "Puntos de Golpe" : s.step === 2 ? "Rasgos y Elecciones" : "Resumen Final",
      progressDots,
      canGoPrev: s.step > 1,
      canGoNext: this._canAdvanceStep(),
      isLastStep: s.step === s.totalSteps,
      state: {
        ...s,
        classAdvancements: {
          ...s.classAdvancements,
          grantedItems: mergedGrantedItems,
          traitChoices: mergedTraitChoices,
          itemChoices: mergedItemChoices
        }
      },
      hasAnyChoices,
      expertiseData,
      availableSpells: this._filterAndMarkSpells(),
      hasChosenExpertise: s.chosenExpertise.length > 0,
      chosenExpertiseLabels,
      hasChosenTraits: chosenTraitLabels.length > 0,
      chosenTraitLabels,
      hasChosenItemChoices: chosenItemChoiceLabels.length > 0,
      chosenItemChoiceLabels,
      chosenSubclassName,
      hasChosenSubclass: !!chosenSubclassName
    };
  }

  _onRender(_context, _options) {
    this.element.querySelector('[name="spellSearch"]')?.addEventListener("input", (e) => {
      this.#state._spellSearch = e.target.value;
      this.render();
    });
  }

  // ── Lógica de Negocio y Carga de Advancements ─────────────────────────────

  async _loadLevelUpAdvancements() {
    const s = this.#state;
    const classItem = this.actor.items.find(i => i.type === "class");
    if (!classItem) return;

    let advancements = [];

    // Intento 1: Leer del item embebido del actor
    if (classItem.system.advancement && classItem.system.advancement.length > 0) {
      advancements = WizardApp._normAdvancements(classItem.system);
    } else {
      // Intento 2: Buscar en compendios original
      const packId = classItem.flags.core?.sourceId?.split(".")?.slice(1, 3)?.join(".") || "dnd5e.classes24";
      const pack = game.packs.get(packId);
      if (pack) {
        const docId = classItem.flags.core?.sourceId?.split(".")?.pop();
        let doc = null;
        if (docId) doc = await pack.getDocument(docId);
        if (!doc) {
          const idx = await pack.getIndex();
          const entry = idx.find(e => e.name.toLowerCase() === classItem.name.toLowerCase() || e.system?.identifier === classItem.system?.identifier);
          if (entry) doc = await pack.getDocument(entry._id);
        }
        if (doc) advancements = WizardApp._normAdvancements(doc.system);
      }
    }

    const syncDoc = uuid => (typeof fromUuidSync === "function" ? fromUuidSync(uuid) : null);

    // Filtrar advancements del nuevo nivel o que tengan decisiones configuradas para este nivel
    for (const adv of advancements) {
      const cfg = adv.configuration ?? {};
      let isRelevant = false;
      let count = 1;

      if (adv.type === "ItemChoice") {
        const levelChoices = cfg.choices ?? {};
        if (levelChoices[s.newLevel] !== undefined) {
          isRelevant = true;
          count = levelChoices[s.newLevel].count ?? 1;
        } else if (adv.level === s.newLevel) {
          isRelevant = true;
          count = Object.values(levelChoices)[0]?.count ?? 1;
        }
      } else {
        if ((adv.level ?? 1) === s.newLevel) {
          isRelevant = true;
        }
      }

      if (!isRelevant) continue;

      if (adv.type === "ItemGrant") {
        // Rasgos automáticos
        for (const item of (cfg.items ?? [])) {
          if (!item.optional) {
            try {
              const doc = await fromUuid(item.uuid);
              if (doc) {
                s.classAdvancements.grantedItems.push({
                  uuid: item.uuid,
                  name: doc.name,
                  img: doc.img || "icons/svg/book.svg"
                });
              }
            } catch (_) {
              s.classAdvancements.grantedItems.push({
                uuid: item.uuid,
                name: item.uuid.split(".").pop(),
                img: "icons/svg/book.svg"
              });
            }
          }
        }
      } else if (adv.type === "Trait" && cfg.mode !== "expertise" && cfg.mode !== "mastery") {
        // Competencias generales
        const choices = cfg.choices ?? [];
        for (const choice of choices) {
          const pool = [...(choice.pool ?? [])];
          const count = choice.count ?? 1;
          const options = WizardApp._traitChoiceOptions("skills", pool);
          s.classAdvancements.traitChoices.push({
            advancementId: adv._id,
            count,
            options,
            chosen: [],
            title: adv.title || "Rasgo de Competencia"
          });
        }
      } else if (adv.type === "ItemChoice") {
        // Elecciones como Invocaciones del Warlock
        const poolUuids = (cfg.pool ?? []).map(p => (typeof p === "string" ? p : p?.uuid)).filter(Boolean);
        if (count > 0 && poolUuids.length > 0) {
          const poolItems = await Promise.all(poolUuids.map(async uuid => {
            try {
              const poolDoc = await fromUuid(uuid);
              const rawDesc = poolDoc?.system?.description?.value ?? "";
              const description = rawDesc
                .replace(/<[^>]*>/g, " ")
                .replace(/@UUID\[[^\]]*\]\{([^}]*)\}/g, "$1")
                .replace(/@\w+\[[^\]]*\]/g, "")
                .replace(/\[\[[^\]]*\]\]/g, "")
                .replace(/\s+/g, " ").trim().substring(0, 280);
              
              // Marcar si el actor ya tiene este feature en su inventario para no duplicar
              const alreadyOwned = this.actor.items.some(i => i.name.toLowerCase() === poolDoc?.name?.toLowerCase());

              return { 
                uuid, 
                name: poolDoc?.name ?? uuid.split(".").pop(), 
                img: poolDoc?.img ?? "icons/svg/book.svg", 
                description,
                alreadyOwned
              };
            } catch (_) {
              return { uuid, name: uuid.split(".").pop(), img: "icons/svg/book.svg", description: "", alreadyOwned: false };
            }
          }));
          
          // Ajustar la cantidad de opciones según las que ya tiene el actor
          const ownedCount = poolItems.filter(p => p.alreadyOwned).length;
          const adjustedCount = Math.max(0, count - ownedCount);

          if (adjustedCount > 0) {
            s.classAdvancements.itemChoices.push({ 
              advancementId: adv._id, 
              count: adjustedCount, 
              poolItems, 
              chosen: [],
              title: adv.title || "Características Elegibles" 
            });
          }
        }
      }
    }
  }

  static async _loadSubclasses(classIdentifier) {
    const list = [];
    for (const pack of game.packs) {
      if (pack.metadata.type !== "Item") continue;
      try {
        const index = await pack.getIndex({ fields: ["name", "img", "type", "system.classIdentifier", "system.description.value"] });
        for (const entry of index) {
          if (entry.type !== "subclass") continue;
          if (entry.system?.classIdentifier === classIdentifier) {
            const rawDesc = entry.system?.description?.value ?? "";
            const description = rawDesc
              .replace(/<[^>]*>/g, " ")
              .replace(/@UUID\[[^\]]*\]\{([^}]*)\}/g, "$1")
              .replace(/@\w+\[[^\]]*\]/g, "")
              .replace(/\[\[[^\]]*\]\]/g, "")
              .replace(/\s+/g, " ").trim().substring(0, 200);

            list.push({
              _id: entry._id,
              packId: pack.collection,
              uuid: `Compendium.${pack.collection}.Item.${entry._id}`,
              name: entry.name,
              img: entry.img || "icons/svg/book.svg",
              description
            });
          }
        }
      } catch (err) {
        console.error("Character Wizard | Error loading subclass index:", err);
      }
    }
    list.sort((a, b) => a.name.localeCompare(b.name));
    return list;
  }

  async _loadSubclassChoice() {
    const s = this.#state;
    const classItem = this.actor.items.find(i => i.type === "class");
    if (!classItem) return;

    // Comprobar si el actor ya tiene una subclase
    const hasSubclass = this.actor.items.some(i => i.type === "subclass");
    if (hasSubclass) {
      s.subclassChoice.needed = false;
      return;
    }

    // Comprobar si la clase tiene un avance de tipo Subclass en el nuevo nivel, o fallback a nivel 3
    const advancements = classItem.system.advancement ?? [];
    const subclassAdv = advancements.find(a => a.type === "Subclass");
    
    let isSubclassLevel = false;
    if (subclassAdv) {
      isSubclassLevel = subclassAdv.level === s.newLevel;
    } else {
      isSubclassLevel = s.newLevel === 3; // Fallback estándar
    }

    if (isSubclassLevel) {
      s.subclassChoice.needed = true;
      s.subclassChoice.options = await LevelUpWizardApp._loadSubclasses(s.classIdentifier);
    } else {
      s.subclassChoice.needed = false;
    }
  }

  async _loadSubclassAdvancements(uuid) {
    const s = this.#state;
    // Reiniciar avances de subclase
    s.subclassAdvancements = {
      grantedItems: [],
      traitChoices: [],
      itemChoices: []
    };

    if (!uuid) return;

    try {
      const subclassDoc = await fromUuid(uuid);
      if (!subclassDoc) return;

      const advancements = WizardApp._normAdvancements(subclassDoc.system);
      
      for (const adv of advancements) {
        const cfg = adv.configuration ?? {};
        let isRelevant = false;
        let count = 1;

        if (adv.type === "ItemChoice") {
          const levelChoices = cfg.choices ?? {};
          if (levelChoices[s.newLevel] !== undefined) {
            isRelevant = true;
            count = levelChoices[s.newLevel].count ?? 1;
          } else if (adv.level === s.newLevel) {
            isRelevant = true;
            count = Object.values(levelChoices)[0]?.count ?? 1;
          }
        } else {
          if ((adv.level ?? 1) === s.newLevel) {
            isRelevant = true;
          }
        }

        if (!isRelevant) continue;

        if (adv.type === "ItemGrant") {
          for (const item of (cfg.items ?? [])) {
            if (!item.optional) {
              try {
                const doc = await fromUuid(item.uuid);
                if (doc) {
                  s.subclassAdvancements.grantedItems.push({
                    uuid: item.uuid,
                    name: doc.name,
                    img: doc.img || "icons/svg/book.svg"
                  });
                }
              } catch (_) {
                s.subclassAdvancements.grantedItems.push({
                  uuid: item.uuid,
                  name: item.uuid.split(".").pop(),
                  img: "icons/svg/book.svg"
                });
              }
            }
          }
        } else if (adv.type === "Trait" && cfg.mode !== "expertise" && cfg.mode !== "mastery") {
          const choices = cfg.choices ?? [];
          for (const choice of choices) {
            const pool = [...(choice.pool ?? [])];
            const count = choice.count ?? 1;
            const options = WizardApp._traitChoiceOptions("skills", pool);
            s.subclassAdvancements.traitChoices.push({
              advancementId: adv._id,
              count,
              options,
              chosen: [],
              title: adv.title || "Rasgo de Subclase"
            });
          }
        } else if (adv.type === "ItemChoice") {
          const poolUuids = (cfg.pool ?? []).map(p => (typeof p === "string" ? p : p?.uuid)).filter(Boolean);
          if (count > 0 && poolUuids.length > 0) {
            const poolItems = await Promise.all(poolUuids.map(async poolUuid => {
              try {
                const poolDoc = await fromUuid(poolUuid);
                const rawDesc = poolDoc?.system?.description?.value ?? "";
                const description = rawDesc
                  .replace(/<[^>]*>/g, " ")
                  .replace(/@UUID\[[^\]]*\]\{([^}]*)\}/g, "$1")
                  .replace(/@\w+\[[^\]]*\]/g, "")
                  .replace(/\[\[[^\]]*\]\]/g, "")
                  .replace(/\s+/g, " ").trim().substring(0, 280);
                
                const alreadyOwned = this.actor.items.some(i => i.name.toLowerCase() === poolDoc?.name?.toLowerCase());

                return { 
                  uuid: poolUuid, 
                  name: poolDoc?.name ?? poolUuid.split(".").pop(), 
                  img: poolDoc?.img ?? "icons/svg/book.svg", 
                  description,
                  alreadyOwned
                };
              } catch (_) {
                return { uuid: poolUuid, name: poolUuid.split(".").pop(), img: "icons/svg/book.svg", description: "", alreadyOwned: false };
              }
            }));
            
            const ownedCount = poolItems.filter(p => p.alreadyOwned).length;
            const adjustedCount = Math.max(0, count - ownedCount);

            if (adjustedCount > 0) {
              s.subclassAdvancements.itemChoices.push({ 
                advancementId: adv._id, 
                count: adjustedCount, 
                poolItems, 
                chosen: [],
                title: adv.title || "Rasgo de Subclase" 
              });
            }
          }
        }
      }
    } catch (err) {
      console.error("Character Wizard | Error loading subclass advancements:", err);
    }
  }

  async _loadSpellcastingDetails() {
    const s = this.#state;
    const classItem = this.actor.items.find(i => i.type === "class");
    if (!classItem) return;

    // Comprobar si la clase base o la subclase elegida tienen spellcasting
    let spellcasting = classItem.system.spellcasting;
    let subclassDoc = null;

    if (s.subclassChoice.chosen) {
      try {
        subclassDoc = await fromUuid(s.subclassChoice.chosen);
        if (subclassDoc && subclassDoc.system.spellcasting) {
          spellcasting = subclassDoc.system.spellcasting;
        }
      } catch (_) {}
    }

    if (!spellcasting) {
      s.spellsToLearn = 0;
      s._cache.spells = null;
      s.chosenSpells = [];
      return;
    }

    // Obtener conjuros al nivel actual
    const currentC = WizardApp._calcSpellCounts({
      level: s.currentLevel,
      class: {
        name: classItem.name,
        img: classItem.img,
        identifier: classItem.system.identifier,
        spellcasting: spellcasting
      }
    });

    // Obtener conjuros al nivel destino
    const newC = WizardApp._calcSpellCounts({
      level: s.newLevel,
      class: {
        name: classItem.name,
        img: classItem.img,
        identifier: classItem.system.identifier,
        spellcasting: spellcasting
      }
    });

    s.spellsToLearn = Math.max(0, (newC.spells ?? 0) - (currentC.spells ?? 0));
    
    if (s.spellsToLearn > 0) {
      const mockState = {
        level: s.newLevel,
        class: {
          name: subclassDoc ? subclassDoc.name : classItem.name,
          img: subclassDoc ? subclassDoc.img : classItem.img,
          identifier: subclassDoc ? subclassDoc.system.classIdentifier : classItem.system.identifier,
          spellcasting: spellcasting,
          packId: subclassDoc 
            ? (subclassDoc.flags.core?.sourceId?.split(".")?.slice(1, 3)?.join(".") || "dnd5e.subclasses24")
            : (classItem.flags.core?.sourceId?.split(".")?.slice(1, 3)?.join(".") || "dnd5e.classes24"),
          _id: subclassDoc
            ? subclassDoc.flags.core?.sourceId?.split(".")?.pop()
            : classItem.flags.core?.sourceId?.split(".")?.pop()
        }
      };
      
      const loadedSpells = await WizardApp._loadClassSpells(mockState);
      
      // Combinar cantrips y hechizos de primer nivel como pool elegible
      s._cache.spells = [
        ...(loadedSpells.cantrips ?? []),
        ...(loadedSpells.spells ?? [])
      ].filter(sp => sp.level <= 1); // Filtrar solo spells de nivel 1 o cantrips
    } else {
      s._cache.spells = null;
      s.chosenSpells = [];
    }
  }

  _buildExpertiseContext() {
    const s = this.#state;
    const classItem = this.actor.items.find(i => i.type === "class");
    if (!classItem) return null;

    // Buscar si hay pericia en este nivel
    let needed = 0;
    const advancements = classItem.system.advancement ?? [];
    for (const adv of advancements) {
      if (adv.level === s.newLevel && adv.type === "Trait" && adv.configuration?.mode === "expertise") {
        for (const c of (adv.configuration?.choices ?? [])) needed += (c.count ?? 1);
      }
    }

    if (needed === 0) return null;

    // Obtener habilidades proficientes actualmente en el personaje (value >= 1)
    const options = Object.entries(SKILL_ES).map(([key, label]) => {
      const skill = this.actor.system.skills?.[key];
      const val = skill?.value ?? 0;
      return {
        key,
        label,
        chosen: s.chosenExpertise.includes(key),
        hidden: val !== 1, // Ocultar si no son proficientes o si ya tienen expertise (val === 2)
        disabled: s.chosenExpertise.length >= needed && !s.chosenExpertise.includes(key)
      };
    });

    return {
      needed,
      chosen: s.chosenExpertise,
      full: s.chosenExpertise.length >= needed,
      options,
      hasProficient: options.some(o => !o.hidden)
    };
  }

  _filterAndMarkSpells() {
    const s = this.#state;
    const pool = s._cache.spells ?? [];
    const query = s._spellSearch.trim().toLowerCase();

    return pool.filter(sp => {
      if (query && !sp.name.toLowerCase().includes(query)) return false;
      return true;
    }).map(sp => {
      const alreadyOwned = this.actor.items.some(i => i.type === "spell" && i.name.toLowerCase() === sp.name.toLowerCase());
      const chosen = s.chosenSpells.some(s => s._id === sp._id);
      const full = s.chosenSpells.length >= s.spellsToLearn;

      return {
        ...sp,
        alreadyOwned,
        chosen,
        disabled: alreadyOwned || (full && !chosen)
      };
    });
  }

  _canAdvanceStep() {
    const s = this.#state;
    if (s.step === 1) {
      // Si el modo es Roll, debe tirar el dado antes de poder avanzar
      if (s.hpMode === "roll" && !s.rolledHP) return false;
      return true;
    }
    if (s.step === 2) {
      // Si se necesita elegir subclase, debe haber elegido una
      if (s.subclassChoice.needed && !s.subclassChoice.chosen) return false;

      // Validar pericia
      const exp = this._buildExpertiseContext();
      if (exp && exp.chosen.length < exp.needed && exp.hasProficient) return false;

      // Validar competencias generales de clase
      for (const tc of s.classAdvancements.traitChoices) {
        if (tc.chosen.length < tc.count) return false;
      }

      // Validar competencias generales de subclase
      for (const tc of s.subclassAdvancements.traitChoices) {
        if (tc.chosen.length < tc.count) return false;
      }

      // Validar elecciones de ItemChoice de clase
      for (const ic of s.classAdvancements.itemChoices) {
        if (ic.chosen.length < ic.count) return false;
      }

      // Validar elecciones de ItemChoice de subclase
      for (const ic of s.subclassAdvancements.itemChoices) {
        if (ic.chosen.length < ic.count) return false;
      }

      // Validar conjuros
      if (s.spellsToLearn > 0 && s.chosenSpells.length < s.spellsToLearn) return false;

      return true;
    }
    return true;
  }

  // ── Handlers de Acciones Estáticas ────────────────────────────────────────

  static async #nextStep(_e, _t) {
    if (this.#state.step < this.#state.totalSteps) {
      this.#state.step++;
      await this.render();
    }
  }

  static async #prevStep(_e, _t) {
    if (this.#state.step > 1) {
      this.#state.step--;
      await this.render();
    }
  }

  static async #setHPMode(_e, target) {
    this.#state.hpMode = target.dataset.mode;
    await this.render();
  }

  static async #rollHP(_e, _t) {
    const s = this.#state;
    const roll = new Roll(`1d${s.hitDie}`);
    await roll.evaluate();

    if (game.dice3d) {
      await game.dice3d.showForRoll(roll, game.user, true);
    } else {
      await roll.toMessage({
        flavor: `Tirada de Puntos de Golpe para Nivel ${s.newLevel} (${s.className})`,
        speaker: ChatMessage.getSpeaker({ actor: this.actor })
      });
    }

    s.rolledHP = roll.total;
    s.hpResultRoll = roll.total + s.conMod;
    await this.render();
  }

  static async #pickSubclass(_e, target) {
    const uuid = target.dataset.uuid;
    const s = this.#state;
    if (s.subclassChoice.chosen === uuid) return; // Ya seleccionada

    s.subclassChoice.chosen = uuid;
    s._loading = true;
    await this.render(); // Render rápido para feedback visual

    await this._loadSubclassAdvancements(uuid);
    await this._loadSpellcastingDetails();

    s._loading = false;
    await this.render();
  }

  static async #toggleExpertise(_e, target) {
    const key = target.dataset.skillkey;
    const s = this.#state;
    const exp = this._buildExpertiseContext();
    if (!exp) return;

    if (s.chosenExpertise.includes(key)) {
      s.chosenExpertise = s.chosenExpertise.filter(k => k !== key);
    } else if (s.chosenExpertise.length < exp.needed) {
      s.chosenExpertise.push(key);
    }
    await this.render();
  }

  static async #toggleLevelUpTrait(_e, target) {
    const advId = target.dataset.advancementId;
    const key = target.dataset.key;
    
    // Buscar en clase
    let tc = this.#state.classAdvancements.traitChoices.find(t => t.advancementId === advId);
    // Buscar en subclase
    if (!tc) {
      tc = this.#state.subclassAdvancements.traitChoices.find(t => t.advancementId === advId);
    }
    if (!tc) return;

    if (tc.chosen.includes(key)) {
      tc.chosen = tc.chosen.filter(k => k !== key);
    } else if (tc.chosen.length < tc.count) {
      tc.chosen.push(key);
    }
    await this.render();
  }

  static async #toggleLevelUpItemChoice(_e, target) {
    const advId = target.dataset.advancementId;
    const uuid = target.dataset.uuid;
    
    // Buscar en clase
    let ic = this.#state.classAdvancements.itemChoices.find(t => t.advancementId === advId);
    // Buscar en subclase
    if (!ic) {
      ic = this.#state.subclassAdvancements.itemChoices.find(t => t.advancementId === advId);
    }
    if (!ic) return;

    const poolItem = ic.poolItems.find(p => p.uuid === uuid);
    if (poolItem?.alreadyOwned) return;

    if (ic.chosen.includes(uuid)) {
      ic.chosen = ic.chosen.filter(u => u !== uuid);
    } else if (ic.chosen.length < ic.count) {
      ic.chosen.push(uuid);
    }
    await this.render();
  }

  static async #toggleLevelUpSpell(_e, target) {
    const { docid, packid, name, img } = target.dataset;
    const s = this.#state;
    const alreadyByName = s.chosenSpells.some(sp => sp.name.toLowerCase() === name.toLowerCase());

    if (alreadyByName) {
      s.chosenSpells = s.chosenSpells.filter(sp => sp.name.toLowerCase() !== name.toLowerCase());
    } else if (s.chosenSpells.length < s.spellsToLearn) {
      s.chosenSpells.push({ _id: docid, packId: packid, name, img });
    }
    await this.render();
  }

  static async #previewSpell(e, target) {
    e.stopPropagation();
    const uuid = target.dataset.uuid;
    if (!uuid) return;
    try {
      const doc = await fromUuid(uuid);
      doc?.sheet?.render(true);
    } catch (_) {}
  }

  // ── Transacción Final de Guardado ──────────────────────────────────────────

  static async #confirmLevelUp(_e, _t) {
    const s = this.#state;
    const classItem = this.actor.items.find(i => i.type === "class");
    if (!classItem) return;

    try {
      // Bloquear pantalla de Advancement Manager nativo si se dispara
      const hookId = Hooks.on("renderAdvancementManager", (app) => { 
        Hooks.off("renderAdvancementManager", hookId); 
        app.close({ submit: false }); 
      });

      // 1. Actualizar el nivel de la clase
      await classItem.update({ "system.levels": s.newLevel });

      // 2. Persistir HP en el Advancement HitPoints nativo de la clase
      const advancements = [...(classItem.system.advancement ?? [])];
      const hpAdvIdx = advancements.findIndex(a => a.type === "HitPoints");
      if (hpAdvIdx !== -1) {
        // En D&D 5e, advancement.toObject() o clonarlo para modificarlo
        const hpAdv = typeof advancements[hpAdvIdx].toObject === "function" 
          ? advancements[hpAdvIdx].toObject() 
          : foundry.utils.deepClone(advancements[hpAdvIdx]);
        
        hpAdv.value ??= {};
        hpAdv.value[String(s.newLevel)] = s.hpMode === "average" ? s.hpAverage : s.rolledHP;
        advancements[hpAdvIdx] = hpAdv;
        await classItem.update({ "system.advancement": advancements });
        
        // Sincronizar el HP del actor con el máximo nativo calculado
        const currentHPMax = this.actor.system.attributes.hp.max;
        await this.actor.update({ "system.attributes.hp.value": currentHPMax || s.newMaxHP });
      } else {
        // Fallback robusto en caso de que no tenga el HitPoints Advancement
        await this.actor.update({
          "system.attributes.hp.value": s.newMaxHP,
          "system.attributes.hp.override": s.newMaxHP
        });
      }

      // 3. Crear los nuevos items (GrantedItems, ItemChoices, Subclase y Conjuros)
      const itemsToCreate = [];

      // A. Crear el item de la subclase
      let createdSubclassId = null;
      let subclassDoc = null;
      if (s.subclassChoice.needed && s.subclassChoice.chosen) {
        subclassDoc = await fromUuid(s.subclassChoice.chosen);
        if (subclassDoc) {
          const subclassObj = subclassDoc.toObject();
          // Vincular de forma agnóstica system.classIdentifier
          subclassObj.system.classIdentifier = s.classIdentifier;
          
          const [createdSubclass] = await this.actor.createEmbeddedDocuments("Item", [subclassObj]);
          if (createdSubclass) {
            createdSubclassId = createdSubclass.id;
          }
        }
      }

      // Sincronizar el avance de la Subclass en la clase embebida para cumplir con las especificaciones nativas de Foundry D&D 5e
      if (createdSubclassId) {
        const classAdvancements = [...(classItem.system.advancement ?? [])];
        const subclassAdvIdx = classAdvancements.findIndex(a => a.type === "Subclass");
        if (subclassAdvIdx !== -1) {
          const subclassAdv = typeof classAdvancements[subclassAdvIdx].toObject === "function"
            ? classAdvancements[subclassAdvIdx].toObject()
            : foundry.utils.deepClone(classAdvancements[subclassAdvIdx]);
          
          subclassAdv.value = {
            document: createdSubclassId,
            uuid: s.subclassChoice.chosen
          };
          classAdvancements[subclassAdvIdx] = subclassAdv;
          await classItem.update({ "system.advancement": classAdvancements });
        }
      }

      // B. Rasgos Fijos de clase y subclase
      for (const item of s.classAdvancements.grantedItems) {
        const alreadyHas = this.actor.items.some(i => i.name.toLowerCase() === item.name.toLowerCase());
        if (alreadyHas) continue;
        const doc = await fromUuid(item.uuid);
        if (doc) itemsToCreate.push(doc.toObject());
      }
      for (const item of s.subclassAdvancements.grantedItems) {
        const alreadyHas = this.actor.items.some(i => i.name.toLowerCase() === item.name.toLowerCase());
        if (alreadyHas) continue;
        const doc = await fromUuid(item.uuid);
        if (doc) itemsToCreate.push(doc.toObject());
      }

      // C. Características/Invocaciones elegidas de clase y subclase
      for (const choice of s.classAdvancements.itemChoices) {
        for (const uuid of choice.chosen) {
          const doc = await fromUuid(uuid);
          if (!doc) continue;
          const alreadyHas = this.actor.items.some(i => i.name.toLowerCase() === doc.name.toLowerCase());
          if (alreadyHas) continue;
          itemsToCreate.push(doc.toObject());
        }
      }
      for (const choice of s.subclassAdvancements.itemChoices) {
        for (const uuid of choice.chosen) {
          const doc = await fromUuid(uuid);
          if (!doc) continue;
          const alreadyHas = this.actor.items.some(i => i.name.toLowerCase() === doc.name.toLowerCase());
          if (alreadyHas) continue;
          itemsToCreate.push(doc.toObject());
        }
      }

      // D. Conjuros seleccionados
      const resolvedSpellcasting = classItem.system.spellcasting ?? subclassDoc?.system?.spellcasting;
      for (const sp of s.chosenSpells) {
        const doc = await fromUuid(`Compendium.${sp.packId}.Item.${sp._id}`);
        if (!doc) continue;
        const alreadyHas = this.actor.items.some(i => i.name.toLowerCase() === doc.name.toLowerCase());
        if (alreadyHas) continue;
        
        const obj = doc.toObject();
        // Determinar comportamiento de preparación
        if (resolvedSpellcasting?.progression === "full" && resolvedSpellcasting?.ability === "int") {
          // Wizard: grimorio
          foundry.utils.setProperty(obj, "flags.character-wizard", { source: "levelup-spellbook" });
        } else {
          // Caster regular/Tercer caster conocido
          foundry.utils.setProperty(obj, "flags.character-wizard", { source: "levelup-learned" });
        }
        itemsToCreate.push(obj);
      }

      if (itemsToCreate.length) {
        await this.actor.createEmbeddedDocuments("Item", itemsToCreate);
      }

      // 4. Actualizar pericias (Expertise) y competencias (Traits) en el actor
      const actorUpdates = {};

      // A. Expertise
      for (const key of s.chosenExpertise) {
        actorUpdates[`system.skills.${key}.value`] = 2; // Expertise
      }

      // B. Competencias generales de traits (clase y subclase unificadas)
      const allTraitChoices = [
        ...s.classAdvancements.traitChoices,
        ...s.subclassAdvancements.traitChoices
      ];
      for (const choice of allTraitChoices) {
        for (const key of choice.chosen) {
          const parts = key.split(":");
          const type = parts[0];
          const subkey = parts.slice(1).join(":");
          if (!subkey) continue;

          if (type === "skills") {
            actorUpdates[`system.skills.${subkey}.value`] = 1;
          } else if (type === "languages") {
            const cur = this.actor.system.traits?.languages?.value ?? [];
            actorUpdates["system.traits.languages.value"] = [...new Set([...cur, subkey])];
          } else if (type === "tools" || type === "tool") {
            const cur = this.actor.system.traits?.toolProf?.value ?? [];
            actorUpdates["system.traits.toolProf.value"] = [...new Set([...cur, subkey])];
          }
        }
      }

      if (Object.keys(actorUpdates).length) {
        await this.actor.update(actorUpdates);
      }

      // Apagar Hook preventivo
      Hooks.off("renderAdvancementManager", hookId);

      ui.notifications.info(`¡Felicitaciones! ${s.actorName} ha subido al nivel ${s.newLevel}.`);
      this.close();

    } catch (err) {
      console.error("Character Wizard | Error en confirmación de Level-Up:", err);
      ui.notifications.error("Se produjo un error crítico durante la subida de nivel.");
    }
  }
}

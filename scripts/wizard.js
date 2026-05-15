const { ApplicationV2, HandlebarsApplicationMixin } = foundry.applications.api;

const ARMOR_ES = {
  light: "Armadura Ligera", lgt: "Armadura Ligera",
  medium: "Armadura Media",  med: "Armadura Media",
  heavy: "Armadura Pesada",  hvy: "Armadura Pesada",
  shield: "Escudos",         shl: "Escudos",
};
const SAVE_ES = {
  str: "Fuerza", dex: "Destreza", con: "Constitución",
  int: "Inteligencia", wis: "Sabiduría", cha: "Carisma",
};
const WEAPON_ES = {
  sim: "Armas Simples", simple: "Armas Simples",
  mar: "Armas Marciales", martial: "Armas Marciales",
};
const ABILITY_ES = {
  str: "Fuerza", dex: "Destreza", con: "Constitución",
  int: "Inteligencia", wis: "Sabiduría", cha: "Carisma",
};
const SIZE_ES = {
  tiny: "Diminuto", sm: "Pequeño", med: "Mediano",
  lg: "Grande", huge: "Enorme", grg: "Gargantuesco",
};
const TOOL_KEY_ES = {
  forg: "Útiles para Falsificar", disg: "Útiles de Disfraz",
  herb: "Kit de Herborista",      navg: "Útiles de Navegación",
  pois: "Kit de Venenos",         thief: "Útiles de Ladrón",
  bagpipe: "Gaita", drum: "Tambor", dulcimer: "Dulcémele",
  flute: "Flauta", horn: "Cuerno", lute: "Laúd", lyre: "Lira", viol: "Viola",
  alchemist: "Útiles de Alquimista", brewer: "Útiles de Cervecero",
  calligrapher: "Útiles de Calígrafo", carpenter: "Útiles de Carpintero",
  cobbler: "Útiles de Zapatero", cook: "Útiles de Cocinero",
  glassblower: "Útiles de Soplador de Vidrio", jeweler: "Útiles de Joyero",
  mason: "Útiles de Albañil", painter: "Útiles de Pintor",
  potter: "Útiles de Alfarero", smith: "Útiles de Herrero",
  tinker: "Útiles de Hojalatero", weaver: "Útiles de Tejedor",
  woodcarver: "Útiles de Tallador",
};
const SKILL_ES = {
  acr: "Acrobacias",      ani: "Trato con Animales", arc: "Arcano",
  ath: "Atletismo",       dec: "Engaño",             his: "Historia",
  ins: "Perspicacia",     itm: "Intimidación",       inv: "Investigación",
  med: "Medicina",        nat: "Naturaleza",          prc: "Percepción",
  prf: "Actuación",       per: "Persuasión",          rel: "Religión",
  slt: "Juego de Manos", ste: "Sigilo",              sur: "Supervivencia",
};

const LANGUAGES_ES = {
  common: "Común", dwarvish: "Enano", elvish: "Élfico", giant: "Gigante",
  gnomish: "Gnomo", goblin: "Goblin", halfling: "Mediano", orc: "Orco",
  abyssal: "Abisal", celestial: "Celestial", draconic: "Dracónico",
  deep: "Habla Profunda", infernal: "Infernal", primordial: "Primordial",
  sylvan: "Silvano", undercommon: "Infracomún"
};

const STEP_LABELS = [
  "Clase", "Nivel", "Rasgos de Clase", "Progresión", "Especie",
  "Trasfondo", "Dote", "Competencias", "Mejoras (Trasfondo)",
  "Puntuaciones Base", "Estadísticas Derivadas", "Equipo",
  "Conjuros", "Historia", "Idiomas", "Personalidad y Aspecto",
  "Identidad", "Resumen"
];

export class WizardApp extends HandlebarsApplicationMixin(ApplicationV2) {

  static DEFAULT_OPTIONS = {
    id: "character-wizard",
    classes: ["character-wizard"],
    window: { title: "Creación de Personaje", icon: "fas fa-hat-wizard", resizable: false, minimizable: false },
    position: { width: 860, height: 640 },
    actions: {
      nextStep:            WizardApp.#nextStep,
      prevStep:            WizardApp.#prevStep,
      pickClass:           WizardApp.#pickClass,
      pickBackground:      WizardApp.#pickBackground,
      pickBgFeat:          WizardApp.#pickBgFeat,
      toggleClassSkill:    WizardApp.#toggleClassSkill,
      addTool:             WizardApp.#addTool,
      removeTool:          WizardApp.#removeTool,
      setBgMode:           WizardApp.#setBgMode,
      setBgPrimary:        WizardApp.#setBgPrimary,
      setBgSecondary:      WizardApp.#setBgSecondary,
      pickEquipmentOption: WizardApp.#pickEquipmentOption,
      rollTrinket:         WizardApp.#rollTrinket,
      pickSpecies:         WizardApp.#pickSpecies,
      updateHistory:       WizardApp.#updateHistory,
      toggleLanguage:      WizardApp.#toggleLanguage,
      createCharacter:     WizardApp.#createCharacter,
      // Nuevas acciones Sprint 3-5
      setAbilityMode:      WizardApp.#setAbilityMode,
      assignAbilityScore:  WizardApp.#assignAbilityScore,
      buyAbilityScore:     WizardApp.#buyAbilityScore,
      rollAbilityScores:   WizardApp.#rollAbilityScores,
      updateIdentity:      WizardApp.#updateIdentity,
      updatePersonality:   WizardApp.#updatePersonality,
      updateAppearance:    WizardApp.#updateAppearance,
      toggleSpell:         WizardApp.#toggleSpell,
      pickActorImg:        WizardApp.#pickActorImg,
    },
  };

  static PARTS = {
    wizard: { template: "modules/character-wizard/templates/wizard.hbs", scrollable: [".wizard-body"] },
  };

  // ── Estado ────────────────────────────────────────────────────────────────

  #state = {
    step: 1,
    totalSteps: 18,
    class: null,
    level: 1,
    armorTraining: [],
    saves: [],
    chosenClassSkills: [],
    background: null,
    backgroundFeat: null,
    bgChosenFeatUUID: null,
    proficiencies: { skills: [], skillKeys: [], tools: [] },
    bgAbilityOptions: null,
    bgAbilityMode: null,
    bgAbilityPrimary: null,
    bgAbilitySecondary: null,
    // Sprint 2
    classEquipmentChoice: null,
    trinket: null,
    species: null,
    history: { upbringing: "", friends: "", motivation: "", organizations: "" },
    languages: ["common"],
    // Sprint 3: Estadísticas Base y Personalidad
    abilities: {
      str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10,
      mode: "array", // "array", "buy", "roll"
      rolled: [],
      arrayPool: [15, 14, 13, 12, 10, 8],
      points: 27
    },
    appearance: { eyes: "", hair: "", skin: "", height: "", weight: "" },
    alignment: "neutral",
    personality: { traits: "", ideals: "", bonds: "", flaws: "" },
    // Sprint 4 & 5: Rasgos, Conjuros e Identidad
    spells: [],
    identity: { name: "Nuevo Héroe", gender: "", img: "icons/svg/mystery-man.svg" },
    // Filtros / búsqueda
    _filterClassPack: "",
    _filterBgPack: "",
    _filterSpeciesPack: "",
    _filterToolPack: "",
    _toolSearch: "",
    _toolChoiceCategory: null,
    _selectedTools: [],
    _cache: {
      classes: null, backgrounds: null, species: null,
      tools: null, classEquipment: null, bgEquipment: null,
      classDoc: null, spells: null, advancements: null,
    },
    _loading: false,
  };

  // ── Contexto ──────────────────────────────────────────────────────────────

  async _prepareContext(_options) {
    const s = this.#state;

    // ── Carga de datos según el paso ──
    if (s.step === 1 && !s._cache.classes) {
      s._loading = true; s._cache.classes = await WizardApp._loadByType("class"); s._loading = false;
    }
    if (s.step === 4 && s.class && !s._cache.advancements) {
      const pack = game.packs.get(s.class.packId);
      const doc = await pack.getDocument(s.class._id);
      s._cache.classDoc = doc;
      s._cache.advancements = WizardApp._normAdvancements(doc?.system ?? {}).filter(a => a.level <= s.level);
    }
    if (s.step === 5 && !s._cache.species) {
      s._loading = true; s._cache.species = await WizardApp._loadByType("race"); s._loading = false;
    }
    if (s.step === 6 && !s._cache.backgrounds) {
      s._loading = true; s._cache.backgrounds = await WizardApp._loadByType("background"); s._loading = false;
    }
    if (s.step === 8 && !s._cache.tools) {
      s._cache.tools = await WizardApp._loadTools();
    }
    if (s.step === 12) {
      if (s._cache.classEquipment === null && s.class) {
        const pack = game.packs.get(s.class.packId);
        const doc  = pack ? await pack.getDocument(s.class._id) : null;
        s._cache.classEquipment = doc ? await WizardApp._extractClassEquipmentOptions(doc.system ?? {}) : [];
      }
      if (s._cache.bgEquipment === null && s.background) {
        const pack = game.packs.get(s.background.packId);
        const doc  = pack ? await pack.getDocument(s.background._id) : null;
        s._cache.bgEquipment = doc ? await WizardApp._extractBgEquipmentItems(doc.system ?? {}) : [];
      }
    }
    if (s.step === 13 && !s._cache.spells && s.class) {
      s._loading = true; s._cache.spells = await WizardApp._loadSpells(s); s._loading = false;
    }

    const pb = WizardApp._calcProfBonus(s.level);

    // ── Preparación de Habilidades Base (Point Buy / Array) ──
    const abilityCosts = { 8: 0, 9: 1, 10: 2, 11: 3, 12: 4, 13: 5, 14: 7, 15: 9 };
    let pointsSpent = 0;
    if (s.abilities.mode === "buy") {
      for (const k of ["str","dex","con","int","wis","cha"]) {
        pointsSpent += abilityCosts[s.abilities[k]] ?? 0;
      }
    }

    const abilityData = Object.entries(ABILITY_ES).map(([key, label]) => {
      const base = s.abilities[key];
      let bonus = 0;
      if (s.bgAbilityMode === "equal" && (s.bgAbilityOptions ?? []).some(o => o.key === key)) bonus = 1;
      else if (s.bgAbilityMode === "split") {
        if (s.bgAbilityPrimary === key) bonus = 2;
        else if (s.bgAbilitySecondary === key) bonus = 1;
      }
      const total = base + bonus;
      const mod = Math.floor((total - 10) / 2);
      return { key, label, base, bonus, total, mod, 
               canDec: base > 8, canInc: base < 15 && (27 - pointsSpent) >= ((abilityCosts[base+1]||0) - (abilityCosts[base]||0)) };
    });

    // ── Estadísticas Derivadas ──
    const dexMod = abilityData.find(a => a.key === "dex")?.mod ?? 0;
    const conMod = abilityData.find(a => a.key === "con")?.mod ?? 0;
    const wisMod = abilityData.find(a => a.key === "wis")?.mod ?? 0;
    const derived = {
      ac: 10 + dexMod,
      init: (dexMod >= 0 ? "+" : "") + dexMod,
      hp: WizardApp._calcMaxHP(s, abilityData),
      passivePerception: 10 + wisMod + (s.proficiencies.skillKeys.includes("prc") || s.chosenClassSkills.includes("prc") ? pb : 0),
      hitDie: `d${s.class?.hitDie ?? 8}`
    };

    const toolCache    = s._cache.tools ?? [];
    const profToolNames = await Promise.all(s.proficiencies.tools.map(async (key) => {
      if (TOOL_KEY_ES[key]) return TOOL_KEY_ES[key];
      if (key.startsWith("Compendium.") || key.startsWith("Item.")) {
        try { const d = await fromUuid(key); if (d?.name) return d.name; } catch (_) {}
      }
      const byType = toolCache.find(t => t.toolType === key);
      return byType?.name ?? key;
    }));

    const allClasses     = s._cache.classes     ?? [];
    const allBackgrounds = s._cache.backgrounds ?? [];
    const allSpecies     = s._cache.species     ?? [];

    const filteredClasses  = s._filterClassPack   ? allClasses.filter(c => c.packId === s._filterClassPack)     : allClasses;
    const filteredBgs      = s._filterBgPack      ? allBackgrounds.filter(b => b.packId === s._filterBgPack)    : allBackgrounds;
    const filteredSpecies  = s._filterSpeciesPack ? allSpecies.filter(r => r.packId === s._filterSpeciesPack)   : allSpecies;

    const skillChoiceCount = s.class?.skillChoices?.count ?? 0;
    const skillChoices = s.class?.skillChoices ? {
      count: skillChoiceCount, chosen: s.chosenClassSkills.length,
      maxReached: s.chosenClassSkills.length >= skillChoiceCount,
      pool: s.class.skillChoices.pool.map(item => ({
        key: item.key, label: item.label,
        chosen:   s.chosenClassSkills.includes(item.key),
        disabled: !s.chosenClassSkills.includes(item.key) && s.chosenClassSkills.length >= skillChoiceCount,
      })),
    } : null;

    const bgOpts = s.bgAbilityOptions ?? [];
    let bgAbilityPreview = [];
    if (bgOpts.length && s.bgAbilityMode) {
      if (s.bgAbilityMode === "equal") {
        bgAbilityPreview = bgOpts.map(o => ({ ...o, bonus: 1 }));
      } else if (s.bgAbilityMode === "split") {
        bgAbilityPreview = bgOpts
          .filter(o => o.key === s.bgAbilityPrimary || o.key === s.bgAbilitySecondary)
          .map(o => ({ ...o, bonus: o.key === s.bgAbilityPrimary ? 2 : 1 }));
      }
    }

    const classEquipmentOptions = s._cache.classEquipment ?? [];
    const bgEquipmentItems      = s._cache.bgEquipment    ?? [];

    return {
      step: s.step, totalSteps: s.totalSteps,
      stepLabel: STEP_LABELS[s.step - 1] ?? `Paso ${s.step}`,
      progressDots: Array.from({ length: s.totalSteps }, (_, i) => ({
        done: i < s.step - 1, active: i === s.step - 1, index: i + 1,
      })),
      classes: s._filterClassPack ? allClasses.filter(c => c.packId === s._filterClassPack) : allClasses,
      backgrounds: s._filterBgPack ? allBackgrounds.filter(b => b.packId === s._filterBgPack) : allBackgrounds,
      species: s._filterSpeciesPack ? allSpecies.filter(r => r.packId === s._filterSpeciesPack) : allSpecies,
      classPacks: WizardApp._packsFrom(allClasses),
      bgPacks: WizardApp._packsFrom(allBackgrounds),
      speciesPacks: WizardApp._packsFrom(allSpecies),
      toolPacks: WizardApp._packsFrom(toolCache),
      state: s,
      abilityData,
      pointsRemaining: 27 - pointsSpent,
      derived,
      profToolNames,
      skillChoices,
      toolCategoryLabel: WizardApp._toolCategoryLabel(s._toolChoiceCategory),
      selectedTools: s._selectedTools,
      classEquipmentOptions: s._cache.classEquipment ?? [],
      bgEquipmentItems: s._cache.bgEquipment    ?? [],
      availableSpells: (s._cache.spells ?? []).map(sp => ({
        ...sp,
        chosen: s.spells.some(chosen => chosen._id === sp._id)
      })),
      advancements: s._cache.advancements ?? [],
      allLanguages: Object.entries(LANGUAGES_ES).map(([key, label]) => ({
        key, label, chosen: s.languages.includes(key),
      })),
      selectedClassId:   s.class?._id      ?? null,
      selectedBgId:      s.background?._id ?? null,
      selectedSpeciesId: s.species?._id    ?? null,
      proficiencyBonus: pb,
      canGoPrev: s.step > 1,
      canGoNext: s.step < s.totalSteps && WizardApp._canAdvance(s),
      isLastStep: s.step === s.totalSteps,
      loading: s._loading,
    };
  }

  _onRender(_context, _options) {
    this.element.querySelector('[name="level"]')?.addEventListener("change", (e) => {
      this.#state.level = Math.min(20, Math.max(1, parseInt(e.target.value) || 1));
      this.render();
    });
    this.element.querySelector('[name="toolSearch"]')?.addEventListener("input", (e) => {
      this.#state._toolSearch = e.target.value;
      this.#renderToolResults();
    });
    this.#renderToolResults();
    this.element.querySelector('[name="filterClassPack"]')?.addEventListener("change",   (e) => { this.#state._filterClassPack   = e.target.value; this.render(); });
    this.element.querySelector('[name="filterBgPack"]')?.addEventListener("change",     (e) => { this.#state._filterBgPack      = e.target.value; this.render(); });
    this.element.querySelector('[name="filterSpeciesPack"]')?.addEventListener("change",(e) => { this.#state._filterSpeciesPack = e.target.value; this.render(); });
    this.element.querySelector('[name="filterToolPack"]')?.addEventListener("change",   (e) => { this.#state._filterToolPack    = e.target.value; this.#renderToolResults(); });

    this.element.querySelectorAll('.history-input').forEach(el => {
      el.addEventListener("input", (e) => {
        this.#state.history[e.target.name] = e.target.value;
      });
    });
  }

  // ── Utilidades ────────────────────────────────────────────────────────────

  static _normAdvancements(sys) {
    return (sys?.advancement ?? []).map(a => typeof a?.toObject === "function" ? a.toObject() : (a ?? {}));
  }

  static _calcProfBonus(level) { return Math.ceil(1 + level / 4); }

  static async _loadSpells(s) {
    if (!s.class) return [];
    const results = [];
    const className = s.class.name.toLowerCase();
    for (const pack of game.packs) {
      if (pack.metadata.type !== "Item") continue;
      try {
        const index = await pack.getIndex({ fields: ["name", "img", "type", "system.level", "system.preparation.mode"] });
        for (const entry of index) {
          if (entry.type === "spell" && (entry.system?.level === 0 || entry.system?.level === 1)) {
            // Simplificación: si el nombre de la clase está en la descripción o metadatos
            // En dnd5e 3.x+ los conjuros no suelen tener un campo "class" directo en el index.
            // Para este wizard, cargaremos todos los de nivel 0 y 1 para que el usuario elija.
            results.push({ _id: entry._id, packId: pack.collection, name: entry.name, img: entry.img, level: entry.system.level });
          }
        }
      } catch (_) {}
    }
    return results.sort((a, b) => a.level - b.level || a.name.localeCompare(b.name));
  }

  static _canAdvance(state) {
    const s = state;
    if (s.step === 1) return !!s.class;
    if (s.step === 2) return s.level >= 1;
    if (s.step === 5) return !!s.species;
    if (s.step === 6) return !!s.background;
    if (s.step === 7) {
      if (!s.backgroundFeat?.options) return true;
      return !!s.bgChosenFeatUUID;
    }
    if (s.step === 8) {
      const required = s.class?.skillChoices?.count ?? 0;
      return s.chosenClassSkills.length >= required;
    }
    if (s.step === 9) {
      const opts = s.bgAbilityOptions ?? [];
      if (!opts.length) return true;
      if (!s.bgAbilityMode) return false;
      if (s.bgAbilityMode === "equal") return true;
      return !!s.bgAbilityPrimary && !!s.bgAbilitySecondary;
    }
    if (s.step === 10) {
      if (s.abilities.mode === "array") return s.abilities.arrayPool.length === 0;
      if (s.abilities.mode === "buy") return s.abilities.points >= 0; // Podría ser restrictivo
      return true;
    }
    if (s.step === 12) {
      const opts = s._cache?.classEquipment ?? [];
      return opts.length === 0 || s.classEquipmentChoice !== null;
    }
    if (s.step === 17) return !!s.identity.name;
    return true;
  }

  static _calcMaxHP(state, abilityData = null) {
    if (!state.class) return 0;
    let conMod = 0;
    if (abilityData) {
      conMod = abilityData.find(a => a.key === "con")?.mod ?? 0;
    } else {
      // Fallback simple si no hay data de habilidades procesada
      const bgOpts = state.bgAbilityOptions ?? [];
      let conBonus = 0;
      if (bgOpts.length && state.bgAbilityMode) {
        if (state.bgAbilityMode === "equal" && bgOpts.some(o => o.key === "con")) conBonus = 1;
        else if (state.bgAbilityMode === "split") {
          if (state.bgAbilityPrimary === "con") conBonus = 2;
          else if (state.bgAbilitySecondary === "con") conBonus = 1;
        }
      }
      conMod = Math.floor((10 + conBonus - 10) / 2);
    }
    const hitDie = state.class.hitDie;
    const avg = Math.ceil(hitDie / 2) + 1;
    return hitDie + conMod + Math.max(0, state.level - 1) * (avg + conMod);
  }

  static _toolCategoryLabel(cat) {
    return { game: "Sets de Juego", music: "Instrumentos Musicales", art: "Herramientas de Artesano", vehicle: "Vehículos" }[cat] ?? null;
  }

  static _parseHitDie(value) {
    if (typeof value === "number") return value;
    return parseInt(String(value).replace(/^d/i, "")) || 8;
  }

  static _packsFrom(items) {
    const seen = new Map();
    for (const item of items) {
      if (!seen.has(item.packId)) {
        const pack = game.packs.get(item.packId);
        const meta = pack?.metadata;
        let label;
        if (meta?.packageType === "system") label = game.system.title;
        else if (meta?.packageType === "module") label = game.modules.get(meta.packageName)?.title ?? meta.packageName;
        else label = meta?.label ?? item.packId;
        seen.set(item.packId, label);
      }
    }
    return [...seen.entries()].map(([id, label]) => ({ id, label }));
  }

  static async _loadByType(type) {
    const results = [];
    for (const pack of game.packs) {
      if (pack.metadata.type !== "Item") continue;
      try {
        const index = await pack.getIndex({ fields: ["name", "img", "type"] });
        for (const entry of index) {
          if (entry.type === type) results.push({ _id: entry._id, packId: pack.collection, name: entry.name, img: entry.img || "icons/svg/mystery-man.svg" });
        }
      } catch (_) {}
    }
    return results.sort((a, b) => a.name.localeCompare(b.name, "es"));
  }

  static async _loadTools() {
    const results = [];
    for (const pack of game.packs) {
      if (pack.metadata.type !== "Item") continue;
      try {
        const index = await pack.getIndex({ fields: ["name", "img", "type", "system.type.value", "system.toolType"] });
        for (const entry of index) {
          if (entry.type === "tool") results.push({
            _id: entry._id, packId: pack.collection, name: entry.name,
            img: entry.img || "icons/svg/mystery-man.svg",
            toolType: entry.system?.toolType || entry.system?.type?.value || "",
            source: game.modules.get(pack.metadata.packageName)?.title ?? game.system.title,
          });
        }
      } catch (_) {}
    }
    return results.sort((a, b) => a.name.localeCompare(b.name, "es"));
  }

  // ── Extracción de datos de compendio ──────────────────────────────────────

  static _extractPrimaryAbility(sys) {
    const raw = sys?.primaryAbility?.value ?? sys?.primaryAbility ?? null;
    if (!raw) return null;
    const arr = raw instanceof Set ? [...raw] : Array.isArray(raw) ? raw : [raw];
    return arr.map(k => ABILITY_ES[k] ?? k).join(", ");
  }

  static _extractWeapons(sys) {
    const raw = sys?.weaponProf?.value ?? sys?.weapon?.value ?? sys?.traits?.weaponProf?.value ?? [];
    const arr = raw instanceof Set ? [...raw] : Array.from(raw);
    if (arr.length) return arr.map(k => WEAPON_ES[k] ?? k).filter(Boolean);
    const results = new Set();
    for (const adv of WizardApp._normAdvancements(sys)) {
      if (adv.type !== "Trait") continue;
      for (const g of (adv.configuration?.grants ?? [])) {
        if (g.startsWith("weapon:")) results.add(WEAPON_ES[g.replace("weapon:", "")] ?? g.replace("weapon:", ""));
      }
    }
    return [...results];
  }

  static _extractWeaponKeys(sys) {
    const raw = sys?.weaponProf?.value ?? sys?.weapon?.value ?? sys?.traits?.weaponProf?.value ?? [];
    const arr = raw instanceof Set ? [...raw] : Array.from(raw);
    if (arr.length) return arr.filter(Boolean);
    const results = new Set();
    for (const adv of WizardApp._normAdvancements(sys)) {
      if (adv.type !== "Trait") continue;
      for (const g of (adv.configuration?.grants ?? [])) { if (g.startsWith("weapon:")) results.add(g.replace("weapon:", "")); }
    }
    return [...results];
  }

  static _extractSkillChoices(sys) {
    for (const adv of WizardApp._normAdvancements(sys)) {
      if (adv.type !== "Trait") continue;
      for (const choice of (adv.configuration?.choices ?? [])) {
        const rawPool = choice.pool ?? [];
        const pool = (typeof rawPool === "string" ? [rawPool] : Array.isArray(rawPool) ? rawPool : [...rawPool])
          .filter(g => g.startsWith("skills:"))
          .map(g => { const key = g.replace("skills:", ""); return { key, label: SKILL_ES[key] ?? key }; });
        if (pool.length) return { count: choice.count ?? 2, pool };
      }
    }
    const num  = sys?.skills?.number ?? 0;
    const pool = (sys?.skills?.choices ?? []).map(k => ({ key: k, label: SKILL_ES[k] ?? k }));
    if (num || pool.length) return { count: num, pool };
    return null;
  }

  static _extractArmorKeys(sys) {
    const raw = sys?.armor?.value ?? sys?.armorProf?.value ?? sys?.traits?.armorProf?.value ?? [];
    const arr = raw instanceof Set ? [...raw] : Array.from(raw);
    if (arr.length) return arr.filter(Boolean);
    const results = new Set();
    for (const adv of WizardApp._normAdvancements(sys)) {
      if (adv.type !== "Trait") continue;
      for (const g of (adv.configuration?.grants ?? [])) { if (g.startsWith("armor:")) results.add(g.replace("armor:", "")); }
    }
    return [...results];
  }

  static _extractArmorTraining(sys) {
    const raw = sys?.armor?.value ?? sys?.armorProf?.value ?? sys?.traits?.armorProf?.value ?? [];
    const arr = raw instanceof Set ? [...raw] : Array.from(raw);
    if (arr.length) return arr.map(k => ARMOR_ES[k] ?? k).filter(Boolean);
    const results = new Set();
    for (const adv of WizardApp._normAdvancements(sys)) {
      if (adv.type !== "Trait") continue;
      for (const g of (adv.configuration?.grants ?? [])) {
        if (g.startsWith("armor:")) results.add(ARMOR_ES[g.replace("armor:", "")] ?? g.replace("armor:", ""));
      }
    }
    return [...results];
  }

  static _extractSaveKeys(sys) {
    const raw = sys?.saves ?? {};
    if (raw instanceof Set) return [...raw];
    const fromObj = Object.entries(raw).filter(([, v]) => v === true || v?.proficient === true).map(([k]) => k);
    if (fromObj.length) return fromObj;
    const results = new Set();
    for (const adv of WizardApp._normAdvancements(sys)) {
      if (adv.type !== "Trait") continue;
      for (const g of (adv.configuration?.grants ?? [])) { if (g.startsWith("saves:")) results.add(g.replace("saves:", "")); }
    }
    return [...results];
  }

  static _extractSaves(sys) {
    const raw = sys?.saves ?? {};
    if (raw instanceof Set) return [...raw].map(k => SAVE_ES[k] ?? k);
    const fromObj = Object.entries(raw).filter(([, v]) => v === true || v?.proficient === true).map(([k]) => SAVE_ES[k] ?? k);
    if (fromObj.length) return fromObj;
    const results = new Set();
    for (const adv of WizardApp._normAdvancements(sys)) {
      if (adv.type !== "Trait") continue;
      for (const g of (adv.configuration?.grants ?? [])) {
        if (g.startsWith("saves:")) results.add(SAVE_ES[g.replace("saves:", "")] ?? g.replace("saves:", ""));
      }
    }
    return [...results];
  }

  static _extractSkillKeys(sys) {
    if (sys?.skills?.value?.length) return [...sys.skills.value];
    const results = new Set();
    for (const adv of WizardApp._normAdvancements(sys)) {
      if (adv.type !== "Trait") continue;
      for (const g of (adv.configuration?.grants ?? [])) { if (g.startsWith("skills:")) results.add(g.replace("skills:", "")); }
    }
    return [...results];
  }

  static _extractSkills(sys) {
    if (sys?.skills?.value?.length) return [...sys.skills.value].map(k => SKILL_ES[k] ?? k);
    const results = new Set();
    for (const adv of WizardApp._normAdvancements(sys)) {
      if (adv.type !== "Trait") continue;
      for (const g of (adv.configuration?.grants ?? [])) {
        if (g.startsWith("skills:")) results.add(SKILL_ES[g.replace("skills:", "")] ?? g.replace("skills:", ""));
      }
    }
    return [...results];
  }

  static _extractToolChoiceCategory(sys) {
    for (const adv of WizardApp._normAdvancements(sys)) {
      if (adv.type !== "Trait") continue;
      for (const choice of (adv.configuration?.choices ?? [])) {
        const rawPool = choice.pool ?? [];
        const pool = typeof rawPool === "string" ? [rawPool] : Array.isArray(rawPool) ? rawPool : [...rawPool];
        const hit = pool.find(g => typeof g === "string" && g.startsWith("tool:"));
        if (hit) return hit.replace("tool:", "").split(":")[0];
      }
    }
    return null;
  }

  static _extractTools(sys) {
    if (sys?.tools?.value?.length) return [...sys.tools.value];
    const results = new Set();
    for (const adv of WizardApp._normAdvancements(sys)) {
      if (adv.type !== "Trait") continue;
      for (const g of (adv.configuration?.grants ?? [])) { if (g.startsWith("tool:")) results.add(g.replace("tool:", "")); }
    }
    return [...results];
  }

  static _extractBgAbilityOptions(sys) {
    const ALL = ["str", "dex", "con", "int", "wis", "cha"];
    for (const adv of WizardApp._normAdvancements(sys)) {
      if (adv.type !== "AbilityScoreImprovement") continue;
      const config = adv.configuration ?? {};
      if (Array.isArray(config.locked) && config.locked.length) {
        const eligible = ALL.filter(k => !config.locked.includes(k));
        if (eligible.length) return eligible.map(k => ({ key: k, label: ABILITY_ES[k] ?? k }));
      }
      if (config.fixed && typeof config.fixed === "object") {
        const keys = Object.entries(config.fixed).filter(([, v]) => Number(v) > 0).map(([k]) => k);
        if (keys.length) return keys.map(k => ({ key: k, label: ABILITY_ES[k] ?? k }));
      }
      return null;
    }
    return null;
  }

  static async _extractFeat(sys) {
    const advancements = WizardApp._normAdvancements(sys);
    const featAdv = advancements.find(a => a.type === "Feat" || a.type === "ItemGrant");
    if (!featAdv) return null;
    const pool = featAdv.configuration?.items ?? featAdv.configuration?.pool ?? [];
    if (pool.length === 0) return null;
    const resolved = await Promise.all(pool.map(async (p) => {
      if (!p.uuid) return { label: p.label ?? p.name ?? "Dote de Trasfondo", description: "", uuid: null };
      try {
        const doc = await fromUuid(p.uuid);
        return { label: doc?.name ?? p.label ?? p.uuid, description: doc?.system?.description?.value ?? "", uuid: p.uuid };
      } catch (_) { return { label: p.label ?? p.uuid, description: "", uuid: p.uuid }; }
    }));
    if (resolved.length === 1) return { name: resolved[0].label, description: resolved[0].description, uuid: resolved[0].uuid, options: null };
    return { name: `Elegir 1 de ${resolved.length} dotes`, options: resolved, uuid: null };
  }

  // Parsea un nodo de equipo recursivamente
  static async _parseEquipmentEntry(entry) {
    if (!entry) return [];
    const type = entry.type ?? "AND";

    if (type === "linked" || entry.uuid) {
      try {
        const doc = await fromUuid(entry.uuid);
        return [{ name: doc?.name ?? entry.uuid, qty: entry.count ?? entry.quantity ?? 1, uuid: entry.uuid, isCurrency: false }];
      } catch (_) {
        return [{ name: entry.uuid ?? "Item", qty: entry.count ?? 1, uuid: entry.uuid, isCurrency: false }];
      }
    }

    if (type === "currency") {
      const denom = entry.denomination ?? entry.key ?? "gp";
      const value = entry.value ?? entry.quantity ?? 0;
      return [{ name: `${value} ${denom.toUpperCase()}`, qty: 1, isCurrency: true, denom, value }];
    }

    // AND: todos los hijos
    if (type === "AND") {
      const items = [];
      for (const child of (entry.children ?? entry.items ?? [])) {
        items.push(...await WizardApp._parseEquipmentEntry(child));
      }
      return items;
    }

    // OR: no procesamos aquí — el llamador maneja las ramas
    return [];
  }

  // Extrae las opciones de equipo de la clase (típicamente A: items vs B: oro)
  static async _extractClassEquipmentOptions(sys) {
    for (const adv of WizardApp._normAdvancements(sys)) {
      if (adv.type !== "StartingEquipment") continue;
      // dnd5e usa "pool" (singular) — "pools" era incorrecto
      const pool = adv.configuration?.pool ?? adv.configuration?.pools ?? [];
      console.log("Character Wizard | StartingEquipment (clase) pool:", JSON.stringify(pool));

      // El nodo OR de nivel superior es la elección A/B
      const orNode = pool.find(p => p.type === "OR")
        ?? pool.find(p => (p.children ?? []).length > 1);
      if (!orNode) continue;

      const options = [];
      for (const child of (orNode.children ?? [])) {
        const items = await WizardApp._parseEquipmentEntry(child);
        const label = items.map(i => `${i.qty > 1 ? i.qty + "× " : ""}${i.name}`).join(", ") || "—";
        options.push({ label, items });
      }
      if (options.length) return options;
    }
    return [];
  }

  // Extrae el equipo fijo del trasfondo (todos los nodos no-OR)
  static async _extractBgEquipmentItems(sys) {
    for (const adv of WizardApp._normAdvancements(sys)) {
      if (adv.type !== "StartingEquipment") continue;
      const pool = adv.configuration?.pool ?? adv.configuration?.pools ?? [];
      console.log("Character Wizard | StartingEquipment (trasfondo) pool:", JSON.stringify(pool));
      const items = [];
      for (const entry of pool) {
        if (entry.type !== "OR") {
          items.push(...await WizardApp._parseEquipmentEntry(entry));
        }
      }
      return items;
    }
    return [];
  }

  // Extrae tamaño y velocidad de una especie
  static _extractSpeciesInfo(sys) {
    const sizeKey = sys?.traits?.size ?? sys?.size ?? null;
    const size    = sizeKey ? (SIZE_ES[sizeKey] ?? sizeKey) : null;
    const speed   = sys?.movement?.walk ?? sys?.attributes?.movement?.walk ?? null;
    return { size, speed: speed ? `${speed} ft.` : null };
  }

  // Tira en la tabla de baratijas del compendio
  static async _rollTrinket() {
    for (const pack of game.packs) {
      if (pack.metadata.type !== "RollTable") continue;
      try {
        const index = await pack.getIndex();
        const entry = index.find(e => /trinket|baratija|bagatela/i.test(e.name));
        if (!entry) continue;
        const table  = await pack.getDocument(entry._id);
        const draw   = await table.draw({ displayChat: false });
        const result = draw.results?.[0];
        return result?.text ?? result?.getChatText?.() ?? null;
      } catch (_) {}
    }
    // Fallback sin tabla
    const roll = new Roll("1d100");
    await roll.evaluate();
    return `Baratija misteriosa (resultado: ${roll.total})`;
  }

  // ── Manejadores de acciones ───────────────────────────────────────────────

  static async #nextStep(_e, _t) {
    if (this.#state.step < this.#state.totalSteps) { this.#state.step++; await this.render(); }
  }
  static async #prevStep(_e, _t) {
    if (this.#state.step > 1) { this.#state.step--; await this.render(); }
  }

  static async #pickClass(_e, target) {
    const { packid: packId, docid: docId } = target.dataset;
    const pack = game.packs.get(packId);
    if (!pack) return;
    const doc = await pack.getDocument(docId);
    if (!doc) return;
    const sys = doc.system ?? {};
    this.#state.class = {
      _id: docId, packId, name: doc.name, img: doc.img || "icons/svg/mystery-man.svg",
      hitDie:         WizardApp._parseHitDie(sys.hitDie ?? sys.hd?.denomination ?? 8),
      primaryAbility: WizardApp._extractPrimaryAbility(sys),
      armorTraining:  WizardApp._extractArmorTraining(sys),
      armorKeys:      WizardApp._extractArmorKeys(sys),
      weapons:        WizardApp._extractWeapons(sys),
      weaponKeys:     WizardApp._extractWeaponKeys(sys),
      saves:          WizardApp._extractSaves(sys),
      saveKeys:       WizardApp._extractSaveKeys(sys),
      skillChoices:   WizardApp._extractSkillChoices(sys),
    };
    this.#state.armorTraining         = this.#state.class.armorTraining;
    this.#state.saves                 = this.#state.class.saves;
    this.#state.chosenClassSkills     = [];
    this.#state.classEquipmentChoice  = null;
    this.#state._cache.classEquipment = null;
    await this.render();
  }

  static async #pickBackground(_e, target) {
    const { packid: packId, docid: docId } = target.dataset;
    const pack = game.packs.get(packId);
    if (!pack) return;
    const doc = await pack.getDocument(docId);
    if (!doc) return;
    const sys = doc.system ?? {};
    this.#state.background       = { _id: docId, packId, name: doc.name, img: doc.img || "icons/svg/mystery-man.svg" };
    this.#state.backgroundFeat   = await WizardApp._extractFeat(sys);
    this.#state.bgChosenFeatUUID = null;
    this.#state._toolChoiceCategory = WizardApp._extractToolChoiceCategory(sys);
    this.#state._toolSearch         = "";
    this.#state._selectedTools      = [];
    this.#state._cache.tools        = null;
    this.#state._cache.bgEquipment  = null;
    this.#state.proficiencies = {
      skills:    WizardApp._extractSkills(sys),
      skillKeys: WizardApp._extractSkillKeys(sys),
      tools:     WizardApp._extractTools(sys),
    };
    this.#state.bgAbilityOptions   = WizardApp._extractBgAbilityOptions(sys);
    this.#state.bgAbilityMode      = null;
    this.#state.bgAbilityPrimary   = null;
    this.#state.bgAbilitySecondary = null;
    await this.render();
  }

  static #pickBgFeat(_e, target) {
    this.#state.bgChosenFeatUUID = target.dataset.uuid;
    this.render();
  }

  static #toggleClassSkill(_e, target) {
    const key   = target.dataset.skillkey;
    const s     = this.#state;
    const count = s.class?.skillChoices?.count ?? 0;
    if (s.chosenClassSkills.includes(key)) {
      s.chosenClassSkills = s.chosenClassSkills.filter(k => k !== key);
    } else if (s.chosenClassSkills.length < count) {
      s.chosenClassSkills = [...s.chosenClassSkills, key];
    }
    this.render();
  }

  static #setBgMode(_e, target) {
    this.#state.bgAbilityMode      = target.dataset.mode;
    this.#state.bgAbilityPrimary   = null;
    this.#state.bgAbilitySecondary = null;
    this.render();
  }
  static #setBgPrimary(_e, target) {
    const key = target.dataset.abilitykey;
    if (this.#state.bgAbilitySecondary === key) this.#state.bgAbilitySecondary = null;
    this.#state.bgAbilityPrimary = key;
    this.render();
  }
  static #setBgSecondary(_e, target) {
    this.#state.bgAbilitySecondary = target.dataset.abilitykey;
    this.render();
  }

  static #pickEquipmentOption(_e, target) {
    this.#state.classEquipmentChoice = parseInt(target.dataset.index);
    this.render();
  }

  static async #rollTrinket(_e, _t) {
    const text = await WizardApp._rollTrinket();
    if (text) { this.#state.trinket = { text }; this.render(); }
  }

  static async #pickSpecies(_e, target) {
    const { packid: packId, docid: docId } = target.dataset;
    const pack = game.packs.get(packId);
    if (!pack) return;
    const doc = await pack.getDocument(docId);
    if (!doc) return;
    const info = WizardApp._extractSpeciesInfo(doc.system ?? {});
    this.#state.species = { _id: docId, packId, name: doc.name, img: doc.img || "icons/svg/mystery-man.svg", ...info };
    await this.render();
  }

  #renderToolResults() {
    const list = this.element.querySelector(".tool-results");
    if (!list) return;
    const query  = this.#state._toolSearch.trim().toLowerCase();
    const cat    = this.#state._toolChoiceCategory;
    const packId = this.#state._filterToolPack;
    const hasQ   = query.length >= 2;
    if (!hasQ && !cat) { list.innerHTML = ""; return; }
    const results = (this.#state._cache.tools ?? [])
      .filter(t => { if (packId && t.packId !== packId) return false; return hasQ ? t.name.toLowerCase().includes(query) : t.toolType === cat; })
      .slice(0, 24);
    const esc = s => String(s).replace(/"/g, "&quot;");
    list.innerHTML = results.map(t => `
      <li class="tool-result-item" data-action="addTool"
          data-docid="${esc(t._id)}" data-packid="${esc(t.packId)}"
          data-name="${esc(t.name)}" data-img="${esc(t.img)}">
        <img src="${esc(t.img)}" alt="" onerror="this.src='icons/svg/mystery-man.svg'">
        <span class="tool-result-name">${esc(t.name)}</span>
        <span class="tool-result-source">${esc(t.source)}</span>
        <i class="fas fa-plus tool-add-icon"></i>
      </li>`).join("");
  }

  static #addTool(_e, target) {
    const { docid, packid, name, img } = target.dataset;
    if (this.#state._selectedTools.some(t => t._id === docid)) return;
    this.#state._selectedTools.push({ _id: docid, packId: packid, name, img });
    this.#state._toolSearch = "";
    this.render();
  }
  static #removeTool(_e, target) {
    this.#state._selectedTools = this.#state._selectedTools.filter(t => t._id !== target.dataset.docid);
    this.render();
  }

  static #updateHistory(_e, target) {
    const key = target.name;
    const val = target.value;
    this.#state.history[key] = val;
    // No render() aquí para no perder el foco del textarea mientras se escribe
    // Pero ApplicationV2 puede necesitarlo si usamos bindings.
    // Por ahora, lo guardamos. El render() ocurrirá al cambiar de paso.
  }

  static #toggleLanguage(_e, target) {
    const key = target.dataset.langkey;
    const s = this.#state;
    if (s.languages.includes(key)) {
      if (key === "common") return; // No se puede quitar Común
      s.languages = s.languages.filter(l => l !== key);
    } else {
      s.languages.push(key);
    }
    this.render();
  }

  static #setAbilityMode(_e, target) {
    const mode = target.dataset.mode;
    const s = this.#state.abilities;
    s.mode = mode;
    s.arrayPool = [15, 14, 13, 12, 10, 8];
    s.points = 27;
    for (const k of ["str","dex","con","int","wis","cha"]) s[k] = mode === "buy" ? 8 : 10;
    this.render();
  }

  static #assignAbilityScore(_e, target) {
    const ability = target.dataset.ability;
    const value = target.value;
    const s = this.#state.abilities;
    const val = parseInt(value);
    // Devolver valor anterior al pool si existía y no es el base 10
    const old = s[ability];
    if (old !== 10) s.arrayPool.push(old);
    s[ability] = val;
    // Si elegimos algo distinto de 10, lo quitamos del pool
    if (val !== 10) {
      const idx = s.arrayPool.indexOf(val);
      if (idx !== -1) s.arrayPool.splice(idx, 1);
    }
    this.render();
  }

  static #buyAbilityScore(_e, target) {
    const { ability, delta } = target.dataset;
    const s = this.#state.abilities;
    const current = s[ability];
    const next = current + parseInt(delta);
    if (next < 8 || next > 15) return;
    const abilityCosts = { 8: 0, 9: 1, 10: 2, 11: 3, 12: 4, 13: 5, 14: 7, 15: 9 };
    const costDiff = abilityCosts[next] - abilityCosts[current];
    if (s.points < costDiff) return;
    s[ability] = next;
    s.points -= costDiff;
    this.render();
  }

  static async #rollAbilityScores(_e, _t) {
    const s = this.#state.abilities;
    for (const k of ["str","dex","con","int","wis","cha"]) {
      const r = new Roll("4d6kh3");
      await r.evaluate();
      s[k] = r.total;
    }
    this.render();
  }

  static #toggleSpell(_e, target) {
    const { docid, packid, name, img } = target.dataset;
    const s = this.#state;
    if (s.spells.some(sp => sp._id === docid)) {
      s.spells = s.spells.filter(sp => sp._id !== docid);
    } else {
      s.spells.push({ _id: docid, packId: packid, name, img });
    }
    this.render();
  }

  static #updateIdentity(_e, target) {
    this.#state.identity[target.name] = target.value;
  }

  static #updatePersonality(_e, target) {
    this.#state.personality[target.name] = target.value;
  }

  static #updateAppearance(_e, target) {
    this.#state.appearance[target.name] = target.value;
  }

  static async #pickActorImg(_e, _t) {
    const fp = new FilePicker({
      type: "image",
      callback: (path) => { this.#state.identity.img = path; this.render(); }
    });
    fp.browse();
  }

  // ── Crear personaje ───────────────────────────────────────────────────────

  static async #createCharacter(_e, _t) {
    const s = this.#state;
    if (!s.class) return ui.notifications.warn("Elegí una clase antes de continuar.");
    const requiredSkills = s.class?.skillChoices?.count ?? 0;
    if (s.chosenClassSkills.length < requiredSkills) {
      return ui.notifications.warn(`Elegí ${requiredSkills} habilidades de clase (${s.chosenClassSkills.length}/${requiredSkills}).`);
    }

    try {
      const hookId = Hooks.on("renderAdvancementManager", (app) => { Hooks.off("renderAdvancementManager", hookId); app.close({ submit: false }); });

      const actor = await Actor.create({ 
        type: "character", 
        name: s.identity.name || "Nuevo Héroe", 
        img: s.identity.img || s.class.img 
      });

      // 1. Clase + Trasfondo + Especie
      const itemsData = [];
      const classPack = game.packs.get(s.class.packId);
      if (classPack) {
        const classDoc = await classPack.getDocument(s.class._id);
        if (classDoc) { const d = classDoc.toObject(); if (d.system) d.system.levels = s.level; itemsData.push(d); }
      }
      if (s.background) {
        const bgPack = game.packs.get(s.background.packId);
        if (bgPack) { const bgDoc = await bgPack.getDocument(s.background._id); if (bgDoc) itemsData.push(bgDoc.toObject()); }
      }
      if (s.species) {
        const speciesPack = game.packs.get(s.species.packId);
        if (speciesPack) { const speciesDoc = await speciesPack.getDocument(s.species._id); if (speciesDoc) itemsData.push(speciesDoc.toObject()); }
      }
      if (itemsData.length) await actor.createEmbeddedDocuments("Item", itemsData);

      // 2. Dotes y Conjuros
      const secondaryItems = [];
      const featUUID = s.backgroundFeat?.options ? s.bgChosenFeatUUID : (s.backgroundFeat?.uuid ?? null);
      if (featUUID) {
        const d = await fromUuid(featUUID);
        if (d) secondaryItems.push(d.toObject());
      }
      for (const sp of s.spells) {
        const d = await fromUuid(`Compendium.${sp.packId}.Item.${sp._id}`);
        if (d) secondaryItems.push(d.toObject());
      }
      if (secondaryItems.length) await actor.createEmbeddedDocuments("Item", secondaryItems);

      // 3. Equipo
      const equipItems = [];
      const currUpd = {};
      const chosenEquip = (s._cache.classEquipment ?? [])[s.classEquipmentChoice ?? -1];
      if (chosenEquip) {
        for (const item of chosenEquip.items) {
          if (item.isCurrency) currUpd[`system.currency.${item.denom}`] = (actor.system.currency?.[item.denom] ?? 0) + item.value;
          else if (item.uuid) { const d = await fromUuid(item.uuid); if (d) { const obj = d.toObject(); obj.system.quantity = item.qty; equipItems.push(obj); } }
        }
      }
      const bgEquip = s._cache.bgEquipment ?? [];
      for (const item of bgEquip) {
        if (item.isCurrency) currUpd[`system.currency.${item.denom}`] = (actor.system.currency?.[item.denom] ?? 0) + item.value;
        else if (item.uuid) { const d = await fromUuid(item.uuid); if (d) { const obj = d.toObject(); obj.system.quantity = item.qty; equipItems.push(obj); } }
      }
      if (equipItems.length) await actor.createEmbeddedDocuments("Item", equipItems);
      if (Object.keys(currUpd).length) await actor.update(currUpd);

      // 4. Baratija
      if (s.trinket?.text) {
        await actor.createEmbeddedDocuments("Item", [{
          name: s.trinket.text, type: "loot",
          img: "icons/commodities/treasure/brooch-pin-silver.webp",
          system: { quantity: 1 },
        }]);
      }

      Hooks.off("renderAdvancementManager", hookId);

      // 5. Actualización Masiva de Atributos y Detalles
      const updates = {
        "system.details.alignment": s.alignment,
        "system.details.gender": s.identity.gender,
        "system.details.appearance": `Ojos: ${s.appearance.eyes}, Cabello: ${s.appearance.hair}, Piel: ${s.appearance.skin}, Altura: ${s.appearance.height}, Peso: ${s.appearance.weight}`,
        "system.traits.languages.value": [...s.languages]
      };

      // Biografía combinada
      let bio = "";
      if (s.history.upbringing) bio += `<h3>Crianza</h3><p>${s.history.upbringing}</p>`;
      if (s.history.motivation) bio += `<h3>Motivación</h3><p>${s.history.motivation}</p>`;
      bio += `<h3>Personalidad</h3><ul>
        <li><strong>Rasgos:</strong> ${s.personality.traits}</li>
        <li><strong>Ideales:</strong> ${s.personality.ideals}</li>
        <li><strong>Vínculos:</strong> ${s.personality.bonds}</li>
        <li><strong>Defectos:</strong> ${s.personality.flaws}</li>
      </ul>`;
      updates["system.details.biography.value"] = bio;

      // Habilidades (Base + Bonos)
      for (const k of ["str","dex","con","int","wis","cha"]) {
        let bonus = 0;
        if (s.bgAbilityMode === "equal" && (s.bgAbilityOptions ?? []).some(o => o.key === k)) bonus = 1;
        else if (s.bgAbilityMode === "split") {
          if (s.bgAbilityPrimary === k) bonus = 2;
          else if (s.bgAbilitySecondary === k) bonus = 1;
        }
        updates[`system.abilities.${k}.value`] = s.abilities[k] + bonus;
      }

      // Proficiencias manuales
      for (const key of (s.class.saveKeys ?? [])) updates[`system.abilities.${key}.proficient`] = 1;
      const armorKeys = s.class.armorKeys ?? [];
      if (armorKeys.length) updates["system.traits.armorProf.value"] = [...new Set([...(actor.system.traits?.armorProf?.value ?? []), ...armorKeys])];
      const weaponKeys = s.class.weaponKeys ?? [];
      if (weaponKeys.length) updates["system.traits.weaponProf.value"] = [...new Set([...(actor.system.traits?.weaponProf?.value ?? []), ...weaponKeys])];
      for (const key of (s.proficiencies.skillKeys ?? [])) updates[`system.skills.${key}.value`] = 1;
      for (const key of s.chosenClassSkills) updates[`system.skills.${key}.value`] = 1;
      
      // Aplicar updates
      await actor.update(updates);

      this.close();
      actor.sheet.render(true);
      ui.notifications.info("¡Héroe creado con éxito!");

    } catch (err) {
      console.error("Character Wizard |", err);
      ui.notifications.error("Fallo crítico en la creación del actor.");
    }
  }
}

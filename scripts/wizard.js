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
  // misc
  forg: "Útiles para Falsificar", disg: "Útiles de Disfraz",
  herb: "Kit de Herborista",      navg: "Útiles de Navegación",
  pois: "Kit de Venenos",         thief: "Útiles de Ladrón",
  // music (category: "music")
  bagpipes: "Gaita", drum: "Tambor", dulcimer: "Dulcémele",
  flute: "Flauta", horn: "Cuerno", lute: "Laúd", lyre: "Lira",
  panflute: "Flauta de Pan", shawm: "Chirimía", viol: "Viola",
  // artisan (category: "art")
  alchemist: "Útiles de Alquimista", brewer: "Útiles de Cervecero",
  calligrapher: "Útiles de Calígrafo", carpenter: "Útiles de Carpintero",
  cartographer: "Útiles de Cartógrafo", cobbler: "Útiles de Zapatero",
  cook: "Útiles de Cocinero", glassblower: "Útiles de Soplador de Vidrio",
  jeweler: "Útiles de Joyero", leatherworker: "Útiles de Curtidor",
  mason: "Útiles de Albañil", painter: "Útiles de Pintor",
  potter: "Útiles de Alfarero", smith: "Útiles de Herrero",
  tinker: "Útiles de Hojalatero", weaver: "Útiles de Tejedor",
  woodcarver: "Útiles de Tallador",
  // gaming sets (category: "game")
  card: "Cartas de Juego", chess: "Ajedrez de Dragones", dice: "Juego de Dados",
};

// Mapeo de tool key → categoría dnd5e (art | game | music)
const TOOL_CATEGORY_MAP = {
  bagpipes: "music", drum: "music", dulcimer: "music", flute: "music",
  horn: "music", lute: "music", lyre: "music", panflute: "music", shawm: "music", viol: "music",
  alchemist: "art", brewer: "art", calligrapher: "art", carpenter: "art",
  cartographer: "art", cobbler: "art", cook: "art", glassblower: "art",
  jeweler: "art", leatherworker: "art", mason: "art", painter: "art",
  potter: "art", smith: "art", tinker: "art", weaver: "art", woodcarver: "art",
  card: "game", chess: "game", dice: "game",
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
  sylvan: "Silvano", undercommon: "Infracomún",
  cant: "Jerga de ladrones",
};

const STEP_LABELS = [
  "Clase", "Nivel y Rasgos", "Trasfondo",
  "Detalles del Trasfondo", "Equipo de Clase", "Equipo del Trasfondo", "Equipo Extra", "Especie", "Detalles de la Especie", "Rasgos de Especie", "Competencias", "Mejoras (Trasfondo)",
  "Puntuaciones Base", "Estadísticas Derivadas",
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
      toggleClassToolChoice: WizardApp.#toggleClassToolChoice,
      addTool:             WizardApp.#addTool,
      removeTool:          WizardApp.#removeTool,
      setBgMode:           WizardApp.#setBgMode,
      setBgPrimary:        WizardApp.#setBgPrimary,
      setBgSecondary:      WizardApp.#setBgSecondary,
      pickEquipmentOption:   WizardApp.#pickEquipmentOption,
      pickBgEquipmentOption: WizardApp.#pickBgEquipmentOption,
      rollTrinket:         WizardApp.#rollTrinket,
      pickSpecies:         WizardApp.#pickSpecies,
      toggleSpeciesTrait:       WizardApp.#toggleSpeciesTrait,
      pickSpeciesSize:          WizardApp.#pickSpeciesSize,
      toggleSpeciesItemChoice:  WizardApp.#toggleSpeciesItemChoice,
      toggleClassItemChoice:    WizardApp.#toggleClassItemChoice,
      toggleFeatTrait:          WizardApp.#toggleFeatTrait,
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
      toggleFeatSpell:         WizardApp.#toggleFeatSpell,
      toggleExpertise:     WizardApp.#toggleExpertise,
      toggleWeaponMastery: WizardApp.#toggleWeaponMastery,
      selectFeatSpellClass:    WizardApp.#selectFeatSpellClass,
      selectFeatSpellAbility:  WizardApp.#selectFeatSpellAbility,
      previewSpell:          WizardApp.#previewSpell,
      pickActorImg:        WizardApp.#pickActorImg,
    },
  };

  static PARTS = {
    wizard: { template: "modules/character-wizard/templates/wizard.hbs", scrollable: [".wizard-body"] },
  };

  // ── Estado ────────────────────────────────────────────────────────────────

  #state = {
    step: 1,
    totalSteps: 20,
    class: null,
    level: 1,
    armorTraining: [],
    saves: [],
    chosenClassSkills: [],
    classToolChoices: [],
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
    bgEquipmentChoice: null,
    trinket: null,
    wantShop: false,
    species: null,
    speciesTraitChoices: [],
    speciesItemChoices: [],
    speciesSize: null,
    classItemChoices: [],
    _speciesChoicesFor: null,
    featTraitChoices: {},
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
    chosenCantrips: [],
    chosenClassSpells: [],
    featSpellChoices: {},  // { [featUuid]: { cantrips: [], spells: [] } }
    identity: { name: "Nuevo Héroe", gender: "", img: "icons/svg/mystery-man.svg" },
    expertiseChoices: [],
    weaponMasteryChoices: [],
    // Filtros / búsqueda
    _filterClassPack: "",
    _filterBgPack: "",
    _filterSpeciesPack: "",
    _filterSpellPack: "",
    _spellSearch: "",
    _filterToolPack: "",
    _toolSearch: "",
    _toolChoiceCategory: null,
    _selectedTools: [],
    _cache: {
      classes: null, backgrounds: null, species: null,
      tools: null, classEquipment: null, bgEquipmentOptions: null,
      classDoc: null, spells: null, speciesAdvancements: null, classAdvancements: null,
      featAdv: {},
      featSpells: {},
      spellLists: {},  // { [listPageUuid]: Set<spellNameLower> }
      classExpertise: null,
      classWeaponMastery: null,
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
    if (s.step === 3 && !s._cache.backgrounds) {
      s._loading = true; s._cache.backgrounds = await WizardApp._loadByType("background"); s._loading = false;
    }
    if (s.step === 5) {
      if (s._cache.classEquipment === null && s.class) {
        s._loading = true;
        const pack = game.packs.get(s.class.packId);
        const doc  = pack ? await pack.getDocument(s.class._id) : null;
        s._cache.classEquipment = doc ? await WizardApp._extractClassEquipmentOptions(doc.system ?? {}) : [];
        s._loading = false;
      }
      if (s._cache.bgEquipmentOptions === null && s.background) {
        const pack = game.packs.get(s.background.packId);
        const doc  = pack ? await pack.getDocument(s.background._id) : null;
        s._cache.bgEquipmentOptions = doc ? await WizardApp._extractBgEquipmentOptions(doc.system ?? {}) : [];
      }
    }
    if (s.step === 8 && !s._cache.species) {
      s._loading = true; s._cache.species = await WizardApp._loadByType("race"); s._loading = false;
    }
    if (s.step === 10 && s.species && !s._cache.speciesAdvancements) {
      s._loading = true;
      const specPack = game.packs.get(s.species.packId);
      const specDoc  = specPack ? await specPack.getDocument(s.species._id) : null;
      s._cache.speciesAdvancements = specDoc
        ? WizardApp._parseSpeciesAdvancements(specDoc.system ?? {}, { maxLevel: s.level })
        : { traitChoices: [], grantedTraits: [], grantedItems: [], sizes: [], forcedSize: null };
      if (s._speciesChoicesFor !== s.species._id) {
        s.speciesTraitChoices = s._cache.speciesAdvancements.traitChoices.map(tc => ({ advancementId: tc.advancementId, chosen: [] }));
        s.speciesItemChoices  = s._cache.speciesAdvancements.itemChoices.map(ic => ({ advancementId: ic.advancementId, chosen: [] }));
        if (s._cache.speciesAdvancements.forcedSize) s.speciesSize = s._cache.speciesAdvancements.forcedSize;
        s._speciesChoicesFor = s.species._id;
      }
      s._loading = false;
    }
    // Cargar advancements de feats elegidos (trait choices como instrumentos en Musician)
    {
      for (const uuid of WizardApp._activeFeatUuids(s)) {
        if (!(uuid in s._cache.featAdv)) {
          s._cache.featAdv[uuid] = null;
          try {
            const doc = await fromUuid(uuid);
            if (doc) {
              const parsed = WizardApp._parseSpeciesAdvancements(doc.system ?? {});
              parsed._name = doc.name;
              // Feats sin advancements mecánicos (ej: Magic Initiate PHB 2024) → inferir desde descripción
              if (!parsed.hasSpellcasting) {
                const grant = WizardApp._inferSpellGrantFromDescription(doc.system?.description?.value ?? "");
                if (grant) { parsed.hasSpellcasting = true; parsed.spellGrant = grant; }
              }
              s._cache.featAdv[uuid] = parsed;
            }
          } catch (_) { s._cache.featAdv[uuid] = null; }
        }
      }
    }
    if (s.step === 11 && !s._cache.tools) {
      s._cache.tools = await WizardApp._loadTools();
    }
    if (s.step >= 11 && s.class) {
      let resolvedClassDoc = null;
      if (s._cache.classExpertise === null || s._cache.classWeaponMastery === null) {
        const classPack = game.packs.get(s.class.packId);
        resolvedClassDoc = classPack ? await classPack.getDocument(s.class._id) : null;
      }
      if (resolvedClassDoc) {
        if (s._cache.classExpertise === null)
          s._cache.classExpertise = WizardApp._extractExpertiseTrait(resolvedClassDoc.system ?? {});
        if (s._cache.classWeaponMastery === null)
          s._cache.classWeaponMastery = WizardApp._extractWeaponMasteryTrait(resolvedClassDoc.system ?? {});
      }
    }
    if (s.step === 15 && !s._cache.spells && s.class && WizardApp._hasSpellcasting(s)) {
      s._loading = true; s._cache.spells = await WizardApp._loadClassSpells(s); s._loading = false;
    }
    if (s.step === 15) {
      for (const uuid of WizardApp._activeFeatUuids(s)) {
        const adv = s._cache.featAdv?.[uuid];
        if (adv?.spellGrant && !(uuid in s._cache.featSpells)) {
          s._loading = true;
          s._cache.featSpells[uuid] = await WizardApp._loadFeatSpells(adv.spellGrant.maxLevel);
          s._loading = false;
        }
        // Cargar spell list de la clase seleccionada para el feat
        const selClass = s.featSpellChoices[uuid]?.selectedClass;
        if (selClass?.listPageUuid && !(selClass.listPageUuid in s._cache.spellLists)) {
          try {
            const page = await fromUuid(selClass.listPageUuid);
            const raw  = page?.system?.spells;
            // raw puede ser Set<uuid> o Array<uuid|{uuid}> según versión de dnd5e
            const uuids = raw instanceof Set
              ? [...raw]
              : Array.isArray(raw)
                ? raw.map(e => typeof e === "string" ? e : e?.uuid).filter(Boolean)
                : [];
            // Resolver UUIDs a nombres usando el índice del pack (sin cargar documentos completos)
            const nameSet = new Set();
            for (const uuid of uuids) {
              // UUID format: Compendium.<packId>.<type>.<id>  o  Compendium.<packId>.<id>
              const parts = uuid.split(".");
              const packId = parts[1] ? `${parts[1]}.${parts[2] ?? ""}` : null;
              const itemId = parts[parts.length - 1];
              if (!packId || !itemId) continue;
              const pack = game.packs.get(packId) ?? game.packs.get(`${parts[1]}.${parts[2]}.${parts[3]}`.replace(/\.$/, ""));
              if (!pack) continue;
              // getIndex es cacheado por Foundry — no hace request si ya fue llamado
              const idx = pack.index.size ? pack.index : await pack.getIndex();
              const entry = idx.get(itemId);
              if (entry?.name) nameSet.add(entry.name.toLowerCase());
            }
            s._cache.spellLists[selClass.listPageUuid] = nameSet;
          } catch (_) { s._cache.spellLists[selClass.listPageUuid] = new Set(); }
        }
      }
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
    // Skills ya poseídas: background + especie + feats (ej: Skillful del Humano)
    const bgSkillKeys = new Set([
      ...(s.proficiencies.skillKeys ?? []),
      ...(s.speciesTraitChoices ?? []).flatMap(c => c.chosen ?? [])
        .filter(k => k.startsWith("skills:")).map(k => k.replace("skills:", "")),
      ...Object.values(s.featTraitChoices ?? {}).flatMap(entries =>
        (entries ?? []).flatMap(e => e.chosen ?? [])
      ).filter(k => k.startsWith("skills:")).map(k => k.replace("skills:", "")),
    ]);
    const skillChoices = s.class?.skillChoices ? {
      count: skillChoiceCount, chosen: s.chosenClassSkills.length,
      maxReached: s.chosenClassSkills.length >= skillChoiceCount,
      pool: s.class.skillChoices.pool.map(item => {
        const alreadyOwned = bgSkillKeys.has(item.key);
        const chosen       = s.chosenClassSkills.includes(item.key);
        const full         = s.chosenClassSkills.length >= skillChoiceCount;
        return {
          key: item.key, label: item.label,
          alreadyOwned,
          chosen,
          disabled: alreadyOwned || (!chosen && full),
        };
      }),
    } : null;

    // Class tool choices (ej: Bard → 3 instrumentos, Monk → 1 herramienta/instrumento)
    // Tools ya poseídas: background grants + flat class grants.
    const ownedToolKeys = new Set([
      ...(s.proficiencies?.tools ?? []).map(k => `tool:${k}`),
      ...(s.class?.toolKeys ?? []).map(k => `tool:${k}`),
    ]);
    const classToolChoiceData = (s.class?.toolChoices ?? []).map(tc => {
      const cs     = s.classToolChoices.find(c => c.advancementId === tc.advancementId);
      const chosen = cs?.chosen ?? [];
      const full   = chosen.length >= tc.count;
      return {
        ...tc,
        chosen,
        options: tc.options.map(opt => {
          const alreadyOwned = ownedToolKeys.has(opt.key);
          return {
            ...opt,
            alreadyOwned,
            chosen: chosen.includes(opt.key),
            disabled: alreadyOwned || (full && !chosen.includes(opt.key)),
          };
        }),
      };
    });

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

    const classEquipmentOptions = s._cache.classEquipment     ?? [];
    const bgEquipmentOptions    = s._cache.bgEquipmentOptions ?? [];

    return {
      step: s.step, totalSteps: s.totalSteps,
      stepLabel: STEP_LABELS[s.step - 1] ?? `Paso ${s.step}`,
      progressDots: (() => {
        const skipped = WizardApp._computeSkippedSteps(s);
        let effectiveIdx = 0;
        return Array.from({ length: s.totalSteps }, (_, i) => {
          const n = i + 1;
          if (skipped.has(n)) return null;
          effectiveIdx++;
          return { step: n, active: n === s.step, done: n < s.step, index: effectiveIdx };
        }).filter(Boolean);
      })(),
      effectiveStep: (() => {
        const skipped = WizardApp._computeSkippedSteps(s);
        return s.step - [...skipped].filter(n => n < s.step).length;
      })(),
      effectiveTotalSteps: (() => {
        const skipped = WizardApp._computeSkippedSteps(s);
        return s.totalSteps - skipped.size;
      })(),
      hasSpellcasting: WizardApp._hasSpellcasting(s),
      spellcasting: s.class?.spellcasting ?? null,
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
      classToolChoiceData,
      toolCategoryLabel: WizardApp._toolCategoryLabel(s._toolChoiceCategory),
      selectedTools: s._selectedTools,
      classEquipmentOptions: s._cache.classEquipment     ?? [],
      bgEquipmentOptions:    s._cache.bgEquipmentOptions ?? [],
      spellCounts:          WizardApp._calcSpellCounts(s),
      spellcastingInfo:     WizardApp._spellcastingInfo(s),
      spellPacks:           WizardApp._packsFrom([
        ...(s._cache.spells?.cantrips ?? []),
        ...(s._cache.spells?.spells   ?? []),
        // Incluir packs de feat spells (ej: Magic Initiate en clases no lanzadoras)
        ...Object.values(s._cache.featSpells ?? {}).flatMap(fs => [...(fs.cantrips ?? []), ...(fs.spells ?? [])]),
      ]),
      availableCantrips:    WizardApp._filterAndMarkSpells(s, "cantrip"),
      availableClassSpells: WizardApp._filterAndMarkSpells(s, "class"),
      chosenCantripsCount:    s.chosenCantrips.length,
      chosenClassSpellsCount: s.chosenClassSpells.length,
      featSpellSections:    WizardApp._buildFeatSpellContext(s),
      expertiseData: (() => {
        const exp = s._cache.classExpertise;
        if (!exp) return null;
        // Skills con proficiency: background + clase + especie + feats (ej: Skillful del Humano)
        const proficientKeys = new Set([
          ...(s.proficiencies?.skillKeys ?? []),
          ...(s.chosenClassSkills ?? []),
          // Species trait choices (skills:acr → acr)
          ...(s.speciesTraitChoices ?? []).flatMap(c => c.chosen ?? [])
            .filter(k => k.startsWith("skills:")).map(k => k.replace("skills:", "")),
          // Feat trait choices (ej: Skillful, Skilled)
          ...Object.values(s.featTraitChoices ?? {}).flatMap(entries =>
            (entries ?? []).flatMap(e => e.chosen ?? [])
          ).filter(k => k.startsWith("skills:")).map(k => k.replace("skills:", "")),
        ]);
        const options = Object.entries(SKILL_ES).map(([key, label]) => ({
          key, label,
          chosen:   s.expertiseChoices.includes(key),
          // ocultar skills sin proficiency — solo mostrar las disponibles
          hidden:   !proficientKeys.has(key),
          disabled: s.expertiseChoices.length >= exp.needed && !s.expertiseChoices.includes(key),
        }));
        return {
          needed:        exp.needed,
          chosen:        s.expertiseChoices,
          full:          s.expertiseChoices.length >= exp.needed,
          hasProficient: options.some(o => !o.hidden),
          options,
        };
      })(),
      weaponMasteryData: (() => {
        const wm = s._cache.classWeaponMastery;
        if (!wm) return null;
        const SIMPLE_WEAPONS_ES = {
          "sim:club": "Garrote", "sim:dagger": "Daga", "sim:greatclub": "Porrazo",
          "sim:handaxe": "Hacha de mano", "sim:javelin": "Jabalina", "sim:lighthammer": "Martillo ligero",
          "sim:mace": "Maza", "sim:quarterstaff": "Bastón", "sim:sickle": "Hoz", "sim:spear": "Lanza",
          "sim:dart": "Dardo", "sim:lightcrossbow": "Ballesta ligera", "sim:shortbow": "Arco corto", "sim:sling": "Honda",
        };
        const MARTIAL_WEAPONS_ES = {
          "mar:handcrossbow": "Ballesta de mano", "mar:rapier": "Estoque", "mar:scimitar": "Cimitarra",
          "mar:shortsword": "Espada corta", "mar:whip": "Látigo", "mar:longsword": "Espada larga",
          "mar:greataxe": "Hacha grande", "mar:greatsword": "Espadón", "mar:battleaxe": "Hacha de batalla",
          "mar:flail": "Flagelo", "mar:glaive": "Glaive", "mar:halberd": "Alabarda",
          "mar:lance": "Lanza de caballería", "mar:maul": "Mazo pesado", "mar:morningstar": "Estrella de la mañana",
          "mar:pike": "Pica", "mar:trident": "Tridente", "mar:warpick": "Piolet de guerra",
          "mar:warhammer": "Martillo de guerra", "mar:heavycrossbow": "Ballesta pesada", "mar:longbow": "Arco largo",
        };
        const weaponKeys = s.class?.weaponKeys ?? [];
        const options = [];
        for (const wk of weaponKeys) {
          if (wk === "sim") {
            for (const [k, v] of Object.entries(SIMPLE_WEAPONS_ES)) options.push({ key: k, label: v });
          } else if (wk === "mar") {
            for (const [k, v] of Object.entries(MARTIAL_WEAPONS_ES)) options.push({ key: k, label: v });
          } else {
            // wk puede ser "mar:shortsword" o "handcrossbow" — buscar directo primero
            const label = MARTIAL_WEAPONS_ES[wk] ?? SIMPLE_WEAPONS_ES[wk]
              ?? MARTIAL_WEAPONS_ES[`mar:${wk}`] ?? SIMPLE_WEAPONS_ES[`sim:${wk}`] ?? wk;
            options.push({ key: wk, label });
          }
        }
        return {
          needed: wm.needed,
          chosen: s.weaponMasteryChoices,
          full: s.weaponMasteryChoices.length >= wm.needed,
          options: options.map(opt => ({
            ...opt,
            chosen: s.weaponMasteryChoices.includes(opt.key),
            disabled: s.weaponMasteryChoices.length >= wm.needed && !s.weaponMasteryChoices.includes(opt.key),
          })),
        };
      })(),
      allLanguages: Object.entries(LANGUAGES_ES).map(([key, label]) => ({
        key, label, chosen: s.languages.includes(key),
      })),
      bgDescription: (s.step === 4 && s.background?.description)
        ? await (foundry.applications?.ux?.TextEditor?.implementation ?? TextEditor).enrichHTML(s.background.description)
        : "",
      speciesDescription: (s.step === 9 && s.species?.description)
        ? await (foundry.applications?.ux?.TextEditor?.implementation ?? TextEditor).enrichHTML(s.species.description)
        : "",
      speciesAdvancements: s._cache.speciesAdvancements ?? null,
      speciesTraitChoiceData: (s._cache.speciesAdvancements?.traitChoices ?? []).map(tc => {
        const cs = s.speciesTraitChoices.find(c => c.advancementId === tc.advancementId);
        const chosen = cs?.chosen ?? [];
        const full = chosen.length >= tc.count;
        const ownedSkills = new Set([
          ...(s.proficiencies.skillKeys ?? []).map(k => `skills:${k}`),
          ...(s.chosenClassSkills ?? []).map(k => `skills:${k}`),
        ]);
        const ownedTools = new Set((s.proficiencies?.tools ?? []).map(k => `tool:${k}`));
        const isOwned = key => ownedSkills.has(key) || ownedTools.has(key);
        const applyFlags = opt => {
          const alreadyOwned = isOwned(opt.key);
          return {
            ...opt,
            alreadyOwned,
            chosen: chosen.includes(opt.key),
            disabled: alreadyOwned || (full && !chosen.includes(opt.key)),
          };
        };
        return {
          ...tc,
          chosen,
          options: tc.options.map(applyFlags),
          groups: tc.groups ? tc.groups.map(g => ({ ...g, options: g.options.map(applyFlags) })) : null,
        };
      }),
      bgFeatAdvData: WizardApp._buildFeatTraitContext(s, WizardApp._bgFeatUuid(s)),
      speciesItemChoiceData: (s._cache.speciesAdvancements?.itemChoices ?? []).map(ic => {
        const cs = s.speciesItemChoices.find(c => c.advancementId === ic.advancementId);
        const chosen = cs?.chosen ?? [];
        const full = chosen.length >= ic.count;
        const bgFeatUuid = s.bgChosenFeatUUID ?? s.backgroundFeat?.uuid ?? null;
        return {
          ...ic,
          chosen,
          poolItems: ic.poolItems.map(item => {
            const alreadyOwned = !!bgFeatUuid && item.uuid === bgFeatUuid;
            return {
              ...item,
              chosen: chosen.includes(item.uuid),
              alreadyOwned,
              disabled: alreadyOwned || (full && !chosen.includes(item.uuid)),
            };
          }),
          chosenFeatAdvData: chosen.flatMap(uuid => WizardApp._buildFeatTraitContext(s, uuid) ?? []),
        };
      }),
      classItemChoiceData: (s._cache.classAdvancements ?? [])
        .filter(ic => ic.level <= (s.level ?? 1))
        .map(ic => {
          const cs = s.classItemChoices.find(c => c.advancementId === ic.advancementId);
          const chosen = cs?.chosen ?? [];
          const full = chosen.length >= ic.count;
          return {
            ...ic,
            chosen,
            poolItems: ic.poolItems.map(item => ({
              ...item,
              chosen: chosen.includes(item.uuid),
              disabled: full && !chosen.includes(item.uuid),
            })),
          };
        }),
      selectedClassId:   s.class?._id      ?? null,
      selectedBgId:      s.background?._id ?? null,
      selectedSpeciesId: s.species?._id    ?? null,
      proficiencyBonus: pb,
      canGoPrev: s.step > 1,
      canGoNext: (() => {
        if (!WizardApp._canAdvance(s)) return false;
        const skipped = WizardApp._computeSkippedSteps(s);
        let next = s.step + 1;
        while (next <= s.totalSteps && skipped.has(next)) next++;
        return next <= s.totalSteps;
      })(),
      isLastStep: (() => {
        const skipped = WizardApp._computeSkippedSteps(s);
        let next = s.step + 1;
        while (next <= s.totalSteps && skipped.has(next)) next++;
        return next > s.totalSteps;
      })(),
      loading: s._loading,
      itemPilesActive: game.modules.get("item-piles")?.active ?? false,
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
    this.element.querySelectorAll('select[data-ability]').forEach(sel => {
      sel.addEventListener("change", (e) => WizardApp.#assignAbilityScore.call(this, e, e.target));
    });
    this.element.querySelector('[name="filterClassPack"]')?.addEventListener("change",   (e) => { this.#state._filterClassPack   = e.target.value; this.render(); });
    this.element.querySelector('[name="filterBgPack"]')?.addEventListener("change",     (e) => { this.#state._filterBgPack      = e.target.value; this.render(); });
    this.element.querySelector('[name="filterSpeciesPack"]')?.addEventListener("change",(e) => { this.#state._filterSpeciesPack = e.target.value; this.render(); });
    this.element.querySelector('[name="filterToolPack"]')?.addEventListener("change",   (e) => { this.#state._filterToolPack    = e.target.value; this.#renderToolResults(); });
    this.element.querySelector('[name="filterSpellPack"]')?.addEventListener("change",  (e) => { this.#state._filterSpellPack = e.target.value; this.render(); });
    this.element.querySelector('[name="spellSearch"]')?.addEventListener("input",      (e) => { this.#state._spellSearch       = e.target.value; this.render(); });

    // Delegación de eventos para inputs y textareas
    this.element.addEventListener("input", (e) => {
      const { name, className } = e.target;
      if (!name) return;

      if (className.includes("history-input")) {
        this.#state.history[name] = e.target.value;
      } else if (name === "alignment") {
        this.#state.alignment = e.target.value;
      } else if (e.target.closest(".personality-grid")) {
        this.#state.personality[name] = e.target.value;
      } else if (e.target.closest(".form-grid")) {
        this.#state.appearance[name] = e.target.value;
      } else if (name === "name" || name === "gender") {
        this.#state.identity[name] = e.target.value;
      } else if (name === "wantShop") {
        this.#state.wantShop = e.target.checked;
      }
    });
  }

  // ── Utilidades ────────────────────────────────────────────────────────────

  static _normAdvancements(sys) {
    return (sys?.advancement ?? []).map(a => typeof a?.toObject === "function" ? a.toObject() : (a ?? {}));
  }

  static _calcProfBonus(level) { return Math.ceil(1 + level / 4); }

  static async _loadClassSpells(s) {
    const sc = s.class?.spellcasting;
    if (!sc) return { cantrips: [], spells: [] };

    const maxLevel = WizardApp._maxSpellLevel(sc.progression, s.level ?? 1);

    // Fallback: buscar spell list por identifier de clase en packs de journals
    let resolvedSpellList = sc.spellList;
    if (!resolvedSpellList) {
      const classId = s.class?.identifier;
      if (classId) {
        outer: for (const pack of game.packs) {
          if (pack.metadata.type !== "JournalEntry") continue;
          try {
            const idx = await pack.getIndex();
            for (const entry of idx) {
              try {
                const jDoc = await pack.getDocument(entry._id);
                for (const page of (jDoc.pages?.contents ?? [])) {
                  if (page.type === "spells" && page.system?.identifier === classId) {
                    resolvedSpellList = page.uuid;
                    break outer;
                  }
                }
              } catch (_) {}
            }
          } catch (_) {}
        }
      }
    }

    // Intentar obtener UUIDs de la spell list de la clase
    let classSpellUuids = null;
    if (resolvedSpellList) {
      const flatten = (v) => {
        if (!v) return [];
        if (v instanceof Set) return [...v];
        if (Array.isArray(v)) return v;
        if (typeof v === "object") return Object.values(v).flat();
        return [];
      };
      const toUuid = (e) => (typeof e === "string" ? e : (e?.uuid ?? e?.id ?? null));

      // Intento 1: fromUuid directo
      try {
        const listDoc = await fromUuid(resolvedSpellList);
        if (listDoc) {
          const raw = listDoc.system?.spells;
          const uuids = flatten(raw).map(toUuid).filter(Boolean);
          // Si es JournalEntry con páginas, buscar ahí
          if (!uuids.length && listDoc.pages) {
            for (const page of (listDoc.pages?.contents ?? [...(listDoc.pages ?? [])])) {
              const pageUuids = flatten(page.system?.spells).map(toUuid).filter(Boolean);
              if (pageUuids.length) { classSpellUuids = new Set(pageUuids); break; }
            }
          } else if (uuids.length) {
            classSpellUuids = new Set(uuids);
          }
        }
      } catch (_) {}

      // Intento 2: dnd5e registry de spell lists
      if (!classSpellUuids?.size) {
        try {
          const registry = game.dnd5e?.registry?.spellLists;
          if (registry) {
            const list = registry.get?.(resolvedSpellList)
              ?? [...(registry.values?.() ?? [])].find(l => l.uuid === resolvedSpellList || l.system?.identifier === resolvedSpellList);
            if (list) {
              const uuids = flatten(list.system?.spells).map(toUuid).filter(Boolean);
              if (uuids.length) classSpellUuids = new Set(uuids);
            }
          }
        } catch (_) {}
      }

      if (!classSpellUuids?.size) {
        console.warn(`Character Wizard | No se pudo resolver la spell list "${resolvedSpellList}" — mostrando todos los conjuros`);
        classSpellUuids = null;
      }
    }

    // Convertir UUIDs de la lista a nombres (agnóstico al pack) usando índice
    let classSpellNames = null;
    if (classSpellUuids?.size) {
      classSpellNames = new Set();
      for (const uuid of classSpellUuids) {
        const parts   = uuid.split(".");
        const packId  = parts.length >= 4 ? `${parts[1]}.${parts[2]}` : null;
        const itemId  = parts[parts.length - 1];
        if (!packId || !itemId) continue;
        const pack = game.packs.get(packId);
        if (!pack) continue;
        const idx = pack.index.size ? pack.index : await pack.getIndex();
        const entry = idx.get(itemId);
        if (entry?.name) classSpellNames.add(entry.name.toLowerCase());
      }
      if (!classSpellNames.size) classSpellNames = null;
    }

    const cantrips = [];
    const spells   = [];

    for (const pack of game.packs) {
      if (pack.metadata.type !== "Item") continue;
      try {
        const index = await pack.getIndex({ fields: ["name", "img", "type", "system.level"] });
        for (const entry of index) {
          if (entry.type !== "spell") continue;
          const lvl = entry.system?.level ?? -1;
          if (lvl !== 0 && (lvl < 1 || lvl > maxLevel)) continue;
          if (classSpellNames && !classSpellNames.has(entry.name.toLowerCase())) continue;
          const item = { _id: entry._id, packId: pack.collection, name: entry.name, img: entry.img, level: lvl, uuid: `Compendium.${pack.collection}.Item.${entry._id}` };
          if (lvl === 0) cantrips.push(item);
          else spells.push(item);
        }
      } catch (_) {}
    }

    cantrips.sort((a, b) => a.name.localeCompare(b.name));
    spells.sort((a, b) => a.level - b.level || a.name.localeCompare(b.name));
    return { cantrips, spells };
  }

  static _canAdvance(state) {
    const s = state;
    if (s.step === 1) return !!s.class;
    if (s.step === 2) {
      if (!(s.level >= 1)) return false;
      const relevantChoices = (s._cache.classAdvancements ?? []).filter(ic => ic.level <= (s.level ?? 1));
      for (const ic of relevantChoices) {
        const cs = s.classItemChoices.find(c => c.advancementId === ic.advancementId);
        if ((cs?.chosen.length ?? 0) < ic.count) return false;
      }
      return true;
    }
    if (s.step === 3) return !!s.background;
    if (s.step === 4) {
      if (s.backgroundFeat?.options?.length && !s.bgChosenFeatUUID) return false;
      const featUuid = WizardApp._bgFeatUuid(s);
      if (featUuid) {
        const adv = s._cache.featAdv?.[featUuid];
        if (adv?.traitChoices?.length) {
          const filled = adv.traitChoices.every(tc => {
            const e = (s.featTraitChoices[featUuid] ?? []).find(x => x.advancementId === tc.advancementId);
            return (e?.chosen.length ?? 0) >= tc.count;
          });
          if (!filled) return false;
        }
      }
      return true;
    }
    if (s.step === 5) {
      const opts = s._cache?.classEquipment ?? [];
      return opts.length === 0 || s.classEquipmentChoice !== null;
    }
    if (s.step === 6) {
      const opts = s._cache?.bgEquipmentOptions ?? [];
      return opts.length <= 1 || s.bgEquipmentChoice !== null;
    }
    if (s.step === 7) return true;
    if (s.step === 8) return !!s.species;
    if (s.step === 9) return true;
    if (s.step === 10) {
      const adv = s._cache.speciesAdvancements;
      if (!adv) return false;
      const traitFilled = adv.traitChoices.every(tc => {
        const c = s.speciesTraitChoices.find(x => x.advancementId === tc.advancementId);
        return (c?.chosen.length ?? 0) >= tc.count;
      });
      const itemFilled = adv.itemChoices.every(ic => {
        const c = s.speciesItemChoices.find(x => x.advancementId === ic.advancementId);
        return (c?.chosen.length ?? 0) >= ic.count;
      });
      const sizeFilled = adv.sizes.length === 0 || !!s.speciesSize;
      const chosenFeatUuids = s.speciesItemChoices.flatMap(c => c.chosen);
      const featsFilled = chosenFeatUuids.every(uuid => {
        const fa = s._cache.featAdv?.[uuid];
        if (!fa?.traitChoices?.length) return true;
        return fa.traitChoices.every(tc => {
          const e = (s.featTraitChoices[uuid] ?? []).find(x => x.advancementId === tc.advancementId);
          return (e?.chosen.length ?? 0) >= tc.count;
        });
      });
      return traitFilled && itemFilled && sizeFilled && featsFilled;
    }
    if (s.step === 11) {
      const required = s.class?.skillChoices?.count ?? 0;
      if (s.chosenClassSkills.length < required) return false;
      const toolChoicesFilled = (s.class?.toolChoices ?? []).every(tc => {
        const cs = s.classToolChoices.find(c => c.advancementId === tc.advancementId);
        return (cs?.chosen.length ?? 0) >= tc.count;
      });
      if (!toolChoicesFilled) return false;
      const exp = s._cache.classExpertise;
      if (exp && s.expertiseChoices.length < exp.needed) return false;
      const wm = s._cache.classWeaponMastery;
      if (wm && s.weaponMasteryChoices.length < wm.needed) return false;
      return true;
    }
    if (s.step === 12) {
      const opts = s.bgAbilityOptions ?? [];
      if (!opts.length) return true;
      if (!s.bgAbilityMode) return false;
      if (s.bgAbilityMode === "equal") return true;
      return !!s.bgAbilityPrimary && !!s.bgAbilitySecondary;
    }
    if (s.step === 13) {
      if (s.abilities.mode === "array") return s.abilities.arrayPool.filter(v => v !== 10).length === 0;
      if (s.abilities.mode === "buy") return s.abilities.points >= 0;
      return true;
    }
    if (s.step === 15) {
      const counts = WizardApp._calcSpellCounts(s);
      const cantOk  = counts.cantrips === 0 || s.chosenCantrips.length >= counts.cantrips;
      const spellOk = counts.spells   === 0 || s.chosenClassSpells.length >= counts.spells;
      const featOk = WizardApp._activeFeatUuids(s).every(uuid => {
        const adv = s._cache.featAdv?.[uuid];
        if (!adv?.spellGrant) return true;
        const chosen = s.featSpellChoices[uuid] ?? { cantrips: [], spells: [], ability: null };
        if ((adv.spellGrant.classOptions?.length > 0) && !chosen.selectedClass) return false;
        if (adv.spellGrant.spells > 0 && !chosen.ability) return false;
        return chosen.cantrips.length >= adv.spellGrant.cantrips && chosen.spells.length >= adv.spellGrant.spells;
      });
      return cantOk && spellOk && featOk;
    }
    if (s.step === 19) return !!s.identity.name;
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
    // El PHB 2024 almacena DOS TraitAdvancement con skills: uno para multiclase (count:1)
    // y otro para clase principal (count:2+). Elegimos el de mayor count.
    let best = null;
    for (const adv of WizardApp._normAdvancements(sys)) {
      if (adv.type !== "Trait") continue;
      const poolMap = new Map();
      let totalCount = 0;
      for (const choice of (adv.configuration?.choices ?? [])) {
        const raw = choice.pool ?? [];
        const arr = typeof raw === "string" ? [raw] : Array.isArray(raw) ? raw : [...raw];
        const skillKeys = arr.filter(g => g.startsWith("skills:"));
        if (!skillKeys.length) continue;
        totalCount += (choice.count ?? 1);
        // Expandir wildcards: ej. Bardo PHB 2024 usa pool ["skills:*"] (cualquier skill)
        const expanded = skillKeys.some(k => k.endsWith(":*"))
          ? Object.keys(SKILL_ES).map(k => `skills:${k}`)
          : skillKeys;
        for (const g of expanded) {
          const key = g.replace("skills:", "");
          if (!poolMap.has(key)) poolMap.set(key, SKILL_ES[key] ?? key);
        }
      }
      if (poolMap.size && totalCount > (best?.count ?? 0)) {
        best = {
          count: totalCount,
          pool: [...poolMap.entries()].map(([key, label]) => ({ key, label })),
        };
      }
    }
    if (best) return best;
    const num  = sys?.skills?.number ?? 0;
    const pool = (sys?.skills?.choices ?? []).map(k => ({ key: k, label: SKILL_ES[k] ?? k }));
    if (num || pool.length) return { count: num, pool };
    return null;
  }

  // Choices de tools desde Trait advancements de la clase (ej: Bard → 3 instrumentos musicales, Monk → 1 herramienta o instrumento)
  static _extractClassToolChoices(sys) {
    const results = [];
    for (const adv of WizardApp._normAdvancements(sys)) {
      if (adv.type !== "Trait") continue;
      if ((adv.level ?? 1) > 1) continue;
      // Saltear el advancement de multiclase (count menor, mismo pool) que dnd5e empaqueta junto al primario
      if (adv.classRestriction === "secondary") continue;
      for (const choice of (adv.configuration?.choices ?? [])) {
        const raw = choice.pool ?? [];
        const arr = typeof raw === "string" ? [raw] : Array.isArray(raw) ? raw : [...raw];
        const toolKeys = arr.filter(g => typeof g === "string" && g.startsWith("tool:"));
        if (!toolKeys.length) continue;
        const options = WizardApp._traitChoiceOptions("tool", toolKeys);
        if (!options.length) continue;
        results.push({
          advancementId: adv._id,
          count: choice.count ?? 1,
          options,
          title: adv.title || "Herramientas",
        });
      }
    }
    return results;
  }

  static _extractExpertiseTrait(sys, level = 1) {
    for (const adv of WizardApp._normAdvancements(sys)) {
      if (adv.type !== "Trait" || adv.configuration?.mode !== "expertise") continue;
      if ((adv.level ?? 1) > level) continue;
      let needed = 0;
      for (const c of (adv.configuration?.choices ?? [])) needed += (c.count ?? 1);
      if (needed > 0) return { needed };
    }
    return null;
  }

  static _extractWeaponMasteryTrait(sys, level = 1) {
    for (const adv of WizardApp._normAdvancements(sys)) {
      if (adv.type !== "Trait" || adv.configuration?.mode !== "mastery") continue;
      if ((adv.level ?? 1) > level) continue;
      let needed = 0;
      for (const c of (adv.configuration?.choices ?? [])) needed += (c.count ?? 1);
      if (needed > 0) return { needed };
    }
    return null;
  }

  static _extractSpellcasting(sys) {
    const prog = sys?.spellcasting?.progression ?? "none";
    if (!prog || prog === "none") return null;
    const scaleValues = {};
    for (const adv of WizardApp._normAdvancements(sys)) {
      if (adv.type === "ScaleValue") {
        const id  = adv.configuration?.identifier;
        const key = id ?? "";           // id=undefined o null → "" también
        const table = {};
        for (const [lvl, entry] of Object.entries(adv.configuration?.scale ?? {})) {
          if (entry?.value !== undefined) table[Number(lvl)] = entry.value;
        }
        if (Object.keys(table).length) scaleValues[key] = table;
      } else if (adv.type === "Spellcasting") {
        // PHB 2024: cantrips embebidos en el advancement Spellcasting en vez de ScaleValue
        const cfg = adv.configuration ?? {};
        if (!scaleValues["cantrips-known"]) {
          // Patrón A: cfg.cantrips = { "1": 3, "4": 4, "10": 5 }
          if (cfg.cantrips && typeof cfg.cantrips === "object" && !Array.isArray(cfg.cantrips)) {
            const table = {};
            for (const [lvl, v] of Object.entries(cfg.cantrips)) {
              if (v != null) table[Number(lvl)] = Number(v);
            }
            if (Object.keys(table).length) scaleValues["cantrips-known"] = table;
          // Patrón B: cfg.cantrips = 3 (flat number)
          } else if (typeof cfg.cantrips === "number" && cfg.cantrips > 0) {
            scaleValues["cantrips-known"] = { 1: cfg.cantrips };
          }
          // Patrón C: cfg.spells = { "1": { value: { cantrips: 3 } }, ... }
          if (!scaleValues["cantrips-known"]) {
            const spTable = cfg.spells ?? {};
            if (typeof spTable === "object" && !Array.isArray(spTable)) {
              const table = {};
              for (const [lvl, entry] of Object.entries(spTable)) {
                const c = entry?.value?.cantrips ?? entry?.cantrips ?? null;
                if (c != null) table[Number(lvl)] = Number(c);
              }
              if (Object.keys(table).length) scaleValues["cantrips-known"] = table;
            }
          }
        }
      }
    }
    // PHB 2024: ScaleValue con identifier vacío ("") → es la tabla de cantrips (Wizard, etc.)
    if (!scaleValues["cantrips-known"] && scaleValues[""]) {
      const emptyTable = scaleValues[""];
      const vals = Object.values(emptyTable);
      if (vals.length && vals.every(v => typeof v === "number" && v >= 0 && v <= 10)) {
        scaleValues["cantrips-known"] = emptyTable;
        delete scaleValues[""];
      }
    }
    // Fallback: leer sys.spellcasting.cantripsKnown directamente (algunas implementaciones)
    if (!scaleValues["cantrips-known"]) {
      const direct = sys?.spellcasting?.cantripsKnown;
      if (typeof direct === "number" && direct > 0) {
        scaleValues["cantrips-known"] = { 1: direct };
      } else if (direct && typeof direct === "object") {
        const table = {};
        for (const [lvl, v] of Object.entries(direct)) {
          if (v != null) table[Number(lvl)] = Number(v);
        }
        if (Object.keys(table).length) scaleValues["cantrips-known"] = table;
      }
    }
    return {
      progression:   prog,
      ability:       sys.spellcasting?.ability ?? "int",
      spellList:     sys.spellcasting?.spellList ?? null,
      scaleValues,
      cantripsKnown: scaleValues["cantrips-known"]?.[1] ?? null,
      spellsKnown:   scaleValues["spells-known"]?.[1]   ?? null,
    };
  }

  static _maxSpellLevel(progression, level) {
    const tables = {
      full:  [0,1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,9,9],
      half:  [0,0,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5],
      third: [0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,3,3,4,4,4,4],
      pact:  [0,1,1,2,2,3,3,4,4,5,5,5,5,5,5,5,5,5,5,5,5],
    };
    return (tables[progression] ?? tables.full)[Math.min(level, 20)] ?? 1;
  }

  static _calcSpellCounts(s) {
    const sc = s.class?.spellcasting;
    if (!sc) return { cantrips: 0, spells: 0 };
    const level = s.level ?? 1;

    // Leer ScaleValue al nivel actual (busca hacia atrás si no hay valor exacto)
    const scaleAt = (id) => {
      const table = sc.scaleValues?.[id];
      if (!table) return null;
      for (let l = level; l >= 1; l--) {
        if (table[l] !== undefined) return table[l];
      }
      return null;
    };

    let cantrips = scaleAt("cantrips-known") ?? scaleAt("cantrips") ?? sc.cantripsKnown ?? 0;
    const spellsKnown = scaleAt("spells-known") ?? sc.spellsKnown ?? null;

    if (spellsKnown !== null) return { cantrips, spells: spellsKnown };

    // Wizard-type: full INT caster sin spells-known → usa grimorio (6 + 2 por nivel)
    if (sc.progression === "full" && sc.ability === "int") {
      return { cantrips, spells: 6 + Math.max(0, level - 1) * 2 };
    }

    // Prepared casters (Clérigo, Druida, Paladín): solo cantrips en creación
    return { cantrips, spells: 0 };
  }

  static _spellcastingInfo(s) {
    const sc = s.class?.spellcasting;
    if (!sc) return null;
    const counts  = WizardApp._calcSpellCounts(s);
    const cls     = s.class?.name ?? "tu clase";
    const level   = s.level ?? 1;
    const spellsKnown = sc.scaleValues?.["spells-known"]?.[level] ?? sc.spellsKnown ?? null;

    if (spellsKnown !== null) {
      return `El ${cls} conoce ${counts.spells} conjuro${counts.spells !== 1 ? "s" : ""} de su lista. Siempre están disponibles para lanzar — no se preparan diariamente.`;
    }
    if (sc.progression === "full" && sc.ability === "int") {
      // Calcular INT mod con bono de trasfondo incluido
      let intTotal = s.abilities?.int ?? 10;
      if (s.bgAbilityMode === "equal" && (s.bgAbilityOptions ?? []).some(o => o.key === "int")) intTotal += 1;
      else if (s.bgAbilityMode === "split") {
        if (s.bgAbilityPrimary === "int") intTotal += 2;
        else if (s.bgAbilitySecondary === "int") intTotal += 1;
      }
      const intMod   = Math.floor((intTotal - 10) / 2);
      const prepared = Math.max(1, intMod + level);
      return `El ${cls} registra sus conjuros en un grimorio. Elegí ${counts.spells} conjuro${counts.spells !== 1 ? "s" : ""} de nivel 1 para el grimorio inicial. Cada día podés preparar ${prepared} de esos conjuros para lanzarlos (INT ${intMod >= 0 ? "+" : ""}${intMod} + nivel ${level}).`;
    }
    return `El ${cls} prepara conjuros de toda su lista cada descanso largo. Solo elegí los cantrips ahora.`;
  }

  static _filterAndMarkSpells(s, type) {
    const cache = s._cache.spells;
    if (!cache) return [];
    const raw    = type === "cantrip" ? cache.cantrips : cache.spells;
    const chosen = type === "cantrip" ? s.chosenCantrips : s.chosenClassSpells;
    const counts = WizardApp._calcSpellCounts(s);
    const limit  = type === "cantrip" ? counts.cantrips : counts.spells;

    // Aplicar filtro de compendio
    const packFilter = s._filterSpellPack;
    let filtered = packFilter ? raw.filter(sp => sp.packId === packFilter) : raw;

    // Sin filtro de compendio: dedup por nombre (el mismo conjuro en múltiples packs)
    if (!packFilter) {
      const seen = new Set();
      filtered = filtered.filter(sp => { const k = sp.name.toLowerCase(); return seen.has(k) ? false : !!seen.add(k); });
    }

    // Filtro por nombre
    const nameSearch = (s._spellSearch ?? "").toLowerCase().trim();
    if (nameSearch) filtered = filtered.filter(sp => sp.name.toLowerCase().includes(nameSearch));

    // Matching por nombre (cross-pack compatible)
    const chosenNames = new Set(chosen.map(sp => sp.name.toLowerCase()));
    const otherNames  = new Set([
      ...s.spells.map(sp => sp.name.toLowerCase()),
      ...(type === "class" ? s.chosenCantrips.map(sp => sp.name.toLowerCase()) : s.chosenClassSpells.map(sp => sp.name.toLowerCase())),
    ]);

    const full = chosen.length >= limit;
    return filtered.map(sp => {
      const nameLower    = sp.name.toLowerCase();
      const isChosen     = chosenNames.has(nameLower);
      const alreadyOwned = otherNames.has(nameLower);
      return { ...sp, chosen: isChosen, alreadyOwned, disabled: alreadyOwned || (full && !isChosen) };
    });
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

  // Extrae las opciones de equipo de la clase (formato plano dnd5e 4.x o advancement legacy)
  static async _extractClassEquipmentOptions(sys) {
    // dnd5e 4.x: sys.startingEquipment es un array plano con referencias por group
    const flat = sys.startingEquipment;
    if (Array.isArray(flat) && flat.length > 0) {
      return WizardApp._parseStartingEquipmentFlat(flat, sys.wealth, sys.description?.value ?? "");
    }
    // Fallback: StartingEquipment advancement (versiones anteriores de dnd5e)
    for (const adv of WizardApp._normAdvancements(sys)) {
      if (adv.type !== "StartingEquipment") continue;
      const pool = adv.configuration?.pool ?? adv.configuration?.pools ?? adv.configuration?.entries ?? [];
      const orNode = pool.find(p => p.type === "OR");
      if (!orNode) continue;
      const options = [];
      for (const child of (orNode.children ?? orNode.entries ?? [])) {
        const items = await WizardApp._parseEquipmentEntry(child);
        const label = items.map(i => `${i.qty > 1 ? i.qty + "× " : ""}${i.name}`).join(", ") || "—";
        options.push({ label, items });
      }
      if (options.length) return options;
    }
    return [];
  }

  // Parsea el array plano de sys.startingEquipment (dnd5e 4.x)
  static async _parseStartingEquipmentFlat(flat, wealth, description = "") {
    // Construir mapa id → entry y mapa parentId → children[]
    const childrenOf = {};
    for (const e of flat) {
      const pid = e.group || "";
      if (!childrenOf[pid]) childrenOf[pid] = [];
      childrenOf[pid].push(e);
    }
    for (const key of Object.keys(childrenOf)) {
      childrenOf[key].sort((a, b) => (a.sort ?? 0) - (b.sort ?? 0));
    }

    const resolveItems = async (entries) => {
      const items = [];
      for (const entry of entries) {
        if (entry.type === "OR") {
          const kids = childrenOf[entry._id] ?? [];
          items.push(...await resolveItems(kids.slice(0, 1)));
        } else if (entry.type === "AND") {
          items.push(...await resolveItems(childrenOf[entry._id] ?? []));
        } else if (entry.type === "linked" && entry.key) {
          try {
            const doc = await fromUuid(entry.key);
            items.push({ name: doc?.name ?? entry.key.split(".").pop(), qty: entry.count ?? 1, uuid: entry.key, isCurrency: false });
          } catch (_) {
            items.push({ name: entry.key.split(".").pop(), qty: entry.count ?? 1, uuid: entry.key, isCurrency: false });
          }
        } else if (entry.type === "currency") {
          const amount = entry.count ?? entry.value ?? entry.quantity ?? 0;
          const denom  = entry.denomination ?? entry.key ?? "gp";
          items.push({ name: `${amount} ${denom.toUpperCase()}`, qty: 1, isCurrency: true, denom, value: amount });
        }
      }
      return items;
    };

    const options = [];
    const roots = childrenOf[""] ?? [];
    const rootOr = roots.find(e => e.type === "OR");

    if (rootOr) {
      // El OR raíz contiene las opciones A/B
      for (const child of (childrenOf[rootOr._id] ?? [])) {
        const entries = child.type === "AND" ? (childrenOf[child._id] ?? []) : [child];
        const items = await resolveItems(entries);
        const label = items.map(i => `${i.qty > 1 ? i.qty + "× " : ""}${i.name}`).join(", ") || "—";
        options.push({ label, items });
      }
    } else {
      // Sin OR raíz: todos los roots forman la opción A, sys.wealth es la opción B
      const items = await resolveItems(roots);
      if (items.length) {
        options.push({ label: items.map(i => `${i.qty > 1 ? i.qty + "× " : ""}${i.name}`).join(", "), items });
      }
    }

    // Extraer oro de la descripción para Opción A
    if (description && options.length > 0) {
      const text = description.replace(/<[^>]+>/g, "").replace(/&[a-z]+;/g, " ");
      let amount = 0, denom = "GP";

      // Formato 1: [[/award 15GP]]
      const awardMatch = text.match(/\[\[\/award\s+(\d+)\s*([A-Za-z]+)\]\]/i);
      if (awardMatch) {
        amount = parseInt(awardMatch[1]);
        denom  = awardMatch[2].toUpperCase();
      } else {
        // Formato 2: texto plano "14 GP" dentro de la sección Opción A
        const optAMatch = text.match(/\(A\)(.*?)(?:;\s*or\b|\(B\)|$)/is);
        if (optAMatch) {
          const gpMatch = optAMatch[1].match(/(\d+)\s*(GP|SP|CP|EP|PP)\b/i);
          if (gpMatch) { amount = parseInt(gpMatch[1]); denom = gpMatch[2].toUpperCase(); }
        }
      }

      if (amount > 0) {
        const goldItem = { name: `${amount} ${denom}`, qty: 1, isCurrency: true, denom: denom.toLowerCase(), value: amount };
        options[0].items.push(goldItem);
        options[0].label += `, ${amount} ${denom}`;
      }
    }

    // Opción con oro (sys.wealth = Opción B)
    const gp = typeof wealth === "number" ? wealth : parseInt(String(wealth ?? "0")) || 0;
    if (gp > 0) {
      options.push({ label: `${gp} PO`, items: [{ name: `${gp} PO`, qty: 1, isCurrency: true, denom: "gp", value: gp }] });
    }

    return options;
  }

  // Extrae el equipo fijo del trasfondo (todos los nodos no-OR)
  static async _extractBgEquipmentOptions(sys) {
    const flat = sys.startingEquipment;
    if (Array.isArray(flat) && flat.length > 0) {
      return WizardApp._parseStartingEquipmentFlat(flat, sys.wealth, sys.description?.value ?? "");
    }
    // Fallback advancement legacy
    for (const adv of WizardApp._normAdvancements(sys)) {
      if (adv.type !== "StartingEquipment") continue;
      const pool = adv.configuration?.pool ?? adv.configuration?.pools ?? [];
      const items = [];
      for (const entry of pool) {
        if (entry.type !== "OR") items.push(...await WizardApp._parseEquipmentEntry(entry));
      }
      if (items.length) return [{ label: items.map(i => `${i.qty > 1 ? i.qty + "× " : ""}${i.name}`).join(", "), items }];
    }
    return [];
  }

  // Parsea los advancements de una especie en datos estructurados para el wizard
  static _parseSpeciesAdvancements(sys, { maxLevel = Infinity } = {}) {
    const advancements = WizardApp._normAdvancements(sys);
    const result = { traitChoices: [], grantedTraits: [], grantedItems: [], itemChoices: [], sizes: [], forcedSize: null, hasSpellcasting: false };
    const syncDoc = uuid => (typeof fromUuidSync === "function" ? fromUuidSync(uuid) : null);
    for (const adv of advancements) {
      if ((adv.level ?? 1) > maxLevel) continue;
      const cfg = adv.configuration ?? {};
      if (adv.type === "Trait") {
        for (const key of [...(cfg.grants ?? [])]) {
          result.grantedTraits.push({ key, label: WizardApp._traitKeyLabel(key) });
        }
        for (const choice of (cfg.choices ?? [])) {
          const pool = [...(choice.pool ?? [])];
          const prefixes = pool.length > 0 ? [...new Set(pool.map(k => k.split(":")[0]))] : [];
          const traitType = prefixes[0] ?? "skills";
          const mixed = prefixes.length > 1;
          const options = WizardApp._traitChoiceOptions(traitType, pool);
          const groups = mixed
            ? prefixes.map(p => ({
                type: p,
                label: WizardApp._traitTypeLabelPlural(p),
                options: WizardApp._traitChoiceOptions(p, pool.filter(k => k.split(":")[0] === p)),
              }))
            : null;
          result.traitChoices.push({
            advancementId: adv._id,
            traitType,
            count: choice.count ?? 1,
            options,
            groups,
            title: adv.title || (mixed
              ? prefixes.map(p => WizardApp._traitTypeLabelPlural(p)).join(" o ")
              : WizardApp._traitTypeLabel(traitType)),
          });
        }
      } else if (adv.type === "ItemChoice") {
        const levelChoices = cfg.choices ?? {};
        const count = (Object.values(levelChoices)[0]?.count ?? 1);
        const poolUuids = (cfg.pool ?? []).map(p => (typeof p === "string" ? p : p?.uuid)).filter(Boolean);
        if (count > 0 && poolUuids.length > 0) {
          const poolItems = poolUuids.map(uuid => {
            const doc = syncDoc(uuid);
            const rawDesc = doc?.system?.description?.value ?? "";
            const description = rawDesc.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim().substring(0, 280);
            return { uuid, name: doc?.name ?? uuid.split(".").pop(), img: doc?.img ?? "icons/svg/book.svg", description };
          });
          result.itemChoices.push({ advancementId: adv._id, count, poolItems, title: adv.title || "Dote" });
        }
      } else if (adv.type === "ItemGrant") {
        for (const item of (cfg.items ?? [])) {
          if (!item.optional) {
            const doc = syncDoc(item.uuid);
            result.grantedItems.push({
              uuid: item.uuid,
              name: doc?.name ?? item.uuid.split(".").pop(),
              img:  doc?.img  ?? "icons/svg/book.svg",
            });
          }
        }
      } else if (adv.type === "Size") {
        const sizes = [...(cfg.sizes ?? ["med"])];
        if (sizes.length > 1) {
          result.sizes = sizes.map(s => ({ key: s, label: SIZE_ES[s] ?? s }));
        } else {
          result.forcedSize = sizes[0] ?? "med";
        }
      } else if (adv.type === "Spellcasting") {
        result.hasSpellcasting = true;
        const cfg = adv.configuration ?? {};
        // Extraer datos del grant para feats (ej: Magic Initiate otorga 2 cantrips + 1 conjuro niv.1)
        const cantripCount = typeof cfg.cantrips === "number" ? cfg.cantrips :
                             (typeof cfg.cantripsKnown === "number" ? cfg.cantripsKnown : 2);
        const spellCount   = typeof cfg.spell === "number" ? cfg.spell :
                             (typeof cfg.spells === "number" ? cfg.spells : 1);
        const maxLevel     = typeof cfg.level === "number" ? cfg.level :
                             (typeof cfg.maxLevel === "number" ? cfg.maxLevel : 1);
        result.spellGrant  = { cantrips: cantripCount, spells: spellCount, maxLevel };
      }
    }
    return result;
  }

  static _buildFeatTraitContext(s, uuid) {
    if (!uuid) return null;
    const adv = s._cache.featAdv?.[uuid];
    if (!adv?.traitChoices?.length) return null;
    const ownedSkills = new Set([
      ...(s.proficiencies?.skillKeys ?? []).map(k => `skills:${k}`),
      ...(s.chosenClassSkills ?? []).map(k => `skills:${k}`),
    ]);
    const ownedTools = new Set((s.proficiencies?.tools ?? []).map(k => `tool:${k}`));
    const isOwned = key => ownedSkills.has(key) || ownedTools.has(key);
    return adv.traitChoices.map(tc => {
      const perFeat = s.featTraitChoices[uuid] ?? [];
      const entry   = perFeat.find(x => x.advancementId === tc.advancementId) ?? { chosen: [] };
      const chosen  = entry.chosen;
      const full    = chosen.length >= tc.count;
      const applyFlags = opt => {
        const alreadyOwned = isOwned(opt.key);
        return {
          ...opt,
          alreadyOwned,
          chosen:   chosen.includes(opt.key),
          disabled: alreadyOwned || (full && !chosen.includes(opt.key)),
        };
      };
      return {
        ...tc,
        label: tc.title,
        featUuid: uuid,
        chosen,
        options: tc.options.map(applyFlags),
        groups: tc.groups ? tc.groups.map(g => ({ ...g, options: g.options.map(applyFlags) })) : null,
      };
    });
  }

  static _traitChoiceOptions(type, pool) {
    const isWildcard = pool.length === 0 || pool.every(k => k.split(":").pop() === "*");
    if (isWildcard) {
      // Pool con prefijos heterogéneos (ej: Skilled = ["skills:*", "tool:*"]) → unir todos los tipos
      const prefixes = pool.length > 0
        ? [...new Set(pool.map(k => k.split(":")[0]))]
        : [type];
      if (prefixes.length > 1) {
        return prefixes.flatMap(p => WizardApp._traitChoiceOptions(p, pool.filter(k => k.split(":")[0] === p)));
      }
      const t = prefixes[0] ?? type;
      if (t === "skills")    return Object.entries(SKILL_ES).map(([k, v]) => ({ key: `skills:${k}`, label: v }));
      if (t === "languages") return Object.entries(LANGUAGES_ES).map(([k, v]) => ({ key: `languages:${k}`, label: v }));
      if (t === "tool" || t === "tools") {
        // Detectar subcategoría: "tool:music:*" → subcategory = "music"
        const subcategory = pool.find(k => k.split(":").length === 3)?.split(":")[1] ?? null;
        const all = Object.entries(TOOL_KEY_ES).map(([k, v]) => ({ key: `tool:${k}`, label: v }));
        return subcategory
          ? all.filter(({ key }) => TOOL_CATEGORY_MAP[key.split(":")[1]] === subcategory)
          : all;
      }
      return [];
    }
    return pool.map(key => ({ key, label: WizardApp._traitKeyLabel(key) }));
  }

  // Etiqueta en plural para encabezados de grupo (Skilled-like trait choices)
  static _traitTypeLabelPlural(type) {
    const map = { skills: "Habilidades", languages: "Idiomas", armor: "Armaduras", weapons: "Armas", weapon: "Armas", tool: "Herramientas", tools: "Herramientas" };
    return map[type] ?? type;
  }

  static _traitKeyLabel(key) {
    const parts  = key.split(":");
    const type   = parts[0];
    // Soporta "tool:music:bagpipes" (3 partes) → usar la última parte como subkey
    const subkey = parts.length >= 3 ? parts[parts.length - 1] : parts[1];
    if (type === "skills")                       return SKILL_ES[subkey]     ?? subkey;
    if (type === "languages")                    return LANGUAGES_ES[subkey] ?? subkey;
    if (type === "armor")                        return ARMOR_ES[subkey]     ?? subkey;
    if (type === "weapons" || type === "weapon") return WEAPON_ES[subkey]    ?? subkey;
    if (type === "tool"    || type === "tools")  return TOOL_KEY_ES[subkey]  ?? subkey;
    return subkey ?? key;
  }

  static _traitTypeLabel(type) {
    const map = { skills: "Habilidad", languages: "Idioma", armor: "Armadura", weapons: "Arma", weapon: "Arma", tool: "Herramienta", tools: "Herramienta" };
    return map[type] ?? type;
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

  // Detecta grants de conjuros desde la descripción de un feat (para feats sin advancements mecánicos)
  static _inferSpellGrantFromDescription(html) {
    if (!html) return null;
    const text = html.replace(/<[^>]*>/g, " ").toLowerCase();
    if (!text.includes("cantrip")) return null;

    // Cantrips: "two cantrips", "2 cantrips"
    const cantripMatch = text.match(/\b(two|three|four|2|3|4)\b[^.]{0,50}cantrip/);
    if (!cantripMatch) return null;
    const numWord = { two: 2, "2": 2, three: 3, "3": 3, four: 4, "4": 4 };
    const cantrips = numWord[cantripMatch[1]] ?? 2;

    // Nivel máximo de conjuro: "level 1 spell", "1st-level spell"
    const levelMatch = text.match(/level[\s\-]+(\d+)\s+spell|(\d+)(?:st|nd|rd|th)[\s\-]+level\s+spell/);
    const maxLevel   = levelMatch ? (parseInt(levelMatch[1] ?? levelMatch[2]) || 1) : 1;

    // Opciones de clase desde @UUID[...]{Nombre}
    const classOptions = [];
    for (const [, pageUuid, label] of html.matchAll(/@UUID\[([^\]]+)\]\{([^}]+)\}/g)) {
      // Solo incluir referencias a JournalEntry pages (spell lists de clase)
      if (pageUuid.includes("JournalEntry") || pageUuid.includes("content")) {
        classOptions.push({ name: label, listPageUuid: pageUuid });
      }
    }

    return { cantrips, spells: 1, maxLevel, classOptions };
  }

  static async _loadFeatSpells(maxLevel = 1) {
    const cantrips = [];
    const spells   = [];
    for (const pack of game.packs) {
      if (pack.metadata.type !== "Item") continue;
      try {
        const index = await pack.getIndex({ fields: ["name", "img", "type", "system.level"] });
        for (const entry of index) {
          if (entry.type !== "spell") continue;
          const lvl = entry.system?.level ?? -1;
          if (lvl !== 0 && (lvl < 1 || lvl > maxLevel)) continue;
          const item = { _id: entry._id, packId: pack.collection, name: entry.name, img: entry.img, level: lvl, uuid: `Compendium.${pack.collection}.Item.${entry._id}` };
          if (lvl === 0) cantrips.push(item);
          else spells.push(item);
        }
      } catch (_) {}
    }
    cantrips.sort((a, b) => a.name.localeCompare(b.name));
    spells.sort((a, b) => a.level - b.level || a.name.localeCompare(b.name));
    return { cantrips, spells };
  }

  static _buildFeatSpellContext(s) {
    const featUuids = WizardApp._activeFeatUuids(s);
    const result = [];
    const ownedNames = new Set([
      ...s.chosenCantrips.map(sp => sp.name.toLowerCase()),
      ...s.chosenClassSpells.map(sp => sp.name.toLowerCase()),
      ...s.spells.map(sp => sp.name.toLowerCase()),
    ]);
    const packFilter = s._filterSpellPack;

    for (const uuid of featUuids) {
      const adv   = s._cache.featAdv?.[uuid];
      if (!adv?.spellGrant) continue;
      const cache = s._cache.featSpells?.[uuid];
      if (!cache) continue;

      const grant        = adv.spellGrant;
      const chosen       = s.featSpellChoices[uuid] ?? { cantrips: [], spells: [] };
      const featName     = adv._name ?? "Conjuros de Dote";
      const classOptions = (grant.classOptions ?? []).map(opt => ({
        ...opt,
        selected: chosen.selectedClass?.name === opt.name,
      }));
      const selectedClass   = chosen.selectedClass ?? null;
      const needsClassPick  = classOptions.length > 0;
      const showSpells      = !needsClassPick || !!selectedClass;

      // Filtrar por lista de conjuros de la clase seleccionada (comparación por nombre — agnóstica al pack)
      const listNames = selectedClass?.listPageUuid ? (s._cache.spellLists?.[selectedClass.listPageUuid] ?? null) : null;
      const inList  = (sp) => {
        if (!listNames || listNames.size === 0) return true;
        return listNames.has(sp.name.toLowerCase());
      };

      const nameSearch = (s._spellSearch ?? "").toLowerCase().trim();
      const dedupByName = (arr) => {
        const seen = new Set();
        return arr.filter(sp => { const k = sp.name.toLowerCase(); return seen.has(k) ? false : !!seen.add(k); });
      };
      const cantripsFull = chosen.cantrips.length >= grant.cantrips;
      let filtCantrips = packFilter ? cache.cantrips.filter(sp => sp.packId === packFilter) : cache.cantrips;
      filtCantrips = dedupByName(filtCantrips.filter(inList));
      if (nameSearch) filtCantrips = filtCantrips.filter(sp => sp.name.toLowerCase().includes(nameSearch));
      const chosenCantripNames = new Set(chosen.cantrips.map(sp => sp.name.toLowerCase()));
      const availableCantrips = filtCantrips.map(sp => {
        const nameLow = sp.name.toLowerCase();
        const isChosen = chosenCantripNames.has(nameLow);
        const alreadyOwned = ownedNames.has(nameLow);
        return { ...sp, chosen: isChosen, alreadyOwned, disabled: alreadyOwned || (cantripsFull && !isChosen) };
      });

      const spellsFull = chosen.spells.length >= grant.spells;
      let filtSpells = packFilter ? cache.spells.filter(sp => sp.packId === packFilter) : cache.spells;
      filtSpells = dedupByName(filtSpells.filter(inList));
      if (nameSearch) filtSpells = filtSpells.filter(sp => sp.name.toLowerCase().includes(nameSearch));
      const chosenSpellNames = new Set(chosen.spells.map(sp => sp.name.toLowerCase()));
      const availableSpells = filtSpells.map(sp => {
        const nameLow = sp.name.toLowerCase();
        const isChosen = chosenSpellNames.has(nameLow);
        const alreadyOwned = ownedNames.has(nameLow);
        return { ...sp, chosen: isChosen, alreadyOwned, disabled: alreadyOwned || (spellsFull && !isChosen) };
      });

      const ABILITY_OPTIONS = [
        { key: "int", label: "Inteligencia" },
        { key: "wis", label: "Sabiduría" },
        { key: "cha", label: "Carisma" },
      ];
      result.push({
        uuid,
        name:               featName,
        cantripsNeeded:     grant.cantrips,
        spellsNeeded:       grant.spells,
        maxLevel:           grant.maxLevel,
        classOptions,
        selectedClass,
        selectedClassName:  selectedClass?.name ?? "",
        showSpells,
        availableCantrips,
        availableSpells,
        chosenCantripsCount: chosen.cantrips.length,
        chosenSpellsCount:   chosen.spells.length,
        needsAbility:        grant.spells > 0,
        selectedAbility:     chosen.ability ?? "",
        abilityOptions:      ABILITY_OPTIONS.map(a => ({ ...a, selected: a.key === chosen.ability })),
      });
    }
    return result;
  }

  // UUID activo del feat de trasfondo: si hay choices → bgChosenFeatUUID, si es único → backgroundFeat.uuid
  static _bgFeatUuid(s) {
    return s.bgChosenFeatUUID ?? (s.backgroundFeat?.options?.length ? null : (s.backgroundFeat?.uuid ?? null));
  }

  // Todos los UUIDs de feats activos (trasfondo + especie)
  static _activeFeatUuids(s) {
    return [WizardApp._bgFeatUuid(s), ...s.speciesItemChoices.flatMap(c => c.chosen)].filter(Boolean);
  }

  static _hasSpellcasting(s) {
    if (s.class?.spellcasting) return true;
    return WizardApp._activeFeatUuids(s).some(uuid => s._cache.featAdv?.[uuid]?.hasSpellcasting === true);
  }

  static _computeSkippedSteps(s) {
    const skipped = new Set();
    if (!WizardApp._hasSpellcasting(s)) skipped.add(15);
    return skipped;
  }

  // ── Manejadores de acciones ───────────────────────────────────────────────

  static async #nextStep(_e, _t) {
    const skipped = WizardApp._computeSkippedSteps(this.#state);
    let next = this.#state.step + 1;
    while (next <= this.#state.totalSteps && skipped.has(next)) next++;
    if (next <= this.#state.totalSteps) { this.#state.step = next; await this.render(); }
  }
  static async #prevStep(_e, _t) {
    const skipped = WizardApp._computeSkippedSteps(this.#state);
    let prev = this.#state.step - 1;
    while (prev >= 1 && skipped.has(prev)) prev--;
    if (prev >= 1) { this.#state.step = prev; await this.render(); }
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
      identifier:     sys.identifier ?? doc.name.toLowerCase().replace(/\s+/g, "-"),
      hitDie:         WizardApp._parseHitDie(sys.hitDie ?? sys.hd?.denomination ?? 8),
      primaryAbility: WizardApp._extractPrimaryAbility(sys),
      armorTraining:  WizardApp._extractArmorTraining(sys),
      armorKeys:      WizardApp._extractArmorKeys(sys),
      weapons:        WizardApp._extractWeapons(sys),
      weaponKeys:     WizardApp._extractWeaponKeys(sys),
      saves:          WizardApp._extractSaves(sys),
      saveKeys:       WizardApp._extractSaveKeys(sys),
      skillChoices:   WizardApp._extractSkillChoices(sys),
      toolKeys:       WizardApp._extractTools(sys),
      toolChoices:    WizardApp._extractClassToolChoices(sys),
      spellcasting:   WizardApp._extractSpellcasting(sys),
    };
    this.#state.armorTraining         = this.#state.class.armorTraining;
    this.#state.saves                 = this.#state.class.saves;
    this.#state.chosenClassSkills     = [];
    this.#state.classToolChoices      = this.#state.class.toolChoices.map(tc => ({ advancementId: tc.advancementId, chosen: [] }));
    this.#state.chosenCantrips        = [];
    this.#state.chosenClassSpells     = [];
    this.#state.classEquipmentChoice  = null;
    this.#state._cache.classEquipment = null;
    this.#state._cache.spells         = null;
    this.#state.expertiseChoices                = [];
    this.#state.weaponMasteryChoices            = [];
    this.#state._cache.classExpertise     = null;
    this.#state._cache.classWeaponMastery = null;

    // Parsear ItemChoice advancements de la clase (ej: Orden Divina del Clérigo)
    const classItemChoiceAdvs = [];
    for (const adv of WizardApp._normAdvancements(sys)) {
      if (adv.type !== "ItemChoice") continue;
      const cfg = adv.configuration ?? {};
      const levelChoices = cfg.choices ?? {};
      const choiceKeys = Object.keys(levelChoices).map(Number).filter(n => !isNaN(n) && n > 0);
      const minChoiceKey = choiceKeys.length > 0 ? Math.min(...choiceKeys) : null;
      const advLevel = minChoiceKey ?? adv.level ?? 1;
      const count = (minChoiceKey != null ? levelChoices[minChoiceKey]?.count : null) ?? Object.values(levelChoices)[0]?.count ?? 1;
      const poolUuids = (cfg.pool ?? []).map(p => (typeof p === "string" ? p : p?.uuid)).filter(Boolean);
      if (count < 1 || poolUuids.length === 0) continue;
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
          return { uuid, name: poolDoc?.name ?? uuid.split(".").pop(), img: poolDoc?.img ?? "icons/svg/book.svg", description };
        } catch (_) {
          return { uuid, name: uuid.split(".").pop(), img: "icons/svg/book.svg", description: "" };
        }
      }));
      classItemChoiceAdvs.push({ advancementId: adv._id, count, level: advLevel, poolItems, title: adv.title || "Característica de Clase" });
    }
    this.#state._cache.classAdvancements = classItemChoiceAdvs;
    this.#state.classItemChoices = classItemChoiceAdvs.map(ic => ({ advancementId: ic.advancementId, chosen: [] }));

    await this.render();
  }

  static async #pickBackground(_e, target) {
    const { packid: packId, docid: docId } = target.dataset;
    const pack = game.packs.get(packId);
    if (!pack) return;
    const doc = await pack.getDocument(docId);
    if (!doc) return;
    const sys = doc.system ?? {};
    this.#state.background       = { _id: docId, packId, name: doc.name, img: doc.img || "icons/svg/mystery-man.svg", description: doc.system?.description?.value ?? "" };
    this.#state.backgroundFeat   = await WizardApp._extractFeat(sys);
    this.#state.bgChosenFeatUUID  = null;
    this.#state.featSpellChoices  = {};
    this.#state._cache.featAdv    = {};
    this.#state._cache.featSpells = {};
    this.#state._toolChoiceCategory = WizardApp._extractToolChoiceCategory(sys);
    this.#state._toolSearch         = "";
    this.#state._selectedTools      = [];
    this.#state._cache.tools              = null;
    this.#state._cache.bgEquipmentOptions = null;
    this.#state.bgEquipmentChoice         = null;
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
    this.#state.bgChosenFeatUUID  = target.dataset.uuid;
    this.#state.featSpellChoices  = {};
    this.render();
  }

  static #toggleClassSkill(_e, target) {
    const key   = target.dataset.skillkey;
    const s     = this.#state;
    const count = s.class?.skillChoices?.count ?? 0;
    if ((s.proficiencies.skillKeys ?? []).includes(key)) return;
    if (s.chosenClassSkills.includes(key)) {
      s.chosenClassSkills = s.chosenClassSkills.filter(k => k !== key);
    } else if (s.chosenClassSkills.length < count) {
      s.chosenClassSkills = [...s.chosenClassSkills, key];
    }
    this.render();
  }

  static #toggleClassToolChoice(_e, target) {
    const advId = target.dataset.advancementId;
    const key   = target.dataset.key;
    if (!advId || !key) return;
    const s  = this.#state;
    const tc = s.class?.toolChoices?.find(t => t.advancementId === advId);
    if (!tc) return;
    let cs = s.classToolChoices.find(c => c.advancementId === advId);
    if (!cs) { cs = { advancementId: advId, chosen: [] }; s.classToolChoices.push(cs); }
    if (cs.chosen.includes(key)) {
      cs.chosen = cs.chosen.filter(k => k !== key);
    } else if (cs.chosen.length < tc.count) {
      cs.chosen = [...cs.chosen, key];
    }
    this.render();
  }

  static #toggleExpertise(_e, target) {
    const key = target.dataset.skillkey;
    const s   = this.#state;
    const exp = s._cache.classExpertise;
    if (!key || !exp) return;
    if (s.expertiseChoices.includes(key)) {
      s.expertiseChoices = s.expertiseChoices.filter(k => k !== key);
    } else if (s.expertiseChoices.length < exp.needed) {
      s.expertiseChoices = [...s.expertiseChoices, key];
    }
    this.render();
  }

  static #toggleWeaponMastery(_e, target) {
    const key = target.dataset.weaponkey;
    const s   = this.#state;
    const wm  = s._cache.classWeaponMastery;
    if (!key || !wm) return;
    if (s.weaponMasteryChoices.includes(key)) {
      s.weaponMasteryChoices = s.weaponMasteryChoices.filter(k => k !== key);
    } else if (s.weaponMasteryChoices.length < wm.needed) {
      s.weaponMasteryChoices = [...s.weaponMasteryChoices, key];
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

  static #pickBgEquipmentOption(_e, target) {
    this.#state.bgEquipmentChoice = parseInt(target.dataset.index);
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
    this.#state.species = { _id: docId, packId, name: doc.name, img: doc.img || "icons/svg/mystery-man.svg", description: doc.system?.description?.value ?? "", ...info };
    this.#state.speciesTraitChoices = [];
    this.#state.speciesItemChoices = [];
    this.#state.speciesSize = null;
    this.#state._speciesChoicesFor = null;
    this.#state._cache.speciesAdvancements = null;
    await this.render();
  }

  static #toggleSpeciesTrait(_e, target) {
    const advId = target.dataset.advancementId;
    const key   = target.dataset.key;
    if (!advId || !key) return;
    const s   = this.#state;
    const adv = s._cache.speciesAdvancements;
    const tc  = adv?.traitChoices.find(t => t.advancementId === advId);
    if (!tc) return;
    if (tc.traitType === "skills") {
      const skillKey = key.split(":")[1];
      if ((s.proficiencies.skillKeys ?? []).includes(skillKey)) return;
      if ((s.chosenClassSkills ?? []).includes(skillKey)) return;
    }
    let cs = this.#state.speciesTraitChoices.find(c => c.advancementId === advId);
    if (!cs) { cs = { advancementId: advId, chosen: [] }; this.#state.speciesTraitChoices.push(cs); }
    if (cs.chosen.includes(key)) {
      cs.chosen = cs.chosen.filter(k => k !== key);
    } else if (cs.chosen.length < tc.count) {
      cs.chosen = [...cs.chosen, key];
    }
    this.render();
  }

  static #pickSpeciesSize(_e, target) {
    this.#state.speciesSize = target.dataset.sizekey;
    this.render();
  }

  static #toggleSpeciesItemChoice(_e, target) {
    const advId = target.dataset.advancementId;
    const uuid  = target.dataset.uuid;
    if (!advId || !uuid) return;
    const adv   = this.#state._cache.speciesAdvancements;
    const ic    = adv?.itemChoices.find(t => t.advancementId === advId);
    if (!ic) return;
    const bgFeatUuid = this.#state.bgChosenFeatUUID ?? this.#state.backgroundFeat?.uuid ?? null;
    if (bgFeatUuid && uuid === bgFeatUuid) return;
    let cs = this.#state.speciesItemChoices.find(c => c.advancementId === advId);
    if (!cs) { cs = { advancementId: advId, chosen: [] }; this.#state.speciesItemChoices.push(cs); }
    if (cs.chosen.includes(uuid)) {
      cs.chosen = cs.chosen.filter(k => k !== uuid);
    } else if (cs.chosen.length < ic.count) {
      cs.chosen = [...cs.chosen, uuid];
    }
    this.render();
  }

  static #toggleClassItemChoice(_e, target) {
    const advId = target.dataset.advancementId;
    const uuid  = target.dataset.uuid;
    if (!advId || !uuid) return;
    const s  = this.#state;
    const ic = (s._cache.classAdvancements ?? []).find(t => t.advancementId === advId);
    if (!ic) return;
    let cs = s.classItemChoices.find(c => c.advancementId === advId);
    if (!cs) { cs = { advancementId: advId, chosen: [] }; s.classItemChoices.push(cs); }
    if (cs.chosen.includes(uuid)) {
      cs.chosen = cs.chosen.filter(k => k !== uuid);
    } else if (cs.chosen.length < ic.count) {
      cs.chosen = [...cs.chosen, uuid];
    }
    this.render();
  }

  static async #toggleFeatTrait(_e, target) {
    const s     = this.#state;
    const uuid  = target.dataset.featUuid;
    const advId = target.dataset.advancementId;
    const key   = target.dataset.key;
    if (!uuid || !advId || !key) return;
    const adv = s._cache.featAdv?.[uuid];
    const tc  = adv?.traitChoices?.find(t => t.advancementId === advId);
    if (!tc) return;
    if (!s.featTraitChoices[uuid]) s.featTraitChoices[uuid] = [];
    let entry = s.featTraitChoices[uuid].find(x => x.advancementId === advId);
    if (!entry) { entry = { advancementId: advId, chosen: [] }; s.featTraitChoices[uuid].push(entry); }
    if (entry.chosen.includes(key)) {
      entry.chosen = entry.chosen.filter(k => k !== key);
    } else if (entry.chosen.length < tc.count) {
      entry.chosen.push(key);
    }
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
    const { docid, packid, name, img, spelltype } = target.dataset;
    const s = this.#state;
    const counts = WizardApp._calcSpellCounts(s);
    const entry = { _id: docid, packId: packid, name, img };

    const nameLower = name.toLowerCase();
    if (spelltype === "cantrip") {
      const alreadyByName = s.chosenCantrips.some(sp => sp.name.toLowerCase() === nameLower);
      if (alreadyByName) {
        s.chosenCantrips = s.chosenCantrips.filter(sp => sp.name.toLowerCase() !== nameLower);
      } else if (s.chosenCantrips.length < counts.cantrips) {
        s.chosenCantrips.push(entry);
      }
    } else {
      const alreadyByName = s.chosenClassSpells.some(sp => sp.name.toLowerCase() === nameLower);
      if (alreadyByName) {
        s.chosenClassSpells = s.chosenClassSpells.filter(sp => sp.name.toLowerCase() !== nameLower);
      } else if (s.chosenClassSpells.length < counts.spells) {
        s.chosenClassSpells.push(entry);
      }
    }
    this.render();
  }

  static #selectFeatSpellClass(_e, target) {
    const { featuuid, classname, listpageuuid } = target.dataset;
    const s = this.#state;
    if (!featuuid) return;
    if (!s.featSpellChoices[featuuid]) s.featSpellChoices[featuuid] = { selectedClass: null, ability: null, cantrips: [], spells: [] };
    s.featSpellChoices[featuuid].selectedClass = { name: classname, listPageUuid: listpageuuid };
    s.featSpellChoices[featuuid].cantrips = [];
    s.featSpellChoices[featuuid].spells   = [];
    this.render();
  }

  static #selectFeatSpellAbility(_e, target) {
    const { featuuid, ability } = target.dataset;
    const s = this.#state;
    if (!featuuid || !ability) return;
    if (!s.featSpellChoices[featuuid]) s.featSpellChoices[featuuid] = { selectedClass: null, ability: null, cantrips: [], spells: [] };
    s.featSpellChoices[featuuid].ability = ability;
    this.render();
  }

  static #toggleFeatSpell(_e, target) {
    const { docid, packid, name, img, spelltype, featuuid } = target.dataset;
    const s = this.#state;
    if (!featuuid) return;
    if (!s.featSpellChoices[featuuid]) s.featSpellChoices[featuuid] = { selectedClass: null, ability: null, cantrips: [], spells: [] };
    const chosen = s.featSpellChoices[featuuid];
    const grant  = s._cache.featAdv?.[featuuid]?.spellGrant ?? { cantrips: 2, spells: 1 };
    const entry   = { _id: docid, packId: packid, name, img };
    const nameLow = name.toLowerCase();
    if (spelltype === "cantrip") {
      if (chosen.cantrips.some(sp => sp.name.toLowerCase() === nameLow)) {
        chosen.cantrips = chosen.cantrips.filter(sp => sp.name.toLowerCase() !== nameLow);
      } else if (chosen.cantrips.length < grant.cantrips) {
        chosen.cantrips.push(entry);
      }
    } else {
      if (chosen.spells.some(sp => sp.name.toLowerCase() === nameLow)) {
        chosen.spells = chosen.spells.filter(sp => sp.name.toLowerCase() !== nameLow);
      } else if (chosen.spells.length < grant.spells) {
        chosen.spells.push(entry);
      }
    }
    this.render();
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
      let resolvedClassDoc = null;
      const classPack = game.packs.get(s.class.packId);
      if (classPack) {
        const classDoc = await classPack.getDocument(s.class._id);
        resolvedClassDoc = classDoc ?? null;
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

      // Rasgos de clase: ItemGrantAdvancement para todos los niveles hasta s.level
      if (resolvedClassDoc) {
        const classGrantedItems = [];
        const classAdvs = WizardApp._normAdvancements(resolvedClassDoc.system ?? {});
        for (const adv of classAdvs) {
          if (adv.type !== "ItemGrant") continue;
          if ((adv.level ?? 1) > s.level) continue;
          for (const item of (adv.configuration?.items ?? [])) {
            if (item.optional) continue;
            try { const d = await fromUuid(item.uuid); if (d) classGrantedItems.push(d.toObject()); } catch (_) {}
          }
        }
        // Class ItemChoice items (ej: Orden Divina del Clérigo — Protector o Thaumaturge)
        for (const choice of (s.classItemChoices ?? [])) {
          for (const uuid of (choice.chosen ?? [])) {
            try { const d = await fromUuid(uuid); if (d) classGrantedItems.push(d.toObject()); } catch (_) {}
          }
        }
        if (classGrantedItems.length) await actor.createEmbeddedDocuments("Item", classGrantedItems);
      }

      // 2. Dotes y Conjuros
      const secondaryItems = [];
      const featUUID = s.backgroundFeat?.options ? s.bgChosenFeatUUID : (s.backgroundFeat?.uuid ?? null);
      if (featUUID) {
        const d = await fromUuid(featUUID);
        if (d) secondaryItems.push(d.toObject());
      }
      for (const sp of [...s.chosenCantrips, ...s.chosenClassSpells, ...s.spells]) {
        const d = await fromUuid(`Compendium.${sp.packId}.Item.${sp._id}`);
        if (d) secondaryItems.push(d.toObject());
      }
      // Conjuros de feats (ej: Magic Initiate) — siempre preparados, aptitud mágica elegida por usuario
      for (const [featUuid, chosen] of Object.entries(s.featSpellChoices ?? {})) {
        const spellAbility = chosen.ability ?? null;
        const featName     = s._cache.featAdv?.[featUuid]?._name ?? "Dote";
        for (const sp of [...(chosen.cantrips ?? []), ...(chosen.spells ?? [])]) {
          const d = await fromUuid(`Compendium.${sp.packId}.Item.${sp._id}`);
          if (!d) continue;
          const obj = d.toObject();
          // dnd5e 5.1+: system.method + system.prepared (preparation.* está deprecado)
          if (obj.system) {
            obj.system.method   = "always";
            obj.system.prepared = true;
            if (obj.system.preparation) {
              obj.system.preparation.mode     = "always";
              obj.system.preparation.prepared = true;
            }
          }
          if (spellAbility && obj.system) obj.system.ability = spellAbility;
          // Conjuros de nivel 1+: una vez por descanso largo gratis, luego con espacios normales
          if (obj.system && (obj.system.level ?? 0) >= 1) {
            obj.system.uses = {
              ...(obj.system.uses ?? {}),
              max:      "1",
              value:    1,
              per:      "lr",
              recovery: [],
            };
          }
          // Flag para identificar origen del conjuro
          foundry.utils.setProperty(obj, "flags.character-wizard", {
            source:   "feat-spell",
            featUuid,
            featName,
          });
          secondaryItems.push(obj);
        }
      }
      if (secondaryItems.length) await actor.createEmbeddedDocuments("Item", secondaryItems);

      // 3. Equipo — acumular moneda correctamente sumando fuentes
      const equipItems = [];
      const currUpd = {};
      const addCurrency = (denom, amount) => {
        const key = `system.currency.${denom}`;
        currUpd[key] = (currUpd[key] ?? actor.system.currency?.[denom] ?? 0) + amount;
      };
      const addEquipItem = async (item) => {
        if (item.isCurrency) { addCurrency(item.denom, item.value); return; }
        if (!item.uuid) return;
        const d = await fromUuid(item.uuid);
        if (d) { const obj = d.toObject(); obj.system.quantity = item.qty; equipItems.push(obj); }
      };

      const chosenEquip = (s._cache.classEquipment ?? [])[s.classEquipmentChoice ?? -1];
      if (chosenEquip) for (const item of chosenEquip.items) await addEquipItem(item);

      const bgEquipOpts = s._cache.bgEquipmentOptions ?? [];
      const bgEquip = bgEquipOpts.length > 0 ? (bgEquipOpts[s.bgEquipmentChoice ?? 0]?.items ?? []) : [];
      for (const item of bgEquip) await addEquipItem(item);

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
      if (s.history.upbringing)     bio += `<h3>Crianza</h3><p>${s.history.upbringing}</p>`;
      if (s.history.motivation)     bio += `<h3>Motivación</h3><p>${s.history.motivation}</p>`;
      if (s.history.friends)        bio += `<h3>Aliados y Enemigos</h3><p>${s.history.friends}</p>`;
      if (s.history.organizations)  bio += `<h3>Organizaciones</h3><p>${s.history.organizations}</p>`;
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

      // Herramientas elegidas
      const toolItems = [];
      for (const tool of (s._selectedTools ?? [])) {
        const d = await fromUuid(`Compendium.${tool.packId}.Item.${tool._id}`);
        if (d) toolItems.push(d.toObject());
      }
      if (toolItems.length) await actor.createEmbeddedDocuments("Item", toolItems);

      // Rasgos elegidos de especie (TraitAdvancement choices)
      for (const choice of (s.speciesTraitChoices ?? [])) {
        for (const key of (choice.chosen ?? [])) {
          const parts = key.split(":");
          const type = parts[0];
          // Para languages:exotic:X el subkey real es X (ignorar el namespace exotic)
          const subkey = (type === "languages" && parts[1] === "exotic") ? parts[2] : parts.slice(1).join(":");
          if (!subkey) continue;
          if (type === "skills") {
            updates[`system.skills.${subkey}.value`] = 1;
          } else if (type === "languages") {
            const cur = updates["system.traits.languages.value"] ?? [...s.languages];
            updates["system.traits.languages.value"] = [...new Set([...cur, subkey])];
          } else if (type === "armor") {
            const cur = updates["system.traits.armorProf.value"] ?? [...(actor.system.traits?.armorProf?.value ?? [])];
            updates["system.traits.armorProf.value"] = [...new Set([...cur, subkey])];
          } else if (type === "weapons" || type === "weapon") {
            const cur = updates["system.traits.weaponProf.value"] ?? [...(actor.system.traits?.weaponProf?.value ?? [])];
            updates["system.traits.weaponProf.value"] = [...new Set([...cur, subkey])];
          }
        }
      }
      // Tamaño elegido de especie (SizeAdvancement con opciones)
      if (s.speciesSize) updates["system.traits.size"] = s.speciesSize;

      // Items elegidos por ItemChoiceAdvancement de la especie (ej. Versatile → Dote de Origen)
      for (const choice of (s.speciesItemChoices ?? [])) {
        for (const uuid of (choice.chosen ?? [])) {
          try { const d = await fromUuid(uuid); if (d) await actor.createEmbeddedDocuments("Item", [d.toObject()]); } catch (_) {}
        }
      }

      // Items otorgados por ItemGrantAdvancement de la especie
      const speciesGrantedItems = s._cache.speciesAdvancements?.grantedItems ?? [];
      if (speciesGrantedItems.length) {
        const grantedDocs = [];
        for (const gi of speciesGrantedItems) {
          try { const d = await fromUuid(gi.uuid); if (d) grantedDocs.push(d.toObject()); } catch (_) {}
        }
        if (grantedDocs.length) await actor.createEmbeddedDocuments("Item", grantedDocs);
      }

      // Competencias elegidas en feat trait choices (ej. instrumentos de Musician)
      for (const [featUuid, choices] of Object.entries(s.featTraitChoices ?? {})) {
        for (const entry of choices) {
          for (const key of (entry.chosen ?? [])) {
            const parts = key.split(":");
            const type = parts[0];
            // Para languages:exotic:X el subkey real es X (ignorar el namespace exotic)
            const subkey = (type === "languages" && parts[1] === "exotic") ? parts[2] : parts.slice(1).join(":");
            if (!subkey) continue;
            if (type === "tool" || type === "tools") {
              const cur = updates["system.traits.toolProf.value"] ?? [...(actor.system.traits?.toolProf?.value ?? [])];
              updates["system.traits.toolProf.value"] = [...new Set([...cur, subkey])];
            } else if (type === "skills") {
              updates[`system.skills.${subkey}.value`] = 1;
            } else if (type === "languages") {
              const cur = updates["system.traits.languages.value"] ?? [...s.languages];
              updates["system.traits.languages.value"] = [...new Set([...cur, subkey])];
            }
          }
        }
      }

      // Proficiencias manuales
      for (const key of (s.class.saveKeys ?? [])) updates[`system.abilities.${key}.proficient`] = 1;
      const armorKeys = s.class.armorKeys ?? [];
      if (armorKeys.length) updates["system.traits.armorProf.value"] = [...new Set([...(actor.system.traits?.armorProf?.value ?? []), ...armorKeys])];
      const weaponKeys = s.class.weaponKeys ?? [];
      if (weaponKeys.length) updates["system.traits.weaponProf.value"] = [...new Set([...(actor.system.traits?.weaponProf?.value ?? []), ...weaponKeys])];
      for (const key of (s.proficiencies.skillKeys ?? [])) updates[`system.skills.${key}.value`] = 1;
      for (const key of s.chosenClassSkills) updates[`system.skills.${key}.value`] = 1;
      // Tool proficiencies otorgadas por background (ej: Criminal → Thieves' Tools),
      // por clase como flat grant (ej: Rogue, Artificer), y por class trait choices
      // (ej: Bard → 3 instrumentos, Monk → 1 herramienta/instrumento)
      const bgToolKeys         = s.proficiencies.tools ?? [];
      const classToolKeys      = s.class.toolKeys ?? [];
      const classToolChoiceKeys = (s.classToolChoices ?? [])
        .flatMap(c => c.chosen ?? [])
        .map(k => k.replace(/^tool:/, ""));
      const allToolKeys = [...bgToolKeys, ...classToolKeys, ...classToolChoiceKeys];
      if (allToolKeys.length) {
        const cur = updates["system.traits.toolProf.value"] ?? [...(actor.system.traits?.toolProf?.value ?? [])];
        updates["system.traits.toolProf.value"] = [...new Set([...cur, ...allToolKeys])];
      }
      // Expertise (doble proficiency en skills elegidas)
      for (const key of (s.expertiseChoices ?? [])) {
        updates[`system.skills.${key}.value`] = 2;
      }
      // Weapon Mastery
      if (s.weaponMasteryChoices?.length) {
        const cur = actor.system.traits?.weaponProf?.mastery?.value;
        const curArr = cur instanceof Set ? [...cur] : (Array.isArray(cur) ? cur : []);
        updates["system.traits.weaponProf.mastery.value"] = [...new Set([...curArr, ...s.weaponMasteryChoices])];
      }

      // Aplicar updates
      await actor.update(updates);

      // Setear HP via HitPointsAdvancement (dnd5e 4.x calcula hp.max desde ahí)
      {
        const hitDie = s.class?.hitDie ?? 8;
        const avg    = Math.ceil(hitDie / 2) + 1;
        const conMod = actor.system.abilities?.con?.mod ?? 0;
        const maxHP  = hitDie + conMod + Math.max(0, s.level - 1) * (avg + conMod);

        const classItem = actor.items.find(i => i.type === "class");
        const rawAdv    = classItem?.toObject().system.advancement ?? [];
        const advArr    = Array.isArray(rawAdv) ? rawAdv : Object.values(rawAdv);
        const hpAdv     = advArr.find(a => a.type === "HitPoints");

        if (hpAdv) {
          hpAdv.value ??= {};
          for (let lvl = 1; lvl <= s.level; lvl++) {
            hpAdv.value[String(lvl)] = lvl === 1 ? hitDie : avg;
          }
          await classItem.update({ "system.advancement": advArr });
          await actor.update({ "system.attributes.hp.value": actor.system.attributes.hp.max || maxHP });
        } else {
          await actor.update({ "system.attributes.hp.value": maxHP, "system.attributes.hp.override": maxHP });
        }
      }

      this.close();
      actor.sheet.render(true);
      ui.notifications.info("¡Héroe creado con éxito!");

      // Abrir tienda de Item Piles si el usuario lo eligió
      if (s.wantShop && game.modules.get("item-piles")?.active) {
        const shopId = game.settings.get("character-wizard", "shopActorId");
        const shopActor = shopId ? game.actors.get(shopId) : null;
        if (shopActor) {
          await game.itempiles.API.renderItemPileInterface(shopActor, { inspectingTarget: actor });
        } else {
          ui.notifications.warn("Character Wizard | No se encontró la tienda. Reactivá el módulo para crearla.");
        }
      }

    } catch (err) {
      console.error("Character Wizard |", err);
      ui.notifications.error("Fallo crítico en la creación del actor.");
    }
  }
}

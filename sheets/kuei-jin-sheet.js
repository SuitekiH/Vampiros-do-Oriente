import { COMPENDIUM_DISCIPLINES, COMPENDIUM_WEAPONS, COMPENDIUM_ARMORS } from "../scripts/compendium-catalog.js";

const { HandlebarsApplicationMixin } = foundry.applications.api;
const { ActorSheetV2 } = foundry.applications.sheets;

const MODULE_ID = "vampiros-do-oriente";

const HEALTH_LEVELS = [
  { key: "escoriado", label: "Escoriado", penalty: "" },
  { key: "machucado", label: "Machucado", penalty: "-1" },
  { key: "ferido", label: "Ferido", penalty: "-1" },
  { key: "feridoGravemente", label: "Ferido Gravemente", penalty: "-2" },
  { key: "espancado", label: "Espancado", penalty: "-2" },
  { key: "aleijado", label: "Aleijado", penalty: "-5" },
  { key: "incapacitado", label: "Incapacitado", penalty: "" },
  { key: "morteFinal", label: "Morte Final", penalty: "" }
];

const PENALTY_VALUES = {
  escoriado: 0,
  machucado: -1,
  ferido: -1,
  feridoGravemente: -2,
  espancado: -2,
  aleijado: -5,
  incapacitado: 0,
  morteFinal: 0
};

function defaultKueiJinData() {
  return {
    activeTab: "principal",
    rollConfig: {
      difficulty: 6,
      bonus: 0,
      applyWoundPenalty: false,
      specialty: false,
      wpAutoSuccesses: 0,
      firstTrait: null
    },
    attributes: {
      physical: { strength: 1, dexterity: 1, stamina: 1 },
      social: { charisma: 1, manipulation: 1, appearance: 1 },
      mental: { perception: 1, intelligence: 1, wits: 1 }
    },
    abilities: {
      talents: { alertness: 0, athletics: 0, awareness: 0, brawl: 0, dodge: 0, empathy: 0, expression: 0, intimidation: 0, leadership: 0, streetwise: 0, subterfuge: 0 },
      skills: { animalKen: 0, crafts: 0, drive: 0, etiquette: 0, firearms: 0, martialArts: 0, melee: 0, performance: 0, security: 0, stealth: 0, survival: 0 },
      knowledges: { academics: 0, computer: 0, finance: 0, investigation: 0, law: 0, linguistics: 0, medicine: 0, occult: 0, politics: 0, rituals: 0, science: 0, enigmas: 0 }
    },
    dharma: {
      name: "",
      level: 1,
      direction: "",
      yin: 0,
      yang: 0,
      chiYin: 0,
      chiYang: 0,
      hun: 3,
      po: 3,
      demonChi: 0,
      willpower: 5,
      willpowerCurrent: 5,
      soulState: "nenhum"
    },
    health: {
      escoriado: 0,
      machucado: 0,
      ferido: 0,
      feridoGravemente: 0,
      espancado: 0,
      aleijado: 0,
      incapacitado: 0,
      morteFinal: 0
    },
    attachedDisciplines: [],
    combatWeapons: [],
    combatArmors: [],
    backgrounds: [],
    merits: [],
    flaws: [],
    specialties: [],
    rituals: [],
    items: [],
    bio: {
      player: "",
      chronicle: "",
      natureWa: "",
      naturePo: "",
      demeanor: "",
      wu: "",
      balance: "",
      concept: "",
      age: "",
      history: "",
      auspicious: "",
      dharmaJourneyNotes: "",
      imbalanceNotes: "",
      notes: ""
    }
  };
}

function catalogPowerId(d,p) {
  const base = d.id + "-lv" + p.level;
  return d.powers.some(q => q !== p && q.level === p.level) ? base + "-" + p.sourceId : base;
}

function normalizeToken(str = "") {
  return String(str)
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

export class KueiJinSheet extends HandlebarsApplicationMixin(ActorSheetV2) {
  #savedScrollTop = 0;

  static DEFAULT_OPTIONS = {
    classes: ["vdo", "sheet", "actor", "kuei-jin"],
    position: { width: 980, height: 820 },
    window: {
      resizable: true
    },
    form: {
      submitOnChange: true,
      closeOnSubmit: false
    },
    actions: {
      changeTab: KueiJinSheet.#onChangeTab,
      addEntry: KueiJinSheet.#onAddEntry,
      removePower: KueiJinSheet.#onRemovePower,
      deleteEntry: KueiJinSheet.#onDeleteEntry,
      selectTrait: KueiJinSheet.#onSelectTrait,
      clearFirstTrait: KueiJinSheet.#onClearFirstTrait,
      cycleHealth: KueiJinSheet.#onCycleHealth,
      resetHealth: KueiJinSheet.#onResetHealth,
      rollPoStandard: KueiJinSheet.#onRollPoStandard,
      rollSoulState: KueiJinSheet.#onRollSoulState,
      rollHunShadow: KueiJinSheet.#onRollHunShadow,
      attachDiscipline: KueiJinSheet.#onAttachDiscipline,
      togglePower: KueiJinSheet.#onTogglePower,
      sendPowerToChat: KueiJinSheet.#onSendPowerToChat,
      addCompendiumWeapon: KueiJinSheet.#onAddCompendiumWeapon,
      addCompendiumArmor: KueiJinSheet.#onAddCompendiumArmor
    }
  };

  static PARTS = {
    body: {
      template: `modules/${MODULE_ID}/templates/kuei-jin-sheet.hbs`
    }
  };

  #captureScroll() {
    const scroller = this.element?.querySelector?.(".vdo-scroll-body");
    if (scroller) {
      this.#savedScrollTop = scroller.scrollTop;
    }
  }

  #restoreScroll() {
    const scroller = this.element?.querySelector?.(".vdo-scroll-body");
    if (scroller && typeof this.#savedScrollTop === "number") {
      scroller.scrollTop = this.#savedScrollTop;
      requestAnimationFrame(() => {
        if (this.element) {
          const el = this.element.querySelector(".vdo-scroll-body");
          if (el) el.scrollTop = this.#savedScrollTop;
        }
      });
    }
  }

  async _render(force = false, options = {}) {
    this.#captureScroll();
    await super._render(force, options);
    this.#restoreScroll();
  }

  async _onRender(context, options) {
    await super._onRender(context, options);
    this.#restoreScroll();

    const scroller = this.element?.querySelector?.(".vdo-scroll-body");
    if (scroller && !scroller.dataset.vdoScrollBound) {
      scroller.dataset.vdoScrollBound = "true";
      scroller.addEventListener("scroll", () => {
        this.#savedScrollTop = scroller.scrollTop;
      }, { passive: true });
    }

    const dropTarget = this.element;
    if (dropTarget && !dropTarget.dataset.vdoDropBound) {
      dropTarget.dataset.vdoDropBound = "true";
      dropTarget.addEventListener("change", e => this.#editBackground(e), true);
      dropTarget.addEventListener("dragover", (event) => {
        event.preventDefault();
      });
      dropTarget.addEventListener("drop", async (event) => {
        await this.#handleDroppedItemOrCompendium(event);
      });
    }
  }

  async _onDrop(event) {
    const handled = await this.#handleDroppedItemOrCompendium(event);
    if (handled) return;
    return super._onDrop?.(event);
  }

  async #handleDroppedItemOrCompendium(event) {
    if (this.#drops.has(event)) return this.#drops.get(event);
    const result = this.#processDrop(event);
    this.#drops.set(event, result);
    return result;
  }

  // ☾ Luna • gravar por identificador, em ordem, sem apagar a lista.
  #pendingBackgrounds = Promise.resolve();

  #saveBackgrounds(change, render = true) {
    const work = this.#pendingBackgrounds.then(async () => {
      if (this.isEditable === false) throw Error("Ficha sem permissão de edição.");
      const list = this.#getMergedData().backgrounds;
      if (change(list) === false) return;
      this.#captureScroll();
      await this.document.update({ ["flags." + MODULE_ID + ".data.backgrounds"]: list }, {render});
    });
    this.#pendingBackgrounds = work.catch(error => {
      console.error("VdO • Antecedentes", error);
      ui.notifications.error("Não foi possível salvar o antecedente. Confira a permissão de edição.");
    });
    return this.#pendingBackgrounds;
  }

  #editBackground(event) {
    const field = event.target;
    const key = field.dataset?.bgField;
    if (!["name","rating","notes"].includes(key)) return;
    event.stopImmediatePropagation();
    const card = field.closest("[data-bg-id]");
    const id = card.dataset.bgId;
    const val = key === "rating" ? Math.max(0, Math.min(10, Math.round(Number(field.value) || 0))) : field.value;
    if (key === "rating") field.value = String(val);
    const roll = card.querySelector('[data-action="selectTrait"]');
    if (key === "name") roll.dataset.label = val;
    if (key === "rating") roll.dataset.value = String(val);
    return this.#saveBackgrounds(list => {
      const row = list.find(bg => bg.id === id);
      if (!row) return false;
      row[key] = val;
    }, false);
  }

  #drops = new WeakMap();
  async #processDrop(event) {
    let rawData = null;
    try {
      const text = event?.dataTransfer?.getData?.("text/plain");
      if (text) rawData = JSON.parse(text);
    } catch (_) {
      rawData = null;
    }

    let doc = null;
    if (rawData?.uuid) {
      try {
        doc = await fromUuid(rawData.uuid);
      } catch (_) {
        doc = null;
      }
    }

    const candidateName = doc?.name || rawData?.name || rawData?.label || "";
    const candidateType = normalizeToken(doc?.type || rawData?.type || "");
    const candidateSystem = doc?.system ?? rawData?.system ?? {};
    const readText = (...fields) => {
      for (const field of fields) {
        const raw = field?.value ?? field;
        if (typeof raw !== "string") continue;
        const text = raw.replace(/<(?:br\b[^>]*|\/(?:p|li|div|h[1-6]))>/gi, "\n")
          .replace(/<[^>]*>/g, "").replace(/&nbsp;/gi, " ").replace(/&amp;/g, "&")
          .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"')
          .replace(/\n{3,}/g, "\n\n").trim();
        if (text) return text;
      }
      return "";
    };
    const wodPower = candidateSystem.type === "wod.types.disciplinepower";
    const cleanSummary = readText(candidateSystem.description, candidateSystem.details?.description,
      wodPower ? null : candidateSystem.details, candidateSystem.notes, candidateSystem.descricao, doc?.description);
    const normName = normalizeToken(candidateName);
    const data = this.#getMergedData();

    // ☾ Luna • nunca presumir a primeira disciplina do catálogo.
    if (!normName) return false;
    const hints = [candidateType, candidateSystem.type, candidateSystem.category,
      doc?.folder?.name, doc?.pack, rawData?.uuid].map(x => normalizeToken(x?.name ?? x));
    if (!wodPower && hints.some(t => /\b(?:backgrounds?|antecedentes?|backgroundpower|backgroundtrait)\b/.test(t))) {
      const sys = candidateSystem;
      const raw = [sys.rating, sys.value, sys.level, sys.rank, sys.points]
        .map(x => x?.value ?? x).find(x => x != null && x !== "" && Number.isFinite(Number(x)));
      const rating = Math.max(0, Math.min(10, Math.round(Number(raw) || 0)));
      const notes = [...new Set([cleanSummary, readText(sys.details), readText(sys.notes), readText(sys.system)].filter(Boolean))].join("\n\n");
      const sourceUuid = doc?.uuid || rawData?.uuid || "";
      await this.#saveBackgrounds(list => {
        if (sourceUuid && list.some(bg => bg.sourceUuid === sourceUuid)) {
          ui.notifications.info("Este antecedente já está na ficha.");
          return false;
        }
        list.push({id:foundry.utils.randomID(), name:candidateName, rating, notes, sourceUuid});
      });
      return true;
    }
    const catalog = COMPENDIUM_DISCIPLINES;
    const value = x => x?.value ?? x;
    const identify = hint => {
      let token = normalizeToken(hint?.name || hint?.label || hint?.id || value(hint));
      token = token.replace(/^trama\b/, "tapecaria").replace(/^internalizar\b/, "internalizacao").replace(/^shintai de chama fantasma\b/, "shintai da chama fantasma");
      if (!token) return null;
      const hits = catalog.filter(d => [d.name, d.id].some(k =>
        (" " + token + " ").includes(" " + normalizeToken(k) + " ")));
      return hits.length === 1 ? hits[0] : null;
    };
    const sys = candidateSystem;
    const explicit = [sys.discipline, sys.disciplineName, sys.parentDiscipline,
      sys.disciplineId, sys.tree, doc?.flags?.[MODULE_ID]?.catalogId]
      .map(identify).find(Boolean);
    const byName = identify(candidateName);
    const powerToken = normName.replace(/^[1-9] /, "");
    // ☾ Luna • priorizar a origem e distinguir homônimos por nível e pasta.
    const sourceId = doc?.id || doc?._id || rawData?._id || rawData?.uuid?.split(".").pop();
    const origin = sourceId && catalog.find(d => d.powers.some(p => p.sourceId === sourceId));
    const folder = catalog.find(d => d.folderName && d.folderName === doc?.folder?.name);
    const hintLevel = Number(normName.match(/^([1-9]) /)?.[1] || value(sys.level));
    const matches = p => normalizeToken(p.name) === powerToken && (!hintLevel || p.level === hintLevel);
    const candidates = catalog.filter(d => d.powers.some(matches));
    const known = origin || (candidates.length === 1 ? candidates[0] : null);
    let parentDisc = origin || explicit || folder || known || byName ||
      [sys.group, sys.category, doc?.folder?.name, doc?.folder?.folder?.name].map(identify).find(Boolean);
    const matchedPowerObj = parentDisc?.powers.find(p => origin ? p.sourceId === sourceId : matches(p));
    const levelOf = x => {
      const v = normalizeToken(value(x));
      const m = v.match(/^(?:nivel |level |lv )?([1-9])$/);
      return m ? Number(m[1]) : null;
    };
    const fromName = normName.match(/\b(?:nivel|level|lv|grau) ([1-9])\b/) ||
      normName.match(/^([1-9]) /);
    let powerLevel = matchedPowerObj?.level || [fromName?.[1], sys.level, sys.powerLevel, sys.rank, sys.rating, doc?.folder?.name].map(levelOf).find(Boolean);
    const discType = /disciplin|shintai/.test(candidateType);
    const powerType = /power|poder/.test(candidateType);
    const plain = byName && byName === parentDisc && normalizeToken(byName.name) === normName;
    const matchedDisc = plain && !powerType && !matchedPowerObj ? byName : null;
    if (!matchedDisc && (discType || powerType || explicit || known ||
        (parentDisc && (powerLevel || /feat|habilidade|item/.test(candidateType))))) {
      if (!parentDisc || !powerLevel) {
        const options = catalog.map(d => '<option value="' + d.id + '"' +
          (d === parentDisc ? ' selected' : '') + '>' + d.name + '</option>').join("");
        const levels = [1,2,3,4,5,6,7,8,9].map(n => '<option' + (n === powerLevel ? ' selected' : '') + '>' + n + '</option>').join("");
        const answer = await foundry.applications.api.DialogV2.prompt({
          window: { title: "Associar poder à disciplina" },
          content: '<label>Disciplina <select required name="disc"><option value="">Escolha…</option>' +
            options + '</select></label><label>Nível <select required name="lvl"><option value="">Escolha…</option>' +
            levels + '</select></label>',
          ok: { label: "Adicionar", callback: (_, button) => ({
            id: button.form.elements.disc.value, level: button.form.elements.lvl.value
          }) },
          rejectClose: false
        });
        parentDisc = catalog.find(d => d.id === answer?.id);
        powerLevel = levelOf(answer?.level);
        if (!parentDisc || !powerLevel) return true;
      }
      const list = Array.isArray(data.attachedDisciplines) ? [...data.attachedDisciplines] : [];
      let existingIdx = list.findIndex(item => item.catalogId === parentDisc.id);

      const powerName = matchedPowerObj?.name || candidateName || `Poder de Nível ${powerLevel}`;
      const powerDescription = cleanSummary || matchedPowerObj?.description || matchedPowerObj?.summary || "";
      const powerSystem = readText(wodPower ? sys.details : null, sys.system, sys.mechanics, sys.sistema, sys.rules, sys.description?.system) || matchedPowerObj?.system || "";
      const powerId = matchedPowerObj
        ? `${parentDisc.id}-lv${matchedPowerObj.level}-${normalizeToken(matchedPowerObj.name).replace(/\s+/g, "-")}`
        : `${parentDisc.id}-lv${powerLevel}-${normalizeToken(powerName).replace(/\s+/g, "-") || foundry.utils.randomID()}`;

      const effectiveLevel = matchedPowerObj?.level ?? powerLevel;

      const newEntry = {
        id: powerId,
        level: effectiveLevel,
        name: powerName,
        description: powerDescription,
        system: powerSystem
      };

      if (existingIdx === -1) {
        list.push({
          id: foundry.utils.randomID(),
          catalogId: parentDisc.id,
          name: parentDisc.name,
          rating: Math.max(1, effectiveLevel),
          selectedPowers: [powerId],
          customPowers: [newEntry]
        });
      } else {
        const currentDisc = { ...list[existingIdx] };
        const sel = new Set(Array.isArray(currentDisc.selectedPowers) ? currentDisc.selectedPowers : []);
        sel.add(powerId);
        currentDisc.selectedPowers = Array.from(sel);

        const customs = Array.isArray(currentDisc.customPowers) ? [...currentDisc.customPowers] : [];
        const existingPIdx = customs.findIndex(cp => cp.id === powerId || (Number(cp.level) === effectiveLevel && normalizeToken(cp.name).replace(/^[1-9] /, "") === normalizeToken(powerName)));
        if (existingPIdx === -1) {
          customs.push(newEntry);
        } else {
          sel.delete(customs[existingPIdx].id);
          sel.add(powerId);
          currentDisc.selectedPowers = [...sel];
          customs[existingPIdx] = {
            ...customs[existingPIdx],
            id: powerId,
            level: effectiveLevel,
            name: powerName,
            description: customs[existingPIdx].description || powerDescription,
            system: customs[existingPIdx].system || powerSystem
          };
        }
        currentDisc.customPowers = customs;
        currentDisc.rating = Math.max(Number(currentDisc.rating ?? 1), effectiveLevel);
        list[existingIdx] = currentDisc;
      }

      this.#captureScroll();
      await this.document.setFlag(MODULE_ID, "data.attachedDisciplines", list);
      ui.notifications.info(`Poder "${powerName}" adicionado em "${parentDisc.name}".`);
      return true;
    }

    // 1. Verifica Disciplinas do compêndio
    if (matchedDisc) {
      const targetDisc = matchedDisc;
      const list = Array.isArray(data.attachedDisciplines) ? [...data.attachedDisciplines] : [];
      const index = list.findIndex(item => item.catalogId === targetDisc.id);
      if (index >= 0 && powerLevel > Number(list[index].rating ?? 0)) {
        list[index] = { ...list[index], rating: powerLevel };
        this.#captureScroll();
        await this.document.setFlag(MODULE_ID, "data.attachedDisciplines", list);
      } else if (index === -1) {
        list.push({
          id: foundry.utils.randomID(),
          catalogId: targetDisc.id,
          name: targetDisc.name,
          rating: powerLevel || 1,
          selectedPowers: targetDisc.powers.filter(p => p.level === 1 && !p.name.startsWith("CARACTERÍSTICA:")).map(p => catalogPowerId(targetDisc,p)),
          customPowers: targetDisc.powers.filter(p => p.level === 1 && !p.name.startsWith("CARACTERÍSTICA:")).map(p => ({ ...p, id: catalogPowerId(targetDisc,p) }))
        });
        this.#captureScroll();
        await this.document.setFlag(MODULE_ID, "data.attachedDisciplines", list);
        ui.notifications.info(`Disciplina "${targetDisc.name}" anexada à ficha.`);
      }
      return true;
    }

    // 2. Verifica Armas do compêndio
    const matchedWeapon = COMPENDIUM_WEAPONS.find(w => {
      const nW = normalizeToken(w.name);
      return nW === normName || nW.includes(normName) || normName.includes(nW);
    });

    if (matchedWeapon || candidateType.includes("weapon") || candidateType.includes("arma")) {
      const list = Array.isArray(data.combatWeapons) ? [...data.combatWeapons] : [];
      const isRanged = matchedWeapon
        ? matchedWeapon.category === "À Distância"
        : candidateType.includes("ranged") || candidateType.includes("distancia");

      list.push({
        id: foundry.utils.randomID(),
        catalogId: matchedWeapon?.id ?? foundry.utils.randomID(),
        name: matchedWeapon?.name ?? candidateName,
        category: matchedWeapon?.category ?? (isRanged ? "À Distância" : "Corpo a Corpo"),
        damage: matchedWeapon?.damage ?? String(candidateSystem?.damage ?? "Força + 1"),
        conceal: matchedWeapon?.conceal ?? String(candidateSystem?.conceal ?? "T"),
        notes: matchedWeapon?.notes ?? cleanSummary.slice(0, 220)
      });
      this.#captureScroll();
      await this.document.setFlag(MODULE_ID, "data.combatWeapons", list);
      ui.notifications.info(`Arma "${matchedWeapon?.name ?? candidateName}" adicionada à aba Combate.`);
      return true;
    }

    // 3. Verifica Armaduras do compêndio
    const matchedArmor = COMPENDIUM_ARMORS.find(a => {
      const nA = normalizeToken(a.name);
      return nA === normName || nA.includes(normName) || normName.includes(nA);
    });

    if (matchedArmor || candidateType.includes("armor") || candidateType.includes("armadura")) {
      const list = Array.isArray(data.combatArmors) ? [...data.combatArmors] : [];
      list.push({
        id: foundry.utils.randomID(),
        catalogId: matchedArmor?.id ?? foundry.utils.randomID(),
        name: matchedArmor?.name ?? candidateName,
        rating: matchedArmor?.rating ?? String(candidateSystem?.rating ?? "1"),
        penalty: matchedArmor?.penalty ?? String(candidateSystem?.penalty ?? "0"),
        notes: matchedArmor?.notes ?? cleanSummary.slice(0, 220)
      });
      this.#captureScroll();
      await this.document.setFlag(MODULE_ID, "data.combatArmors", list);
      ui.notifications.info(`Armadura "${matchedArmor?.name ?? candidateName}" adicionada à aba Combate.`);
      return true;
    }

    return false;
  }

  #getMergedData() {
    const saved = this.document.getFlag(MODULE_ID, "data") ?? {};
    const merged = foundry.utils.mergeObject(defaultKueiJinData(), saved, { inplace: false });
    if (saved?.dharma && saved.dharma.willpowerCurrent === undefined && saved.dharma.willpower !== undefined) {
      merged.dharma.willpowerCurrent = Number(saved.dharma.willpower);
    }
    const source = saved.backgrounds ?? [];
    const used = new Set();
    merged.backgrounds = Object.entries(source).filter(([,v]) => v && typeof v === "object").map(([key,row]) => {
      let id = String(row.id || "legacy-bg-" + key);
      while (used.has(id)) id += "-copy";
      used.add(id);
      return { ...row, id, name: row.name ?? "", rating: row.rating ?? 0, notes: row.notes ?? "" };
    });
    return merged;
  }

  #isImbalanced(data) {
    return Number(data.dharma?.hun ?? 0) - Number(data.dharma?.po ?? 0) >= 3;
  }

  #getHealthSummary(data) {
    const stateLabels = ["", "/", "X", "*"];
    let currentPenalty = 0;
    let isIncapacitated = false;

    const levels = HEALTH_LEVELS.map(lvl => {
      const state = Number(data.health?.[lvl.key] ?? 0);
      if (state > 0) {
        currentPenalty = PENALTY_VALUES[lvl.key] ?? 0;
        if (lvl.key === "incapacitado" || lvl.key === "morteFinal") isIncapacitated = true;
      }
      return {
        ...lvl,
        state,
        mark: stateLabels[state] ?? ""
      };
    });

    const soulState = data.dharma?.soulState ?? "nenhum";
    const ignoredBySoul = soulState === "alma-fogo" || soulState === "alma-ondeante";
    const effectivePenalty = ignoredBySoul ? 0 : currentPenalty;

    return { levels, currentPenalty, effectivePenalty, isIncapacitated, ignoredBySoul };
  }

  async _prepareContext(options) {
    const context = await super._prepareContext(options);
    const data = this.#getMergedData();
    const imbalanced = this.#isImbalanced(data);
    const suggestedPoDiff = Math.min(10, Math.max(2, Number(data.dharma?.hun ?? 3) + 3));
    const healthSummary = this.#getHealthSummary(data);

    const attachedIds = new Set((data.attachedDisciplines ?? []).map(d => d.catalogId));
    const availableDisciplines = COMPENDIUM_DISCIPLINES.filter(d => !attachedIds.has(d.id));

    const attachedDisciplines = (data.attachedDisciplines ?? []).map((att, discIdx) => {
      const cat = COMPENDIUM_DISCIPLINES.find(c => c.id === att.catalogId) ?? {
        id: att.catalogId,
        name: att.name || "Disciplina",
        maxRating: 5,
        affinity: "",
        powers: []
      };
      const rating = Number(att.rating ?? 1);
      const selectedPowerIds = Array.isArray(att.selectedPowers) ? att.selectedPowers : [];
      const customPowers = Array.isArray(att.customPowers) ? att.customPowers : [];

      const attachedCatalogPowers = cat.powers
        .map(p => {
          const defaultPowerId = catalogPowerId(cat,p);
          const matchedCustom = customPowers.find(cp => cp.id === defaultPowerId || normalizeToken(cp.name) === normalizeToken(p.name));
          const powerId = matchedCustom?.id ?? defaultPowerId;
          const isAttached = selectedPowerIds.includes(defaultPowerId) || selectedPowerIds.includes(powerId) || Boolean(matchedCustom);
          if (!isAttached) return null;
          return {
            level: Number(matchedCustom?.level ?? p.level ?? 1),
            powerId,
            defaultPowerId,
            name: matchedCustom?.name || p.name,
            description: matchedCustom?.description ?? p.description ?? p.summary ?? "",
            system: matchedCustom?.system ?? p.system ?? "",
            unlocked: p.level <= rating,
            attached: true
          };
        })
        .filter(Boolean);

      const extraPowers = customPowers
        .filter(cp => !attachedCatalogPowers.some(bp => bp.powerId === cp.id || normalizeToken(bp.name) === normalizeToken(cp.name)))
        .map(cp => ({
          level: Number(cp.level ?? 1),
          powerId: cp.id,
          name: cp.name,
          description: cp.description ?? cp.summary ?? "",
          system: cp.system ?? "",
          unlocked: Number(cp.level ?? 1) <= rating,
          attached: true
        }));

      // ☾ Luna • a ordem de exibição pode diferir da ordem de gravação.
      const powersByLevel = [...attachedCatalogPowers, ...extraPowers]
        .map(p => ({ ...p, storageIdx: customPowers.some(cp => cp.id === p.powerId) ? customPowers.findIndex(cp => cp.id === p.powerId) : customPowers.length }))
        .sort((a, b) => a.level - b.level)
        .map((pwr, pwrIdx) => ({
          ...pwr,
          discIdx,
          pwrIdx,
          descriptionField: `flags.${MODULE_ID}.data.attachedDisciplines.${discIdx}.customPowers.${pwr.storageIdx}.description`,
          systemField: `flags.${MODULE_ID}.data.attachedDisciplines.${discIdx}.customPowers.${pwr.storageIdx}.system`
        }));

      return {
        ...att,
        discIdx,
        catalogName: cat.name,
        maxRating: cat.maxRating,
        affinity: cat.affinity,
        powersByLevel
      };
    });

    return {
      ...context,
      actor: this.document,
      vdo: data,
      imbalanced,
      suggestedPoDiff,
      healthSummary,
      allDisciplines: COMPENDIUM_DISCIPLINES.map(d => ({
        id: d.id,
        name: d.name,
        affinity: d.affinity || ""
      })),
      availableDisciplines,
      attachedDisciplines,
      compendiumWeapons: COMPENDIUM_WEAPONS,
      compendiumArmors: COMPENDIUM_ARMORS
    };
  }

  async #promptRollOptions({ title, firstLabel, firstValue, secondLabel, secondValue, defaultDiff = 6, defaultBonus = 0, data, healthSummary }) {
    const safeDiff = Math.max(2, Math.min(10, Number(defaultDiff) || 6));
    const safeBonus = Number(defaultBonus) || 0;
    const imbalanced = this.#isImbalanced(data);
    const currentWp = Number(data.dharma?.willpowerCurrent ?? data.dharma?.willpower ?? 0);
    const baseSum = Number(firstValue ?? 0) + Number(secondValue ?? 0);
    const woundPenalty = healthSummary.effectivePenalty;

    const content = `
      <form class="vdo-roll-options-form" style="display:flex;flex-direction:column;gap:0.55rem;">
        <div style="background:#f5ebd6;border:1px solid #8d7047;padding:0.45rem 0.6rem;border-radius:4px;">
          <div><b>1ª Característica:</b> ${firstLabel} (${Number(firstValue ?? 0)})</div>
          <div><b>2ª Característica:</b> ${secondLabel} (${Number(secondValue ?? 0)})</div>
          <div style="margin-top:0.2rem;"><b>Parada Base:</b> ${baseSum} dado(s)</div>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:0.5rem;">
          <div class="form-group">
            <label>Dificuldade (2 a 10):</label>
            <input type="number" name="difficulty" min="2" max="10" value="${safeDiff}" autofocus />
          </div>
          <div class="form-group">
            <label>Bônus / Modificador de Dados:</label>
            <input type="number" name="bonus" min="-10" max="10" value="${safeBonus}" />
          </div>
        </div>
        <div class="form-group">
          <label>Gastar Força de Vontade p/ Sucesso Automático (0–5, Atual: ${currentWp}):</label>
          <input type="number" name="wpSpend" min="0" max="5" value="0" ${imbalanced ? "disabled" : ""} />
        </div>
        <div style="display:flex;gap:1rem;flex-wrap:wrap;">
          <label><input type="checkbox" name="specialty" ${data.rollConfig?.specialty ? "checked" : ""} /> Especialidade (10 = 2 sucessos)</label>
          <label><input type="checkbox" name="woundPen" ${data.rollConfig?.applyWoundPenalty ? "checked" : ""} /> Penalidade de Ferimentos (${woundPenalty})</label>
        </div>
      </form>
    `;

    return foundry.applications.api.DialogV2.prompt({
      window: { title },
      content,
      ok: {
        label: "Rolar Teste",
        callback: (event, button) => {
          const el = button.form?.elements;
          if (!el) return null;
          return {
            difficulty: Math.max(2, Math.min(10, Number(el.difficulty?.value ?? safeDiff) || safeDiff)),
            bonus: Number(el.bonus?.value ?? safeBonus) || 0,
            wpSpend: Math.max(0, Math.min(5, Number(el.wpSpend?.value ?? 0) || 0)),
            specialty: Boolean(el.specialty?.checked),
            woundPen: Boolean(el.woundPen?.checked)
          };
        }
      },
      rejectClose: false
    });
  }

  async #promptDifficultyOnly(defaultDiff = 6, title = "Dificuldade do Teste") {
    const safeDefault = Math.max(2, Math.min(10, Number(defaultDiff) || 6));
    const content = `
      <form class="vdo-diff-dialog">
        <div class="form-group">
          <label>Dificuldade do Teste (2 a 10):</label>
          <input type="number" name="difficulty" min="2" max="10" value="${safeDefault}" autofocus />
        </div>
      </form>
    `;

    return foundry.applications.api.DialogV2.prompt({
      window: { title },
      content,
      ok: {
        label: "Rolar Dados",
        callback: (event, button) => {
          const input = button.form?.elements?.difficulty;
          const val = Number(input?.value ?? safeDefault);
          return Math.max(2, Math.min(10, Number.isFinite(val) ? val : safeDefault));
        }
      },
      rejectClose: false
    });
  }

  static async #onSelectTrait(event, target) {
    event.preventDefault();
    this.#captureScroll();
    const label = target.dataset.label || "Característica";
    const rawValue = Number(target.dataset.value ?? 0);
    const data = this.#getMergedData();

    if (!data.rollConfig?.firstTrait) {
      await this.document.setFlag(MODULE_ID, "data.rollConfig.firstTrait", {
        label,
        value: rawValue
      });
      return;
    }

    const first = data.rollConfig.firstTrait;
    await this.document.setFlag(MODULE_ID, "data.rollConfig.firstTrait", null);

    const healthSummary = this.#getHealthSummary(data);
    const options = await this.#promptRollOptions({
      title: `Rolagem: ${first.label} + ${label}`,
      firstLabel: first.label,
      firstValue: Number(first.value ?? 0),
      secondLabel: label,
      secondValue: rawValue,
      defaultDiff: data.rollConfig?.difficulty ?? 6,
      defaultBonus: data.rollConfig?.bonus ?? 0,
      data,
      healthSummary
    });

    if (!options) return;

    const wpAutoSuccesses = await this.#consumeWillpower(data, options.wpSpend);
    const woundMod = options.woundPen ? healthSummary.effectivePenalty : 0;
    const pool = Math.max(1, Number(first.value ?? 0) + rawValue + options.bonus + woundMod);

    const breakdownParts = [
      `${first.label} (${Number(first.value ?? 0)})`,
      `${label} (${rawValue})`
    ];
    if (options.bonus) breakdownParts.push(`Bônus (${options.bonus})`);
    if (woundMod) breakdownParts.push(`Ferimentos (${woundMod})`);

    await this.#executeDicePool({
      title: `${first.label} + ${label}`,
      pool,
      difficulty: options.difficulty,
      specialty: options.specialty,
      wpAutoSuccesses,
      breakdown: breakdownParts.join(" + ")
    });
  }

  static async #onClearFirstTrait() {
    this.#captureScroll();
    await this.document.setFlag(MODULE_ID, "data.rollConfig.firstTrait", null);
  }

  static async #onChangeTab(event, target) {
    await this.#pendingBackgrounds;
    const tab = target.dataset.tab;
    if (!tab) return;
    this.#savedScrollTop = 0;
    await this.document.setFlag(MODULE_ID, "data.activeTab", tab);
  }

  static async #onAttachDiscipline() {
    this.#captureScroll();
    const select = this.element?.querySelector?.('select[name="vdoAttachDisciplineSelect"]');
    const catalogId = select?.value;
    if (!catalogId) return;

    const cat = COMPENDIUM_DISCIPLINES.find(d => d.id === catalogId);
    if (!cat) return;

    const data = this.#getMergedData();
    const list = Array.isArray(data.attachedDisciplines) ? [...data.attachedDisciplines] : [];
    if (list.some(item => item.catalogId === catalogId)) return;

    const initialCustoms = cat.powers
      .filter(p => p.level === 1 && !p.name.startsWith("CARACTERÍSTICA:"))
      .map(p => ({
        id: catalogPowerId(cat,p),
        level: p.level,
        name: p.name,
        description: p.description ?? p.summary ?? "",
        system: p.system ?? ""
      }));

    list.push({
      id: foundry.utils.randomID(),
      catalogId: cat.id,
      name: cat.name,
      rating: 1,
      selectedPowers: initialCustoms.map(p => p.id),
      customPowers: initialCustoms
    });

    await this.document.setFlag(MODULE_ID, "data.attachedDisciplines", list);
  }

  static async #onRemovePower(event, target) {
    event.preventDefault();
    event.stopPropagation();
    const { discId, powerId } = target.dataset;
    if (!discId || !powerId) return;
    const context = await this._prepareContext({});
    const list = [...context.vdo.attachedDisciplines];
    const idx = list.findIndex(d => d.id === discId);
    const powers = context.attachedDisciplines[idx]?.powersByLevel ?? [];
    const removed = powers.find(p => p.powerId === powerId);
    if (!removed) return;
    const ids = new Set([powerId, removed.defaultPowerId].filter(Boolean));
    const disc = list[idx];
    const remaining = powers.filter(p => p !== removed);
    list[idx] = {
      ...disc,
      selectedPowers: (disc.selectedPowers ?? []).filter(id => !ids.has(id)),
      customPowers: (disc.customPowers ?? []).filter(p => !ids.has(p.id)),
      rating: Math.max(0, ...remaining.map(p => Number(p.level) || 0))
    };
    this.#captureScroll();
    await this.document.setFlag(MODULE_ID, "data.attachedDisciplines", list);
  }

  static async #onSendPowerToChat(event, target) {
    event.preventDefault();
    event.stopPropagation();

    const discIdx = Number(target.dataset.discIdx);
    const pwrIdx = Number(target.dataset.pwrIdx);
    const data = this.#getMergedData();
    const attList = Array.isArray(data.attachedDisciplines) ? data.attachedDisciplines : [];
    const discEntry = attList[discIdx];
    if (!discEntry) return;

    const cat = COMPENDIUM_DISCIPLINES.find(c => c.id === discEntry.catalogId);
    const discName = cat?.name || discEntry.name || "Disciplina";

    const merged = this._prepareContext ? await this._prepareContext({}) : null;
    const preparedDisc = merged?.attachedDisciplines?.[discIdx];
    const pwr = preparedDisc?.powersByLevel?.[pwrIdx];
    if (!pwr) return;

    const descText = String(pwr.description || "").trim();
    const sysText = String(pwr.system || "").trim();

    const descHtml = descText
      ? `<div style="margin-top:0.35rem;"><b>Descrição:</b> ${foundry.utils.escapeHTML(descText)}</div>`
      : "";
    const sysHtml = sysText
      ? `<div style="margin-top:0.35rem;"><b>Sistema:</b> ${foundry.utils.escapeHTML(sysText)}</div>`
      : "";

    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: this.document }),
      content: `
        <div class="vdo-roll-card">
          <strong>${this.document.name} — ${foundry.utils.escapeHTML(discName)}</strong>
          <div style="margin-top:0.15rem;"><b>Nível ${pwr.level}:</b> ${foundry.utils.escapeHTML(pwr.name)}</div>
          ${descHtml}
          ${sysHtml}
        </div>
      `
    });
  }

  static async #onTogglePower(event, target) {
    event.preventDefault();
    this.#captureScroll();
    const discCatalogId = target.dataset.discId;
    const powerId = target.dataset.powerId;
    if (!discCatalogId || !powerId) return;

    const data = this.#getMergedData();
    const list = Array.isArray(data.attachedDisciplines) ? [...data.attachedDisciplines] : [];
    const idx = list.findIndex(item => item.catalogId === discCatalogId);
    if (idx === -1) return;

    const current = { ...list[idx] };
    const sel = new Set(Array.isArray(current.selectedPowers) ? current.selectedPowers : []);
    if (sel.has(powerId)) {
      sel.delete(powerId);
    } else {
      sel.add(powerId);
    }
    current.selectedPowers = Array.from(sel);
    list[idx] = current;

    await this.document.setFlag(MODULE_ID, "data.attachedDisciplines", list);
  }

  static async #onAddCompendiumWeapon() {
    this.#captureScroll();
    const select = this.element?.querySelector?.('select[name="vdoCompendiumWeaponSelect"]');
    const weaponId = select?.value;
    if (!weaponId) return;

    const weapon = COMPENDIUM_WEAPONS.find(w => w.id === weaponId);
    if (!weapon) return;

    const data = this.#getMergedData();
    const list = Array.isArray(data.combatWeapons) ? [...data.combatWeapons] : [];
    list.push({
      id: foundry.utils.randomID(),
      catalogId: weapon.id,
      name: weapon.name,
      category: weapon.category,
      damage: weapon.damage,
      conceal: weapon.conceal,
      notes: weapon.notes
    });

    await this.document.setFlag(MODULE_ID, "data.combatWeapons", list);
  }

  static async #onAddCompendiumArmor() {
    this.#captureScroll();
    const select = this.element?.querySelector?.('select[name="vdoCompendiumArmorSelect"]');
    const armorId = select?.value;
    if (!armorId) return;

    const armor = COMPENDIUM_ARMORS.find(a => a.id === armorId);
    if (!armor) return;

    const data = this.#getMergedData();
    const list = Array.isArray(data.combatArmors) ? [...data.combatArmors] : [];
    list.push({
      id: foundry.utils.randomID(),
      catalogId: armor.id,
      name: armor.name,
      rating: armor.rating,
      penalty: armor.penalty,
      notes: armor.notes
    });

    await this.document.setFlag(MODULE_ID, "data.combatArmors", list);
  }

  static async #onCycleHealth(event, target) {
    event.preventDefault();
    this.#captureScroll();
    const key = target.dataset.key;
    if (!key) return;
    const data = this.#getMergedData();
    const current = Number(data.health?.[key] ?? 0);
    const next = (current + 1) % 4;
    await this.document.setFlag(MODULE_ID, `data.health.${key}`, next);
  }

  static async #onResetHealth() {
    this.#captureScroll();
    await this.document.setFlag(MODULE_ID, "data.health", {
      escoriado: 0,
      machucado: 0,
      ferido: 0,
      feridoGravemente: 0,
      espancado: 0,
      aleijado: 0,
      incapacitado: 0,
      morteFinal: 0
    });
  }

  async #consumeWillpower(data, requestedSpend) {
    const spend = Math.max(0, Math.min(5, Number(requestedSpend ?? 0)));
    if (spend === 0) return 0;

    if (this.#isImbalanced(data)) {
      ui.notifications.warn("Personagem em Desequilíbrio (Hun ≥ P’o + 3): sucessos automáticos por Força de Vontade bloqueados.");
      return 0;
    }

    const currentWp = Number(data.dharma?.willpowerCurrent ?? data.dharma?.willpower ?? 0);
    if (currentWp < spend) {
      ui.notifications.warn(`Força de Vontade temporária insuficiente (${currentWp}/${spend}).`);
      return 0;
    }

    await this.document.update({
      [`flags.${MODULE_ID}.data.dharma.willpowerCurrent`]: currentWp - spend
    });
    return spend;
  }

  static async #onRollPoStandard() {
    this.#captureScroll();
    const data = this.#getMergedData();
    const poVal = Number(data.dharma?.po ?? 0);
    const hunVal = Number(data.dharma?.hun ?? 3);
    const suggestedDiff = Math.min(10, Math.max(2, hunVal + 3));
    const diff = await this.#promptDifficultyOnly(suggestedDiff, "Dificuldade — Teste de P’o (Hun + 3)");
    if (diff === null || diff === undefined) return;

    await this.#executeDicePool({
      title: "Teste de P’o",
      pool: Math.max(1, poVal + Number(data.rollConfig?.bonus ?? 0)),
      difficulty: diff,
      specialty: Boolean(data.rollConfig?.specialty),
      wpAutoSuccesses: 0,
      breakdown: `P’o (${poVal}) | Sugerida Hun + 3 (${suggestedDiff})`,
      extraNote: "Invocar P’o / entrar voluntariamente em Alma de Fogo ou evocar Chi Demoníaco (4+ sucessos desencadeiam Alma de Fogo)."
    });
  }

  static async #onRollSoulState(event, target) {
    this.#captureScroll();
    const state = target.dataset.state;
    const data = this.#getMergedData();
    const diff = await this.#promptDifficultyOnly(data.rollConfig?.difficulty ?? 6, "Dificuldade — Estado da Alma");
    if (diff === null || diff === undefined) return;

    const bonus = Number(data.rollConfig?.bonus ?? 0);
    const specialty = Boolean(data.rollConfig?.specialty);

    const configs = {
      "alma-fogo": {
        label: "Alma de Fogo (Fúria Berserker)",
        note: "Fúria berserker: ignora penalidades de ferimento e tem +2 dif. para sofrer controle mental / -2 dif. para resistir."
      },
      "alma-sombria": {
        label: "Alma Sombria",
        note: "Impulso sombrio / depravação: use 'Testar Hun (Sombra da Alma)' para testar Hun e tentar recuperar o controle."
      },
      "alma-ondeante": {
        label: "Alma Ondeante (Pânico / Fuga)",
        note: "Fuga irracional diante da dor ou vergonha: ignora obstáculos e penalidades de ferimento."
      }
    };

    const cfg = configs[state] ?? configs["alma-fogo"];
    await this.document.setFlag(MODULE_ID, "data.dharma.soulState", state);

    await this.#executeDicePool({
      title: cfg.label,
      pool: Math.max(1, Number(data.dharma?.po ?? 0) + bonus),
      difficulty: diff,
      specialty,
      wpAutoSuccesses: 0,
      breakdown: `P’o (${Number(data.dharma?.po ?? 0)})`,
      extraNote: cfg.note
    });
  }

  static async #onRollHunShadow() {
    this.#captureScroll();
    const data = this.#getMergedData();
    const hunVal = Number(data.dharma?.hun ?? 0);
    const diff = await this.#promptDifficultyOnly(data.rollConfig?.difficulty ?? 6, "Dificuldade — Teste de Hun vs. Alma Sombria");
    if (diff === null || diff === undefined) return;

    const bonus = Number(data.rollConfig?.bonus ?? 0);

    await this.#executeDicePool({
      title: "Teste de Hun vs. Alma Sombria",
      pool: Math.max(1, hunVal + bonus),
      difficulty: diff,
      specialty: Boolean(data.rollConfig?.specialty),
      wpAutoSuccesses: 0,
      breakdown: `Hun (${hunVal})${bonus ? ` + Bônus (${bonus})` : ""}`,
      extraNote: "Teste de Hun contra a dificuldade da Alma Sombria para recuperar ou manter o controle da consciência."
    });
  }

  async #executeDicePool({ title, pool, difficulty, specialty = false, wpAutoSuccesses = 0, breakdown = "", extraNote = "" }) {
    const roll = await new Roll(`${pool}d10`).evaluate();
    const dice = roll.dice[0]?.results?.map(r => r.result) ?? [];

    let rawSuccesses = 0;
    let ones = 0;
    for (const d of dice) {
      if (d === 1) {
        ones += 1;
      } else if (d >= difficulty) {
        rawSuccesses += d === 10 && specialty ? 2 : 1;
      }
    }

    const totalSuccesses = rawSuccesses - ones + wpAutoSuccesses;
    let outcomeText = `${totalSuccesses} sucesso(s)`;

    if (rawSuccesses === 0 && wpAutoSuccesses === 0 && ones > 0) {
      outcomeText = "Falha Crítica (Botch)!";
    } else if (ones > 0 || wpAutoSuccesses > 0 || specialty) {
      const parts = [];
      if (specialty) parts.push("10s dobram");
      if (ones > 0) parts.push(`${ones} '1'`);
      if (wpAutoSuccesses > 0) parts.push(`+${wpAutoSuccesses} FdV gasto/auto`);
      outcomeText = `${totalSuccesses} sucesso(s) (${parts.join(" • ")})`;
    }

    const diceBadges = dice
      .map(d => {
        const isTenDouble = d === 10 && specialty && d >= difficulty;
        const cls = d >= difficulty ? "vdo-die-success" : d === 1 ? "vdo-die-one" : "vdo-die-normal";
        const tag = isTenDouble ? `${d}×2` : `${d}`;
        return `<span class="vdo-die ${cls}">${tag}</span>`;
      })
      .join(" ");

    const noteHtml = extraNote ? `<div class="vdo-roll-note">${extraNote}</div>` : "";

    await roll.toMessage({
      speaker: ChatMessage.getSpeaker({ actor: this.document }),
      flavor: `
        <div class="vdo-roll-card">
          <strong>${this.document.name} — ${title}</strong>
          <div><em>${breakdown}</em> | Dif: <b>${difficulty}</b> (${pool}d10)</div>
          <div class="vdo-dice-list">${diceBadges}</div>
          <div class="vdo-roll-result"><b>${outcomeText}</b></div>
          ${noteHtml}
        </div>
      `
    });
  }

  static async #onAddEntry(event, target) {
    this.#captureScroll();
    const listKey = target.dataset.list;
    const data = this.#getMergedData();
    const list = Array.isArray(data[listKey]) ? [...data[listKey]] : [];

    if (listKey === "backgrounds") {
      return this.#saveBackgrounds(rows => rows.push({ id: foundry.utils.randomID(), name: "", rating: 0, notes: "" }));
    } else if (listKey === "combatWeapons") {
      list.push({ id: foundry.utils.randomID(), name: "", category: "Corpo a Corpo", damage: "", conceal: "", notes: "" });
    } else if (listKey === "combatArmors") {
      list.push({ id: foundry.utils.randomID(), name: "", rating: "1", penalty: "0", notes: "" });
    } else if (listKey === "items") {
      list.push({ id: foundry.utils.randomID(), name: "", qty: 1, notes: "" });
    } else if (listKey === "specialties") {
      list.push({ id: foundry.utils.randomID(), trait: "", spec: "" });
    } else if (listKey === "rituals") {
      list.push({ id: foundry.utils.randomID(), name: "", level: 1 });
    } else {
      list.push({ id: foundry.utils.randomID(), name: "", cost: 1, notes: "" });
    }

    await this.document.setFlag(MODULE_ID, `data.${listKey}`, list);
  }

  static async #onDeleteEntry(event, target) {
    event.preventDefault();
    event.stopPropagation();
    this.#captureScroll();
    const listKey = target.dataset.list;
    const id = target.dataset.id;
    const idxAttr = target.dataset.index;
    if (!listKey) return;
    if (listKey === "backgrounds") {
      return this.#saveBackgrounds(rows => {
        const index = rows.findIndex(row => row.id === id);
        if (index < 0) return false;
        rows.splice(index, 1);
      });
    }
    if (listKey === "attachedDisciplines") {
      if (!id || !await foundry.applications.api.DialogV2.confirm({
        window: { title: "Excluir árvore inteira?" },
        content: "<p>Todos os poderes e anotações desta disciplina serão removidos.</p>",
        rejectClose: false
      })) return;
      const entries = this.#getMergedData().attachedDisciplines;
      if (!entries.some(d => d.id === id)) return;
      return this.document.setFlag(MODULE_ID, "data.attachedDisciplines", entries.filter(d => d.id !== id));
    }

    const data = this.#getMergedData();
    const currentList = Array.isArray(data[listKey]) ? [...data[listKey]] : [];

    let nextList = currentList;
    if (id) {
      nextList = currentList.filter(entry => entry?.id !== id);
    }
    if (nextList.length === currentList.length && idxAttr !== undefined && idxAttr !== "") {
      const idx = Number(idxAttr);
      if (Number.isInteger(idx) && idx >= 0 && idx < currentList.length) {
        nextList = currentList.filter((_, i) => i !== idx);
      }
    }

    // Limpa a chave antes de gravar o novo array para evitar que o Foundry mescle índices antigos
    await this.document.unsetFlag(MODULE_ID, `data.${listKey}`);
    await this.document.setFlag(MODULE_ID, `data.${listKey}`, nextList);
  }
}





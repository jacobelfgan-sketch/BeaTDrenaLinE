(() => {
  const KEY = "BEATDRENALINE_MASTER_BUILDER_V5";
  const TAB_KEY = "BEATDRENALINE_ACTIVE_TAB";
  const BLOCK_KEY = "BEATDRENALINE_ACTIVE_BLOCK_IDX";
  const RESET_FLAG = "BEATDRENALINE_JUST_RESET_17";
  const FLOW = [
    "Intro", "Verse 1", "Bridge 1", "Solo 1", "Transisi 1", "Chorus 1",
    "Verse 2", "Bridge 2", "Solo 2", "Transisi 2", "Chorus 2",
    "Verse 3", "Bridge 3", "Solo 3", "Transisi 3", "Chorus 3", "Outro"
  ];

  let resetting = false;

  const getActiveIdx = () => {
    const active = document.querySelector("#block-order .order-pill.active");
    const m = active && (active.textContent || "").trim().match(/^(\d+)\./);
    return m ? Math.max(0, Math.min(16, Number(m[1]) - 1)) : 0;
  };

  const makeBlock = (name, prev = {}) => {
    const isEdge = name === "Intro" || name === "Outro";
    const fields = {};
    if (prev && prev.fields && typeof prev.fields === "object") {
      Object.keys(prev.fields).forEach((k) => { fields[k] = "None"; });
    }
    return {
      v1: isEdge ? "No Vocal" : "Gritty Vocals",
      v2: "None",
      v3: "None",
      mumble: isEdge ? "Humming" : "None",
      fields,
      direction: "",
      linesCount: 4,
      lyrics: "",
      targetLang: (prev && prev.targetLang) || "English",
      translation: ""
    };
  };

  const setToast = (msg) => {
    const t = document.getElementById("toast-lyrics");
    if (t) {
      t.textContent = msg;
      t.style.color = "#22c55e";
    }
  };

  const applyDomReset = (all, targetIdx) => {
    const ids = all
      ? ["b-lyrics", "b-trans", "b-dir", "b-chord", "out-all-lyrics", "out-block"]
      : ["b-lyrics", "b-trans", "b-dir", "b-chord"];
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.value = "";
    });
    if (all) {
      document.querySelectorAll("#block-fields select").forEach((s) => { s.value = "None"; });
    }
    const pills = document.querySelectorAll("#block-order .order-pill");
    if (pills[targetIdx]) {
      pills.forEach((p, i) => p.classList.toggle("active", i === targetIdx));
    }
    const titleEl = document.getElementById("active-block-title");
    if (titleEl) titleEl.textContent = `${targetIdx + 1}. ${FLOW[targetIdx]}`;
  };

  const placeButtons = () => {
    const globalBtn = document.getElementById("btn-reset-lyrics");
    const activeBtn = document.getElementById("btn-reset-active-block");
    if (globalBtn && activeBtn && globalBtn.parentElement && globalBtn.nextElementSibling !== activeBtn) {
      activeBtn.className = "btn ghost";
      globalBtn.insertAdjacentElement("afterend", activeBtn);
    }
  };

  const hardReload = () => {
    const url = new URL(location.href);
    url.searchParams.set("r", String(Date.now()).slice(-6));
    location.replace(url.toString());
  };

  document.addEventListener("click", (e) => {
    const globalBtn = e.target.closest("#btn-reset-lyrics");
    if (globalBtn) {
      e.preventDefault();
      e.stopImmediatePropagation();
      if (resetting) return;
      resetting = true;

      let parsed = {};
      try { parsed = JSON.parse(localStorage.getItem(KEY) || "{}"); } catch (_) {}
      const oldBlocks = (parsed && parsed.blocks) || {};
      const nextBlocks = {};
      FLOW.forEach((name) => { nextBlocks[name] = makeBlock(name, oldBlocks[name]); });

      parsed.blocks = nextBlocks;
      try {
        localStorage.removeItem(KEY);
        localStorage.setItem(KEY, JSON.stringify(parsed));
        sessionStorage.setItem(TAB_KEY, "lyrics");
        sessionStorage.setItem(BLOCK_KEY, "0");
        sessionStorage.setItem(RESET_FLAG, "1");
      } catch (_) {}

      applyDomReset(true, 0);
      setToast("17 blok direset");
      setTimeout(hardReload, 120);
      return;
    }

    const activeBtn = e.target.closest("#btn-reset-active-block");
    if (activeBtn) {
      e.preventDefault();
      e.stopImmediatePropagation();
      if (resetting) return;
      resetting = true;

      const idx = getActiveIdx();
      const name = FLOW[idx];

      let parsed = {};
      try { parsed = JSON.parse(localStorage.getItem(KEY) || "{}"); } catch (_) {}
      const nextBlocks = Object.assign({}, (parsed && parsed.blocks) || {});
      nextBlocks[name] = makeBlock(name, nextBlocks[name]);
      parsed.blocks = nextBlocks;

      try {
        localStorage.removeItem(KEY);
        localStorage.setItem(KEY, JSON.stringify(parsed));
        sessionStorage.setItem(TAB_KEY, "lyrics");
        sessionStorage.setItem(BLOCK_KEY, String(idx));
      } catch (_) {}

      applyDomReset(false, idx);
      setToast(`Blok ${idx + 1} (${name}) direset`);
      setTimeout(hardReload, 120);
    }
  }, true);

  const boot = () => {
    placeButtons();
    let justReset = false;
    try {
      justReset = sessionStorage.getItem(RESET_FLAG) === "1";
      if (justReset) sessionStorage.removeItem(RESET_FLAG);
    } catch (_) {}

    if (justReset) {
      applyDomReset(true, 0);
      setToast("17 blok direset");
    }
  };

  boot();
  setTimeout(boot, 180);
})();
(() => { const b = document.getElementById("btn-reset-lyrics"); if (b) b.remove(); })();
(() => {
  const genres = ["Arabic Traditional", "Arabic Maqam", "Arabic Folk"];
  const inject = () => {
    const headings = [...document.querySelectorAll("h1,h2,h3,h4,div,span,label")];
    const hdr = headings.find((el) => el.children.length === 0 && /^\s*1\.\s*Main Genre\s*$/i.test(el.textContent || ""));
    const box = hdr?.parentElement?.querySelector("div:last-child") || hdr?.nextElementSibling;
    if (!box) return;
    const sampleBtn = box.querySelector("button");
    genres.forEach((g) => {
      const exists = [...box.querySelectorAll("button")].some((b) => (b.textContent || "").trim() === g);
      if (exists) return;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.textContent = g;
      if (sampleBtn) btn.className = sampleBtn.className;
      btn.addEventListener("click", () => {
        if (sampleBtn) sampleBtn.click();
        const target = document.querySelector("#style-main-genre, [name='mainGenre'], [data-genre]");
        if (target && "value" in target) {
          target.value = g;
          target.dispatchEvent(new Event("change", { bubbles: true }));
        }
        btn.setAttribute("aria-pressed", "true");
      });
      box.appendChild(btn);
    });
  };
  inject();
  const obs = new MutationObserver(inject);
  obs.observe(document.body, { childList: true, subtree: true });
  setTimeout(() => obs.disconnect(), 8000);
})();

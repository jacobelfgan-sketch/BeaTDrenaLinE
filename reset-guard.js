(() => {
  const KEY = "BEATDRENALINE_MASTER_BUILDER_V5";
  const TAB_KEY = "BEATDRENALINE_ACTIVE_TAB";
  const BLOCK_KEY = "BEATDRENALINE_ACTIVE_BLOCK_IDX";
  const FLOW = [
    "Intro", "Verse 1", "Bridge 1", "Solo 1", "Transisi 1", "Chorus 1",
    "Verse 2", "Bridge 2", "Solo 2", "Transisi 2", "Chorus 2",
    "Verse 3", "Bridge 3", "Solo 3", "Transisi 3", "Chorus 3", "Outro"
  ];

  let armedAll = false;
  let armedTimer = null;
  let busy = false;

  const getActiveIdx = () => {
    const active = document.querySelector("#block-order .order-pill.active");
    const m = active && (active.textContent || "").trim().match(/^(\d+)\./);
    return m ? Math.max(0, Math.min(16, Number(m[1]) - 1)) : 0;
  };

  const makeBlock = (name, prev = {}) => {
    const isEdge = name === "Intro" || name === "Outro";
    const fields = {};
    if (prev.fields && typeof prev.fields === "object") {
      Object.keys(prev.fields).forEach((k) => { fields[k] = "None"; });
    }
    return {
      v1: isEdge ? "No Vocal" : "Gritty Vocals",
      v2: "None",
      v3: "None",
      mumble: isEdge ? "Humming" : "None",
      fields,
      chord: "",
      direction: "",
      linesCount: 4,
      lyrics: "",
      targetLang: prev.targetLang || "English",
      translation: ""
    };
  };

  const setView = (tab, idx) => {
    try {
      sessionStorage.setItem(TAB_KEY, tab);
      sessionStorage.setItem(BLOCK_KEY, String(idx));
    } catch (_) {}
    document.querySelectorAll(".tab").forEach((t) => {
      t.classList.toggle("active", t.dataset.cart === tab);
    });
    ["title", "style", "lyrics"].forEach((k) => {
      const sec = document.getElementById("cart-" + k);
      if (sec) sec.classList.toggle("hidden", k !== tab);
    });
    const pills = document.querySelectorAll("#block-order .order-pill");
    if (pills[idx] && getActiveIdx() !== idx) pills[idx].click();
  };

  const clearInputs = (all) => {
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
  };

  const commitStateAndReload = (nextBlocks, targetIdx, toastMsg) => {
    if (busy) return;
    busy = true;

    let parsed = {};
    try { parsed = JSON.parse(localStorage.getItem(KEY) || "{}"); } catch (_) {}
    parsed.blocks = nextBlocks;

    try {
      localStorage.setItem(KEY, JSON.stringify(parsed));
      sessionStorage.setItem(TAB_KEY, "lyrics");
      sessionStorage.setItem(BLOCK_KEY, String(targetIdx));
    } catch (_) {}

    const toast = document.getElementById("toast-lyrics");
    if (toast) toast.textContent = toastMsg;

    setTimeout(() => location.reload(), 180);
  };

  const placeButtons = () => {
    const globalBtn = document.getElementById("btn-reset-lyrics");
    const activeBtn = document.getElementById("btn-reset-active-block");
    if (globalBtn && activeBtn && globalBtn.parentElement && globalBtn.nextElementSibling !== activeBtn) {
      activeBtn.className = "btn ghost";
      globalBtn.insertAdjacentElement("afterend", activeBtn);
    }
  };

  document.addEventListener("click", (e) => {
    const tab = e.target.closest(".tab");
    if (tab && tab.dataset.cart) {
      try { sessionStorage.setItem(TAB_KEY, tab.dataset.cart); } catch (_) {}
    }

    const pill = e.target.closest("#block-order .order-pill");
    if (pill) {
      const m = (pill.textContent || "").trim().match(/^(\d+)\./);
      if (m) {
        try { sessionStorage.setItem(BLOCK_KEY, String(Number(m[1]) - 1)); } catch (_) {}
      }
    }

    const globalBtn = e.target.closest("#btn-reset-lyrics");
    if (globalBtn) {
      e.preventDefault();
      e.stopImmediatePropagation();

      if (!armedAll) {
        armedAll = true;
        const orig = globalBtn.textContent || "Reset 17 Blok";
        globalBtn.textContent = "Tap Lagi: Reset 17";
        const toast = document.getElementById("toast-lyrics");
        if (toast) toast.textContent = "Tap Reset 17 Blok sekali lagi untuk konfirmasi";
        clearTimeout(armedTimer);
        armedTimer = setTimeout(() => {
          armedAll = false;
          globalBtn.textContent = orig;
        }, 4000);
        return;
      }

      armedAll = false;
      clearTimeout(armedTimer);

      let parsed = {};
      try { parsed = JSON.parse(localStorage.getItem(KEY) || "{}"); } catch (_) {}
      const oldBlocks = parsed.blocks || {};
      const nextBlocks = {};
      FLOW.forEach((name) => { nextBlocks[name] = makeBlock(name, oldBlocks[name]); });

      clearInputs(true);
      commitStateAndReload(nextBlocks, 0, "17 blok direset");
      return;
    }

    const activeBtn = e.target.closest("#btn-reset-active-block");
    if (activeBtn) {
      e.preventDefault();
      e.stopImmediatePropagation();

      const idx = getActiveIdx();
      const name = FLOW[idx];

      let parsed = {};
      try { parsed = JSON.parse(localStorage.getItem(KEY) || "{}"); } catch (_) {}
      const nextBlocks = Object.assign({}, parsed.blocks || {});
      nextBlocks[name] = makeBlock(name, nextBlocks[name]);

      clearInputs(false);
      commitStateAndReload(nextBlocks, idx, `Blok ${idx + 1} (${name}) direset`);
    }
  }, true);

  const boot = () => {
    placeButtons();
    let tab = null;
    let idx = null;
    try {
      tab = sessionStorage.getItem(TAB_KEY);
      idx = sessionStorage.getItem(BLOCK_KEY);
    } catch (_) {}
    if (tab && ["title", "style", "lyrics"].includes(tab)) {
      const parsedIdx = idx === null ? 0 : Math.max(0, Math.min(16, Number(idx) || 0));
      setView(tab, parsedIdx);
    }
  };

  boot();
  setTimeout(boot, 160);
})();

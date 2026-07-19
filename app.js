const STORAGE_KEY = "viewerGamesStateV1";

const defaultState = {
  title: "Viewer Games",
  districtCount: 12,
  playersPerDistrict: 2,
  phase: "Roster Reveal",
  currentScreen: "title",
  currentEvent: "",
  eventType: "neutral",
  players: [],
  autoMode: false,
  autoDelay: 5000,
  autoEliminationRate: 0.25,
  autoShowFallen: true,
  autoStopAtVictor: true,
  lastEventWasElimination: false
};

let state = loadState();

const els = {
  title: document.getElementById("gameTitleInput"),
  districtCount: document.getElementById("districtCountSelect"),
  playersPerDistrict: document.getElementById("playersPerDistrictSelect"),
  phase: document.getElementById("phaseSelect"),
  rosterEditor: document.getElementById("rosterEditor"),
  rosterSummary: document.getElementById("rosterSummary"),
  aliveCounter: document.getElementById("aliveCounter"),
  eventText: document.getElementById("eventTextInput"),
  eventType: document.getElementById("eventTypeSelect"),
  eliminatePlayer: document.getElementById("eliminatePlayerSelect"),
  manualPlayer: document.getElementById("manualPlayerSelect"),
  manualStatus: document.getElementById("manualStatusSelect"),
  autoDelay: document.getElementById("autoDelaySelect"),
  autoEliminationRate: document.getElementById("autoEliminationRateSelect"),
  autoFallenScreen: document.getElementById("autoFallenScreenSelect"),
  autoStopAtVictor: document.getElementById("autoStopAtVictorSelect"),
  autoModeStatus: document.getElementById("autoModeStatus"),
  saveFileName: document.getElementById("saveFileNameInput"),
  loadSaveFile: document.getElementById("loadSaveFileInput"),
  saveStatus: document.getElementById("saveStatus")
};

let autoTimer = null;

function sanitizeFileName(value) {
  const cleaned = String(value || "viewer-games-save")
    .trim()
    .replace(/[<>:"/\\|?*\x00-\x1F]/g, "-")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^\.+|\.+$/g, "");

  return cleaned || "viewer-games-save";
}

function setSaveStatus(message, isSuccess = true) {
  if (!els?.saveStatus) return;
  els.saveStatus.textContent = message;
  els.saveStatus.className = isSuccess ? "status-pill green" : "status-pill";
}

function createSavePackage() {
  return {
    format: "viewer-games-save",
    version: 2,
    exportedAt: new Date().toISOString(),
    game: structuredClone(state)
  };
}

function validateImportedSave(data) {
  if (!data || typeof data !== "object") {
    throw new Error("The selected file is not a valid Viewer Games save.");
  }

  const importedState =
    data.format === "viewer-games-save" && data.game
      ? data.game
      : data;

  if (!importedState || typeof importedState !== "object") {
    throw new Error("The save file does not contain game data.");
  }

  if (!Array.isArray(importedState.players)) {
    throw new Error("The save file is missing its player roster.");
  }

  return {
    ...structuredClone(defaultState),
    ...importedState,
    players: importedState.players.map((player, index) => ({
      id: player.id || crypto.randomUUID(),
      name: String(player.name || `Viewer ${index + 1}`),
      district: Number(player.district) || 1,
      avatarIndex: index + 1,
      status: ["alive", "injured", "eliminated", "victor"].includes(player.status)
        ? player.status
        : "alive"
    })),
    autoMode: false
  };
}

function exportSaveFile() {
  syncAutoSettings();
  state.title = els.title.value.trim() || "Viewer Games";
  state.phase = els.phase.value;
  saveState();

  const packageData = createSavePackage();
  const blob = new Blob(
    [JSON.stringify(packageData, null, 2)],
    { type: "application/json" }
  );

  const fileName = `${sanitizeFileName(els.saveFileName.value)}.json`;
  const downloadUrl = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = downloadUrl;
  anchor.download = fileName;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(downloadUrl);

  setSaveStatus(`Downloaded ${fileName}`);
}

async function importSaveFile() {
  const file = els.loadSaveFile.files?.[0];

  if (!file) {
    alert("Choose a JSON save file first.");
    return;
  }

  try {
    const text = await file.text();
    const data = JSON.parse(text);

    clearTimeout(autoTimer);
    autoTimer = null;
    state = validateImportedSave(data);

    saveState();
    render();
    setSaveStatus(`Loaded ${file.name}`);
    alert("Your Viewer Games save was loaded successfully.");
  } catch (error) {
    console.error(error);
    setSaveStatus("Save could not be loaded", false);
    alert(error.message || "The selected save file could not be loaded.");
  }
}

function saveToBrowserNow() {
  syncAutoSettings();
  state.title = els.title.value.trim() || "Viewer Games";
  state.phase = els.phase.value;
  saveState();
  setSaveStatus(`Saved in browser at ${new Date().toLocaleTimeString()}`);
}

function newGameKeepRoster() {
  if (!confirm("Start a new game while keeping the current roster and districts?")) {
    return;
  }

  clearTimeout(autoTimer);
  autoTimer = null;

  state.players = state.players.map(player => ({
    ...player,
    status: "alive"
  }));
  state.currentEvent = "";
  state.eventType = "neutral";
  state.phase = "Roster Reveal";
  state.currentScreen = "roster";
  state.autoMode = false;
  state.lastEventWasElimination = false;

  saveState();
  render();
  setSaveStatus("New game created with the same roster");
}

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));

    if (!saved) {
      return structuredClone(defaultState);
    }

    const loaded = {
      ...structuredClone(defaultState),
      ...saved
    };

    loaded.players = Array.isArray(saved.players)
      ? saved.players.map((player, index) => ({
          ...player,
          avatarIndex: index + 1
        }))
      : [];

    return loaded;
  } catch {
    return structuredClone(defaultState);
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  window.dispatchEvent(new StorageEvent("storage", { key: STORAGE_KEY, newValue: JSON.stringify(state) }));
}

function ensureRoster(force = false) {
  const needed = state.districtCount * state.playersPerDistrict;

  if (!force && state.players.length === needed) {
    state.players.forEach((player, index) => {
      player.avatarIndex = index + 1;
    });
    saveState();
    return;
  }

  const old = [...state.players];
  state.players = [];

  for (let d = 1; d <= state.districtCount; d++) {
    for (let p = 1; p <= state.playersPerDistrict; p++) {
      const index = (d - 1) * state.playersPerDistrict + (p - 1);
      const previous = old[index];
      state.players.push(previous || {
        id: crypto.randomUUID(),
        name: `Viewer ${index + 1}`,
        district: d,
        avatarIndex: index + 1,
        status: "alive"
      });
      state.players[state.players.length - 1].district = d;
      state.players[state.players.length - 1].avatarIndex = index + 1;
    }
  }
}

function render() {
  state.players.forEach((player, index) => {
    player.avatarIndex = index + 1;
  });

  els.title.value = state.title;
  els.districtCount.value = String(state.districtCount);
  els.playersPerDistrict.value = String(state.playersPerDistrict);
  els.phase.value = state.phase;
  els.eventText.value = state.currentEvent || "";
  els.eventType.value = state.eventType || "neutral";
  els.autoDelay.value = String(state.autoDelay || 5000);
  els.autoEliminationRate.value = String(state.autoEliminationRate ?? 0.25);
  els.autoFallenScreen.value = state.autoShowFallen === false ? "no" : "yes";
  els.autoStopAtVictor.value = state.autoStopAtVictor === false ? "no" : "yes";
  els.autoModeStatus.textContent = state.autoMode ? "Running" : "Stopped";
  els.autoModeStatus.className = state.autoMode ? "status-pill green" : "status-pill";

  if (!els.saveFileName.value.trim()) {
    els.saveFileName.value = sanitizeFileName(state.title || "viewer-games-save");
  }

  renderRosterEditor();
  renderPlayerSelects();
  updateCounters();
}

function renderRosterEditor() {
  els.rosterEditor.innerHTML = "";

  for (let district = 1; district <= state.districtCount; district++) {
    const card = document.createElement("div");
    card.className = "district-editor";
    card.innerHTML = `<h3>District ${district}</h3>`;

    state.players
      .filter(player => player.district === district)
      .forEach(player => {
        const row = document.createElement("div");
        row.className = "player-row";
        const avatarNumber = state.players.indexOf(player) + 1;
        player.avatarIndex = avatarNumber;
        row.innerHTML = `
          <img
            class="roster-avatar-preview"
            src="assets/avatars/avatar-${String(avatarNumber).padStart(2, "0")}.png"
            alt="Built-in chibi avatar ${avatarNumber}"
          />
          <input
            type="text"
            value="${escapeHtml(player.name)}"
            data-field="name"
            data-id="${player.id}"
            maxlength="24"
            aria-label="Viewer name"
          />
        `;
        card.appendChild(row);
      });

    els.rosterEditor.appendChild(card);
  }

  els.rosterEditor.querySelectorAll("input").forEach(input => {
    input.addEventListener("input", event => {
      const player = state.players.find(p => p.id === event.target.dataset.id);
      if (!player) return;
      player[event.target.dataset.field] = event.target.value;
      saveState();
      renderPlayerSelects();
      updateCounters();
    });
  });
}

function renderPlayerSelects() {
  const alivePlayers = state.players.filter(p => p.status !== "eliminated");
  const options = state.players.map(p =>
    `<option value="${p.id}">${escapeHtml(p.name)} — District ${p.district} (${p.status})</option>`
  ).join("");

  els.manualPlayer.innerHTML = options || `<option value="">No players</option>`;
  els.eliminatePlayer.innerHTML =
    `<option value="">No elimination</option>` +
    alivePlayers.map(p => `<option value="${p.id}">${escapeHtml(p.name)} — District ${p.district}</option>`).join("");
}

function updateCounters() {
  const alive = state.players.filter(p => ["alive", "injured", "victor"].includes(p.status)).length;
  els.rosterSummary.textContent = `${state.players.length} players`;
  els.aliveCounter.textContent = `${alive} alive`;
}

function randomAlive(excludeId = null) {
  const pool = state.players.filter(p => p.status !== "eliminated" && p.id !== excludeId);
  return pool[Math.floor(Math.random() * pool.length)];
}

function getActivePlayers() {
  return state.players.filter(p => p.status !== "eliminated");
}

function pickRandom(list) {
  return list[Math.floor(Math.random() * list.length)];
}

function setGeneratedEvent(text, type = "neutral", eliminateId = "") {
  els.eventText.value = text;
  els.eventType.value = type;
  els.eliminatePlayer.value = eliminateId;
}

function generateNeutralEvent() {
  const a = randomAlive();
  if (!a) {
    setGeneratedEvent("No active viewers remain.", "neutral");
    return;
  }

  const b = randomAlive(a.id);
  const events = [
    `${a.name} discovers a hidden supply cache beneath a fallen tree.`,
    `${a.name} hears footsteps nearby and quietly changes direction.`,
    `${a.name} receives a small sponsor package containing food and water.`,
    `${a.name} finds shelter just before the weather turns dangerous.`,
    `${a.name} climbs to higher ground to scout the arena.`,
    `${a.name} avoids a trap moments before it is triggered.`,
    ...(b ? [
      `${a.name} and ${b.name} form a temporary alliance.`,
      `${a.name} steals a supply bag while ${b.name} is distracted.`,
      `${a.name} warns ${b.name} about danger approaching from the east.`,
      `${a.name} and ${b.name} race toward the same abandoned shelter.`,
      `${a.name} follows ${b.name} through the forest without being noticed.`
    ] : [])
  ];

  setGeneratedEvent(pickRandom(events), "neutral");
}

function generateDangerEvent() {
  const a = randomAlive();
  if (!a) {
    setGeneratedEvent("No active viewers remain.", "danger");
    return;
  }

  const b = randomAlive(a.id);
  const events = [
    `${a.name} is caught in a sudden arena fire and barely escapes.`,
    `${a.name} triggers a hidden trap but manages to break free.`,
    `${a.name} is chased through the forest by an arena creature.`,
    `${a.name} loses their supplies while fleeing from a collapsing shelter.`,
    `${a.name} is injured by falling debris during an arena earthquake.`,
    `${a.name} becomes surrounded by poisonous fog and searches for a safe route.`,
    ...(b ? [
      `${a.name} and ${b.name} are forced to run when the ground begins collapsing beneath them.`,
      `${a.name} attacks ${b.name}, but both viewers escape before either is eliminated.`,
      `${a.name} and ${b.name} become trapped on opposite sides of a spreading fire.`,
      `${a.name} steals from ${b.name}, starting a dangerous chase through the arena.`
    ] : [])
  ];

  setGeneratedEvent(pickRandom(events), "danger");
}

function generateEliminationEvent() {
  const active = getActivePlayers();

  if (active.length < 2) {
    if (active.length === 1) {
      const winner = active[0];
      setGeneratedEvent(`${winner.name} is the last viewer standing and becomes the Viewer Games Victor!`, "victory");
    } else {
      setGeneratedEvent("No active viewers remain.", "elimination");
    }
    return;
  }

  const eliminated = pickRandom(active);
  const opponentPool = active.filter(p => p.id !== eliminated.id);
  const survivor = pickRandom(opponentPool);

  const events = [
    `${survivor.name} defeats ${eliminated.name} after a tense fight near the supply grounds.`,
    `${eliminated.name} is unable to escape an arena trap and is eliminated from the Viewer Games.`,
    `${survivor.name} ambushes ${eliminated.name} while they search for supplies.`,
    `${eliminated.name} is caught outside shelter during a deadly arena event and is eliminated.`,
    `${survivor.name} wins a struggle over a supply crate, eliminating ${eliminated.name}.`,
    `${eliminated.name} is cornered by an arena creature and does not make it out.`,
    `${survivor.name} tracks ${eliminated.name} through the forest and eliminates them.`,
    `${eliminated.name} falls during a dangerous arena collapse and is eliminated.`
  ];

  setGeneratedEvent(pickRandom(events), "elimination", eliminated.id);
}

function generateEvent(eliminationRate = 0.25) {
  const activeCount = getActivePlayers().length;

  if (activeCount <= 1) {
    generateEliminationEvent();
    return;
  }

  const rate = Math.min(0.9, Math.max(0, Number(eliminationRate) || 0.25));
  const dangerRate = Math.min(0.35, (1 - rate) * 0.35);
  const roll = Math.random();

  if (roll < rate) {
    generateEliminationEvent();
  } else if (roll < rate + dangerRate) {
    generateDangerEvent();
  } else {
    generateNeutralEvent();
  }
}

function revealEvent() {
  const text = els.eventText.value.trim();
  if (!text) {
    alert("Enter or generate an event first.");
    return;
  }

  const eliminateId = els.eliminatePlayer.value;
  state.lastEventWasElimination = Boolean(eliminateId);

  if (eliminateId) {
    const player = state.players.find(p => p.id === eliminateId);
    if (player) player.status = "eliminated";

    const remaining = state.players.filter(p => p.status !== "eliminated");
    if (remaining.length === 1) {
      remaining[0].status = "victor";
    }
  }

  state.currentEvent = text;
  state.eventType = els.eventType.value;
  state.phase = els.phase.value;
  state.currentScreen = "event";
  saveState();
  render();
}

function setScreen(screen) {
  state.currentScreen = screen;
  saveState();
}

function syncAutoSettings() {
  state.autoDelay = Number(els.autoDelay.value) || 5000;
  state.autoEliminationRate = Number(els.autoEliminationRate.value) || 0.25;
  state.autoShowFallen = els.autoFallenScreen.value === "yes";
  state.autoStopAtVictor = els.autoStopAtVictor.value === "yes";
}

function runAutomaticEvent() {
  syncAutoSettings();

  const active = getActivePlayers();

  if (active.length === 0) {
    stopAutoMode();
    return;
  }

  if (active.length === 1) {
    const winner = active[0];
    winner.status = "victor";
    state.currentEvent = `${winner.name} is the last viewer standing and becomes the Viewer Games Victor!`;
    state.eventType = "victory";
    state.phase = "Finale";
    state.currentScreen = "victor";
    saveState();
    render();

    if (state.autoStopAtVictor) stopAutoMode();
    return;
  }

  generateEvent(state.autoEliminationRate);

  const generatedText = els.eventText.value.trim();
  const generatedType = els.eventType.value;
  const eliminateId = els.eliminatePlayer.value;

  if (!generatedText) return;

  state.lastEventWasElimination = Boolean(eliminateId);

  if (eliminateId) {
    const eliminated = state.players.find(p => p.id === eliminateId);
    if (eliminated) eliminated.status = "eliminated";
  }

  const remaining = getActivePlayers();

  if (remaining.length === 1) {
    remaining[0].status = "victor";
  }

  state.currentEvent = generatedText;
  state.eventType = generatedType;
  state.phase =
    generatedType === "elimination" ? "Elimination" :
    generatedType === "danger" ? "Arena Danger" :
    generatedType === "sponsor" ? "Sponsor Event" :
    generatedType === "victory" ? "Finale" :
    "Arena Event";
  state.currentScreen = "event";

  saveState();
  render();

  if (remaining.length === 1) {
    const winner = remaining[0];

    window.setTimeout(() => {
      state.currentEvent = `${winner.name} is the last viewer standing and becomes the Viewer Games Victor!`;
      state.eventType = "victory";
      state.phase = "Finale";
      state.currentScreen = "victor";
      saveState();
      render();

      if (state.autoStopAtVictor) stopAutoMode();
    }, Math.max(1500, Math.min(state.autoDelay * 0.65, 5000)));

    return;
  }

  if (state.lastEventWasElimination && state.autoShowFallen) {
    window.setTimeout(() => {
      if (!state.autoMode) return;
      state.currentScreen = "fallen";
      saveState();
    }, Math.max(1200, Math.min(state.autoDelay * 0.55, 4000)));
  }
}

function scheduleNextAutoEvent() {
  clearTimeout(autoTimer);
  if (!state.autoMode) return;

  autoTimer = window.setTimeout(() => {
    runAutomaticEvent();
    scheduleNextAutoEvent();
  }, state.autoDelay || 5000);
}

function startAutoMode() {
  syncAutoSettings();
  state.autoMode = true;
  saveState();
  render();

  runAutomaticEvent();
  scheduleNextAutoEvent();
}

function stopAutoMode() {
  state.autoMode = false;
  clearTimeout(autoTimer);
  autoTimer = null;
  saveState();
  render();
}

function pauseAutoMode() {
  stopAutoMode();
}

function applyManualStatus() {
  const player = state.players.find(p => p.id === els.manualPlayer.value);
  if (!player) return;

  if (els.manualStatus.value === "victor") {
    state.players.forEach(p => {
      if (p.id !== player.id && p.status !== "eliminated") p.status = "eliminated";
    });
  }

  player.status = els.manualStatus.value;
  if (player.status === "victor") state.currentScreen = "victor";
  saveState();
  render();
}

document.getElementById("buildRosterBtn").addEventListener("click", () => {
  state.title = els.title.value.trim() || "Viewer Games";
  state.districtCount = Number(els.districtCount.value);
  state.playersPerDistrict = Number(els.playersPerDistrict.value);
  ensureRoster(true);
  saveState();
  render();
});

document.getElementById("saveSetupBtn").addEventListener("click", () => {
  state.title = els.title.value.trim() || "Viewer Games";
  state.phase = els.phase.value;
  saveState();
  alert("Setup saved.");
});

document.getElementById("generateEventBtn").addEventListener("click", generateEvent);
document.getElementById("generateDangerBtn").addEventListener("click", generateDangerEvent);
document.getElementById("generateEliminationBtn").addEventListener("click", generateEliminationEvent);
document.getElementById("revealEventBtn").addEventListener("click", revealEvent);

document.getElementById("clearEventBtn").addEventListener("click", () => {
  state.currentEvent = "";
  state.currentScreen = "title";
  saveState();
  render();
});

document.getElementById("applyStatusBtn").addEventListener("click", applyManualStatus);
document.getElementById("startAutoModeBtn").addEventListener("click", startAutoMode);
document.getElementById("pauseAutoModeBtn").addEventListener("click", pauseAutoMode);
document.getElementById("runOneAutoEventBtn").addEventListener("click", () => {
  syncAutoSettings();
  runAutomaticEvent();
});
document.getElementById("exportSaveBtn").addEventListener("click", exportSaveFile);
document.getElementById("importSaveBtn").addEventListener("click", importSaveFile);
document.getElementById("saveBrowserBtn").addEventListener("click", saveToBrowserNow);
document.getElementById("newGameKeepRosterBtn").addEventListener("click", newGameKeepRoster);

document.querySelectorAll(".screen-btn").forEach(button => {
  button.addEventListener("click", () => setScreen(button.dataset.screen));
});

document.getElementById("openOverlayBtn").addEventListener("click", () => {
  window.open("overlay.html", "viewerGamesOverlay", "width=1280,height=720");
});

document.getElementById("resetGameBtn").addEventListener("click", () => {
  if (!confirm("Reset the entire game and roster?")) return;
  clearTimeout(autoTimer);
  autoTimer = null;
  state = structuredClone(defaultState);
  ensureRoster(true);
  saveState();
  render();
});

function escapeHtml(value = "") {
  return value.replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  }[char]));
}

ensureRoster();
saveState();
render();

if (state.autoMode) {
  scheduleNextAutoEvent();
}

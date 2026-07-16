const STORAGE_KEY = "viewerGamesStateV1";

function getState() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
  } catch {
    return {};
  }
}

function initials(name = "?") {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map(part => part[0]?.toUpperCase())
    .join("") || "?";
}

function statusLabel(status) {
  return {
    alive: "Alive",
    injured: "Injured",
    eliminated: "Eliminated",
    victor: "Victor"
  }[status] || "Alive";
}

function avatarMarkup(player, className = "avatar") {
  if (player.avatar) {
    return `<div class="${className}" style="background-image:url('${player.avatar.replace(/'/g, "%27")}');background-size:cover;background-position:center;"></div>`;
  }
  return `<div class="${className}">${initials(player.name)}</div>`;
}

function renderOverlay() {
  const state = getState();
  const players = state.players || [];
  const alivePlayers = players.filter(p => ["alive", "injured", "victor"].includes(p.status));
  const fallen = players.filter(p => p.status === "eliminated");
  const victor = players.find(p => p.status === "victor");

  document.getElementById("overlayGameTitle").textContent = state.title || "Viewer Games";
  document.getElementById("rosterGameTitle").textContent = state.title || "Viewer Games";
  document.getElementById("rosterAliveCount").textContent = `${alivePlayers.length} alive`;
  document.getElementById("eventRemainingCount").textContent = `${alivePlayers.length} viewers remain`;
  document.getElementById("overlayPhase").textContent = state.phase || "Arena Event";
  document.getElementById("overlayEventText").textContent = state.currentEvent || "Waiting for the next event...";

  const eventCard = document.getElementById("overlayEventCard");
  eventCard.className = `overlay-event-card ${state.eventType || "neutral"}`;
  document.getElementById("overlayEventIcon").textContent = ({
    neutral: "◆",
    supply: "▣",
    danger: "⚠",
    elimination: "✦",
    sponsor: "✧",
    victory: "♛"
  })[state.eventType] || "◆";

  const rosterGrid = document.getElementById("overlayRosterGrid");
  rosterGrid.innerHTML = "";

  const districtCount = state.districtCount || 12;
  for (let district = 1; district <= districtCount; district++) {
    const districtPlayers = players.filter(p => p.district === district);
    const card = document.createElement("div");
    card.className = "overlay-district";
    card.innerHTML = `<h3>District ${district}</h3>` + districtPlayers.map(player => `
      <div class="overlay-player ${player.status}">
        ${avatarMarkup(player)}
        <div class="player-copy">
          <strong>${escapeHtml(player.name)}</strong>
          <span>${statusLabel(player.status)}</span>
        </div>
      </div>
    `).join("");
    rosterGrid.appendChild(card);
  }

  document.getElementById("fallenGrid").innerHTML = fallen.length
    ? fallen.map(player => `
      <div class="fallen-card">
        ${avatarMarkup(player)}
        <strong>${escapeHtml(player.name)}</strong>
        <p>District ${player.district}</p>
      </div>
    `).join("")
    : `<div class="fallen-card"><strong>No fallen viewers yet.</strong></div>`;

  document.getElementById("remainingNumber").textContent = alivePlayers.length;
  document.getElementById("remainingNames").textContent =
    alivePlayers.map(p => p.name).join(" • ") || "No active viewers remain.";

  document.getElementById("victorName").textContent = victor?.name || "No Victor Selected";
  document.getElementById("victorDistrict").textContent = victor ? `District ${victor.district}` : "District —";
  const victorAvatar = document.getElementById("victorAvatar");
  victorAvatar.textContent = victor ? initials(victor.name) : "?";
  victorAvatar.style.backgroundImage = victor?.avatar ? `url('${victor.avatar.replace(/'/g, "%27")}')` : "";
  victorAvatar.style.backgroundSize = "cover";
  victorAvatar.style.backgroundPosition = "center";

  document.querySelectorAll(".overlay-screen").forEach(screen => screen.classList.remove("active"));
  const screenMap = {
    title: "screenTitle",
    roster: "screenRoster",
    event: "screenEvent",
    fallen: "screenFallen",
    remaining: "screenRemaining",
    victor: "screenVictor"
  };
  document.getElementById(screenMap[state.currentScreen] || "screenTitle").classList.add("active");
}

function escapeHtml(value = "") {
  return value.replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  }[char]));
}

window.addEventListener("storage", renderOverlay);
setInterval(renderOverlay, 500);
renderOverlay();

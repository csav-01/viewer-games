const STORAGE_KEY = "viewerGamesStateV1";

function getState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
    const players = Array.isArray(saved.players)
      ? saved.players.map((player, index) => ({
          ...player,
          avatarIndex: index + 1
        }))
      : [];

    return {
      ...saved,
      players
    };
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

function avatarPath(player, fallbackIndex = 0) {
  const requested = Number(player?.avatarIndex);
  const number = Math.min(
    24,
    Math.max(1, Number.isFinite(requested) && requested > 0 ? requested : fallbackIndex + 1)
  );

  return `assets/avatars/avatar-${String(number).padStart(2, "0")}.png`;
}

function avatarMarkup(player, className = "avatar", fallbackIndex = 0) {
  return `<div class="${className}" style="background-image:url('${avatarPath(player, fallbackIndex)}')"></div>`;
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
    card.innerHTML = `<h3>District ${district}</h3>` + districtPlayers.map(player => {
      const rosterIndex = players.findIndex(item => item.id === player.id);
      return `
        <div class="overlay-player ${player.status}">
          ${avatarMarkup(player, "avatar", rosterIndex)}
          <div class="player-copy">
            <strong>${escapeHtml(player.name)}</strong>
            <span>${statusLabel(player.status)}</span>
          </div>
        </div>
      `;
    }).join("");
    rosterGrid.appendChild(card);
  }

  document.getElementById("fallenGrid").innerHTML = fallen.length
    ? fallen.map(player => {
      const rosterIndex = players.findIndex(item => item.id === player.id);
      return `
        <div class="fallen-card">
          ${avatarMarkup(player, "avatar", rosterIndex)}
          <strong>${escapeHtml(player.name)}</strong>
          <p>District ${player.district}</p>
        </div>
      `;
    }).join("")
    : `<div class="fallen-card"><strong>No fallen viewers yet.</strong></div>`;

  document.getElementById("remainingNumber").textContent = alivePlayers.length;
  document.getElementById("remainingNames").textContent =
    alivePlayers.map(p => p.name).join(" • ") || "No active viewers remain.";

  document.getElementById("victorName").textContent = victor?.name || "No Victor Selected";
  document.getElementById("victorDistrict").textContent = victor ? `District ${victor.district}` : "District —";
  const victorAvatar = document.getElementById("victorAvatar");
  victorAvatar.textContent = victor ? "" : "?";
  const victorIndex = victor ? players.findIndex(player => player.id === victor.id) : 0;
  victorAvatar.style.backgroundImage = victor ? `url('${avatarPath(victor, victorIndex)}')` : "";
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


// BUILD V11.1 — Fallen list scroll controls.
(() => {
  const grid = document.getElementById("fallenGrid");
  const up = document.getElementById("fallenScrollUp");
  const down = document.getElementById("fallenScrollDown");
  if (!grid || !up || !down) return;

  const updateButtons = () => {
    const maxScroll = Math.max(0, grid.scrollHeight - grid.clientHeight);
    up.disabled = grid.scrollTop <= 2;
    down.disabled = grid.scrollTop >= maxScroll - 2;
  };

  const move = direction => {
    const amount = Math.max(240, Math.round(grid.clientHeight * .72));
    grid.scrollBy({ top: direction * amount, behavior: "smooth" });
  };

  up.addEventListener("click", () => move(-1));
  down.addEventListener("click", () => move(1));
  grid.addEventListener("scroll", updateButtons, { passive: true });
  grid.addEventListener("keydown", event => {
    if (event.key === "ArrowDown" || event.key === "PageDown") {
      event.preventDefault(); move(1);
    }
    if (event.key === "ArrowUp" || event.key === "PageUp") {
      event.preventDefault(); move(-1);
    }
    if (event.key === "Home") { event.preventDefault(); grid.scrollTo({top:0,behavior:"smooth"}); }
    if (event.key === "End") { event.preventDefault(); grid.scrollTo({top:grid.scrollHeight,behavior:"smooth"}); }
  });

  const observer = new MutationObserver(() => requestAnimationFrame(updateButtons));
  observer.observe(grid, { childList: true });
  addEventListener("resize", updateButtons);
  requestAnimationFrame(updateButtons);
})();

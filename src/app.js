const DEFAULT_TEAMS = [
  ["Paris", "Marseille"],
  ["Lyon", "Lille"],
  ["Monaco", "Nice"],
  ["Rennes", "Nantes"],
  ["Lens", "Strasbourg"],
  ["Toulouse", "Montpellier"],
  ["Bordeaux", "Saint-Étienne"],
  ["Reims", "Metz"],
  ["Brest", "Lorient"],
  ["Auxerre", "Caen"],
  ["Angers", "Dijon"],
  ["Guingamp", "Troyes"],
  ["Sochaux", "Nancy"],
  ["Valenciennes", "Amiens"],
  ["Ajaccio", "Bastia"],
];

const STORAGE_KEY = "lotofoot-studio-state";
const OUTCOMES = ["1", "N", "2"];

export function createInitialMatches(size = 7) {
  return DEFAULT_TEAMS.slice(0, size).map(([home, away], index) => ({
    id: index + 1,
    home,
    away,
    picks: ["1"],
  }));
}

export function countCombinations(matches) {
  return matches.reduce((total, match) => total * Math.max(match.picks.length, 1), 1);
}

export function summarizeGrid(matches, stake) {
  const combinations = countCombinations(matches);
  const multipleMatches = matches.filter((match) => match.picks.length > 1).length;
  const cost = combinations * stake;
  const distribution = OUTCOMES.reduce((acc, outcome) => {
    acc[outcome] = matches.filter((match) => match.picks.includes(outcome)).length;
    return acc;
  }, {});

  return {
    combinations,
    multipleMatches,
    cost,
    distribution,
    riskProfile: getRiskProfile(combinations, multipleMatches),
  };
}

export function getRiskProfile(combinations, multipleMatches) {
  if (combinations === 1) return "Simple";
  if (combinations <= 24 && multipleMatches <= 4) return "Prudent";
  if (combinations <= 144) return "Équilibré";
  return "Agressif";
}

export function randomizePicks(matches) {
  return matches.map((match) => {
    const pickCount = weightedPickCount();
    const shuffled = [...OUTCOMES].sort(() => Math.random() - 0.5);
    return { ...match, picks: shuffled.slice(0, pickCount).sort(sortOutcome) };
  });
}

function weightedPickCount() {
  const roll = Math.random();
  if (roll < 0.62) return 1;
  if (roll < 0.9) return 2;
  return 3;
}

function sortOutcome(a, b) {
  return OUTCOMES.indexOf(a) - OUTCOMES.indexOf(b);
}

function formatCurrency(value) {
  return new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" }).format(value);
}

function readState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed.matches)) return null;
    return parsed;
  } catch {
    return null;
  }
}

function saveState(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function ensurePick(matches, matchId, outcome, checked) {
  return matches.map((match) => {
    if (match.id !== matchId) return match;
    const picks = new Set(match.picks);
    if (checked) picks.add(outcome);
    if (!checked && picks.size > 1) picks.delete(outcome);
    return { ...match, picks: [...picks].sort(sortOutcome) };
  });
}

function updateTeam(matches, matchId, side, value) {
  return matches.map((match) => (match.id === matchId ? { ...match, [side]: value } : match));
}

function renderMatches(container, matches) {
  container.innerHTML = matches
    .map(
      (match) => `
        <article class="match-card">
          <div class="match-number">${match.id}</div>
          <div class="team-inputs">
            <input data-match="${match.id}" data-team="home" value="${escapeHtml(match.home)}" aria-label="Équipe domicile du match ${match.id}" />
            <span>vs</span>
            <input data-match="${match.id}" data-team="away" value="${escapeHtml(match.away)}" aria-label="Équipe extérieur du match ${match.id}" />
          </div>
          <div class="picks" aria-label="Pronostic du match ${match.id}">
            ${OUTCOMES.map(
              (outcome) => `
                <label class="pick">
                  <input type="checkbox" data-match="${match.id}" data-outcome="${outcome}" ${match.picks.includes(outcome) ? "checked" : ""} />
                  <span>${outcome}</span>
                </label>
              `,
            ).join("")}
          </div>
        </article>
      `,
    )
    .join("");
}

function escapeHtml(value) {
  return value.replace(/[&<>"]/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[char]));
}

function renderDistribution(container, distribution, totalMatches) {
  container.innerHTML = OUTCOMES.map((outcome) => {
    const value = distribution[outcome];
    const percent = totalMatches === 0 ? 0 : Math.round((value / totalMatches) * 100);
    return `
      <div class="bar-row">
        <span>${outcome}</span>
        <div class="bar"><span style="width: ${percent}%"></span></div>
        <strong>${value}</strong>
      </div>
    `;
  }).join("");
}

function boot() {
  const saved = readState();
  const state = {
    matches: saved?.matches ?? createInitialMatches(7),
    stake: saved?.stake ?? 1,
    notes: saved?.notes ?? "",
  };

  const elements = {
    gridSize: document.querySelector("#gridSize"),
    stake: document.querySelector("#stake"),
    matches: document.querySelector("#matches"),
    matchCount: document.querySelector("#matchCount"),
    gridCost: document.querySelector("#gridCost"),
    combinationCount: document.querySelector("#combinationCount"),
    multipleCount: document.querySelector("#multipleCount"),
    riskProfile: document.querySelector("#riskProfile"),
    distribution: document.querySelector("#distribution"),
    notes: document.querySelector("#notes"),
    saveStatus: document.querySelector("#saveStatus"),
  };

  function render() {
    elements.gridSize.value = String(state.matches.length);
    elements.stake.value = String(state.stake);
    elements.notes.value = state.notes;
    renderMatches(elements.matches, state.matches);

    const summary = summarizeGrid(state.matches, Number(state.stake));
    elements.matchCount.textContent = `${state.matches.length} matchs`;
    elements.gridCost.textContent = formatCurrency(summary.cost);
    elements.combinationCount.textContent = String(summary.combinations);
    elements.multipleCount.textContent = String(summary.multipleMatches);
    elements.riskProfile.textContent = summary.riskProfile;
    renderDistribution(elements.distribution, summary.distribution, state.matches.length);
  }

  elements.gridSize.addEventListener("change", (event) => {
    state.matches = createInitialMatches(Number(event.target.value));
    render();
  });

  elements.stake.addEventListener("input", (event) => {
    state.stake = Math.max(Number(event.target.value) || 0, 0);
    render();
  });

  elements.notes.addEventListener("input", (event) => {
    state.notes = event.target.value;
  });

  elements.matches.addEventListener("input", (event) => {
    const matchId = Number(event.target.dataset.match);
    const team = event.target.dataset.team;
    if (!matchId || !team) return;
    state.matches = updateTeam(state.matches, matchId, team, event.target.value);
  });

  elements.matches.addEventListener("change", (event) => {
    const matchId = Number(event.target.dataset.match);
    const outcome = event.target.dataset.outcome;
    if (!matchId || !outcome) return;
    state.matches = ensurePick(state.matches, matchId, outcome, event.target.checked);
    render();
  });

  document.querySelector("#randomize").addEventListener("click", () => {
    state.matches = randomizePicks(state.matches);
    render();
  });

  document.querySelector("#clear").addEventListener("click", () => {
    state.matches = createInitialMatches(Number(elements.gridSize.value));
    state.notes = "";
    render();
  });

  document.querySelector("#save").addEventListener("click", () => {
    saveState(state);
    elements.saveStatus.textContent = "Grille sauvegardée ✔";
    setTimeout(() => {
      elements.saveStatus.textContent = "";
    }, 2200);
  });

  render();
}

if (typeof document !== "undefined") {
  boot();
}

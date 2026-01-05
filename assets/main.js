const API_BASE_URL = "https://apiscore-qg35.onrender.com";

document.addEventListener("DOMContentLoaded", () => {
  const page = document.body.dataset.page;
  if (page === "home") {
    initHomePage();
  } else if (page === "results") {
    initResultsPage();
  }
});

function showError(message) {
  const errorDiv = document.getElementById("error-message");
  if (errorDiv) {
    errorDiv.innerHTML = `<div class="error">${message}</div>`;
  }
}

function formatMatchDate(dateString) {
  const date = new Date(dateString);
  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const year = date.getFullYear();
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  return `${day}/${month}/${year} à ${hours}h${minutes}`;
}

async function initHomePage() {
  try {
    const response = await fetch(`${API_BASE_URL}/api/matches`);
    if (!response.ok) throw new Error(`Erreur API (${response.status})`);
    
    const matches = await response.json();
    const now = new Date();

    const played = matches.filter(m => m.status === "played");
    const scheduled = matches.filter(m => m.status === "scheduled" && new Date(m.match_date) >= now);

    let lastMatch = played.length > 0 ? played[played.length - 1] : null;
    let nextMatch = scheduled.length > 0 ? scheduled[0] : null;

    updateHomePage(nextMatch, lastMatch);
  } catch (error) {
    console.error(error);
    showError("Impossible de charger les données de l'API BVB.");
  }
}

function updateHomePage(nextMatch, lastMatch) {
  const nextDiv = document.getElementById("next-match");
  const lastDiv = document.getElementById("last-match");

  if (nextMatch) {
    nextDiv.innerHTML = `
      <p><strong>${nextMatch.home_team}</strong> vs <strong>${nextMatch.away_team}</strong></p>
      <p>📅 ${formatMatchDate(nextMatch.match_date)}</p>
      <p>Statut : <span class="status-scheduled">PRÉVU</span></p>
    `;
  } else {
    nextDiv.innerHTML = "<p>Aucun match à venir trouvé.</p>";
  }

  if (lastMatch) {
    let score = (lastMatch.home_score != null) ? `${lastMatch.home_score} - ${lastMatch.away_score}` : "Score non saisi";
    lastDiv.innerHTML = `
      <p><strong>${lastMatch.home_team}</strong> vs <strong>${lastMatch.away_team}</strong></p>
      <p>⚽ Score : <strong>${score}</strong></p>
      <p>📅 ${formatMatchDate(lastMatch.match_date)}</p>
    `;
  } else {
    lastDiv.innerHTML = "<p>Aucun match joué trouvé.</p>";
  }
}

async function initResultsPage() {
  try {
    const response = await fetch(`${API_BASE_URL}/api/matches`);
    if (!response.ok) throw new Error(`Erreur API (${response.status})`);
    
    const matches = await response.json();
    renderMatchesTable(matches);
  } catch (error) {
    showError("Impossible de charger la liste des matchs.");
  }
}

function renderMatchesTable(matches) {
  const tbody = document.getElementById("matches-body");
  tbody.innerHTML = "";

  if (!matches || matches.length === 0) {
    tbody.innerHTML = "<tr><td colspan='5'>Aucun match trouvé.</td></tr>";
    return;
  }

  // Trier du plus récent au plus ancien
  matches.sort((a, b) => new Date(b.match_date) - new Date(a.match_date));

  matches.forEach(match => {
    const tr = document.createElement("tr");
    const score = (match.home_score != null) ? `${match.home_score} - ${match.away_score}` : "—";
    tr.innerHTML = `
      <td>${formatMatchDate(match.match_date)}</td>
      <td>${match.home_team}</td>
      <td>${match.away_team}</td>
      <td><strong>${score}</strong></td>
      <td><span class="status-${match.status}">${match.status.toUpperCase()}</span></td>
    `;
    tbody.appendChild(tr);
  });
}
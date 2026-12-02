const MAX_CANDIDATES = 10;
const MAX_TEAM = 5;
let candidates = JSON.parse(localStorage.getItem("iecpCandidates") || "[]");
let selected = JSON.parse(localStorage.getItem("iecpSelected") || "[]");

const $ = (id) => document.getElementById(id);
const nameInput = $("candidateName");
const candidateList = $("candidateList");
const teamSlots = $("teamSlots");

function save() {
  localStorage.setItem("iecpCandidates", JSON.stringify(candidates));
  localStorage.setItem("iecpSelected", JSON.stringify(selected));
}
function notify(message) {
  const toast = $("toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(notify.timer);
  notify.timer = setTimeout(() => toast.classList.remove("show"), 2400);
}
function render() {
  $("candidateCount").textContent = candidates.length;
  $("teamCount").textContent = selected.length;

  if (!candidates.length) {
    candidateList.innerHTML = `<div class="empty-state"><span>✳</span><strong>NENHUM CANDIDATO REGISTRADO</strong><small>Adicione os jogadores para iniciar a seleção.</small></div>`;
  } else {
    candidateList.innerHTML = candidates.map((name, index) => {
      const isSelected = selected.includes(index);
      return `<article class="candidate-card ${isSelected ? "selected" : ""}">
        <span class="candidate-number">${String(index + 1).padStart(2, "0")}</span>
        <span class="candidate-name" title="${escapeHTML(name)}">${escapeHTML(name)}</span>
        <span class="candidate-state">${isSelected ? "SELECIONADO" : "DISPONÍVEL"}</span>
        <div class="card-actions">
          <button class="small-action" data-select="${index}" aria-label="${isSelected ? "Remover da equipe" : "Selecionar"}">${isSelected ? "✓" : "+"}</button>
          <button class="small-action" data-delete="${index}" aria-label="Excluir candidato">×</button>
        </div>
      </article>`;
    }).join("");
  }

  teamSlots.innerHTML = Array.from({length: MAX_TEAM}, (_, i) => {
    const candidateIndex = selected[i];
    if (candidateIndex !== undefined && candidates[candidateIndex] !== undefined) {
      return `<div class="slot filled"><span>${String(i + 1).padStart(2, "0")}</span><strong>${escapeHTML(candidates[candidateIndex])}</strong><i>Integrante confirmado</i></div>`;
    }
    return `<div class="slot empty"><span>${String(i + 1).padStart(2, "0")}</span><i>Vaga disponível</i></div>`;
  }).join("");
  save();
}
function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[char]));
}
function addCandidate() {
  const name = nameInput.value.trim();
  if (!name) return notify("Digite um nome antes de adicionar.");
  if (candidates.length >= MAX_CANDIDATES) return notify("Limite de 10 candidatos atingido.");
  if (candidates.some(item => item.toLowerCase() === name.toLowerCase())) return notify("Esse candidato já está na lista.");
  candidates.push(name);
  nameInput.value = "";
  render();
  notify("Candidato registrado no sistema.");
}
$("addCandidate").addEventListener("click", addCandidate);
nameInput.addEventListener("keydown", event => { if (event.key === "Enter") addCandidate(); });

candidateList.addEventListener("click", event => {
  const selectButton = event.target.closest("[data-select]");
  const deleteButton = event.target.closest("[data-delete]");
  if (selectButton) {
    const index = Number(selectButton.dataset.select);
    if (selected.includes(index)) selected = selected.filter(item => item !== index);
    else {
      if (selected.length >= MAX_TEAM) return notify("A equipe já possui 5 integrantes.");
      selected.push(index);
    }
    render();
  }
  if (deleteButton) {
    const index = Number(deleteButton.dataset.delete);
    candidates.splice(index, 1);
    selected = selected.filter(item => item !== index).map(item => item > index ? item - 1 : item);
    render();
    notify("Registro removido.");
  }
});
$("clearAll").addEventListener("click", () => {
  if (!candidates.length) return notify("A lista já está vazia.");
  if (!confirm("Deseja apagar todos os candidatos e a equipe?")) return;
  candidates = [];
  selected = [];
  render();
  notify("Lista de recrutamento limpa.");
});
$("randomTeam").addEventListener("click", () => {
  if (!candidates.length) return notify("Cadastre candidatos antes do sorteio.");
  const shuffled = [...candidates.keys()].sort(() => Math.random() - 0.5);
  selected = shuffled.slice(0, Math.min(MAX_TEAM, candidates.length));
  render();
  notify("Equipe sorteada. Que a sorte acompanhe vocês.");
});
$("confirmTeam").addEventListener("click", () => {
  if (!selected.length) return notify("Selecione pelo menos um integrante.");
  const names = selected.map(index => candidates[index]);
  const summary = names.map((name, i) => `${i + 1}. ${name}`).join("\\n");
  alert(`EQUIPE DESIGNADA — IECP\\n\\n${summary}\\n\\nBoa sorte na operação.`);
});
render();

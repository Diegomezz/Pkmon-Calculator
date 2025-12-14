// ====== Tipos (18, en español) ======
const TYPES = [
  { key: "normal",   label: "Normal" },
  { key: "fire",     label: "Fuego" },
  { key: "water",    label: "Agua" },
  { key: "electric", label: "Eléctrico" },
  { key: "grass",    label: "Planta" },
  { key: "ice",      label: "Hielo" },
  { key: "fighting", label: "Lucha" },
  { key: "poison",   label: "Veneno" },
  { key: "ground",   label: "Tierra" },
  { key: "flying",   label: "Volador" },
  { key: "psychic",  label: "Psíquico" },
  { key: "bug",      label: "Bicho" },
  { key: "rock",     label: "Roca" },
  { key: "ghost",    label: "Fantasma" },
  { key: "dragon",   label: "Dragón" },
  { key: "dark",     label: "Siniestro" },
  { key: "steel",    label: "Acero" },
  { key: "fairy",    label: "Hada" },
];

// ====== Tabla de efectividad (Gen 6+ / 18 tipos) ======
// E[ataque][defensa] = multiplicador
const E = {};
for (const a of TYPES) {
  E[a.key] = {};
  for (const d of TYPES) E[a.key][d.key] = 1;
}

function setEff(att, defs, mult) {
  for (const d of defs) E[att][d] = mult;
}

// NORMAL
setEff("normal", ["rock","steel"], 0.5);
setEff("normal", ["ghost"], 0);

// FUEGO
setEff("fire", ["grass","ice","bug","steel"], 2);
setEff("fire", ["fire","water","rock","dragon"], 0.5);

// AGUA
setEff("water", ["fire","ground","rock"], 2);
setEff("water", ["water","grass","dragon"], 0.5);

// ELÉCTRICO
setEff("electric", ["water","flying"], 2);
setEff("electric", ["electric","grass","dragon"], 0.5);
setEff("electric", ["ground"], 0);

// PLANTA
setEff("grass", ["water","ground","rock"], 2);
setEff("grass", ["fire","grass","poison","flying","bug","dragon","steel"], 0.5);

// HIELO
setEff("ice", ["grass","ground","flying","dragon"], 2);
setEff("ice", ["fire","water","ice","steel"], 0.5);

// LUCHA
setEff("fighting", ["normal","ice","rock","dark","steel"], 2);
setEff("fighting", ["poison","flying","psychic","bug","fairy"], 0.5);
setEff("fighting", ["ghost"], 0);

// VENENO
setEff("poison", ["grass","fairy"], 2);
setEff("poison", ["poison","ground","rock","ghost"], 0.5);
setEff("poison", ["steel"], 0);

// TIERRA
setEff("ground", ["fire","electric","poison","rock","steel"], 2);
setEff("ground", ["grass","bug"], 0.5);
setEff("ground", ["flying"], 0);

// VOLADOR
setEff("flying", ["grass","fighting","bug"], 2);
setEff("flying", ["electric","rock","steel"], 0.5);

// PSÍQUICO
setEff("psychic", ["fighting","poison"], 2);
setEff("psychic", ["psychic","steel"], 0.5);
setEff("psychic", ["dark"], 0);

// BICHO
setEff("bug", ["grass","psychic","dark"], 2);
setEff("bug", ["fire","fighting","poison","flying","ghost","steel","fairy"], 0.5);

// ROCA
setEff("rock", ["fire","ice","flying","bug"], 2);
setEff("rock", ["fighting","ground","steel"], 0.5);

// FANTASMA
setEff("ghost", ["psychic","ghost"], 2);
setEff("ghost", ["dark"], 0.5);
setEff("ghost", ["normal"], 0);

// DRAGÓN
setEff("dragon", ["dragon"], 2);
setEff("dragon", ["steel"], 0.5);
setEff("dragon", ["fairy"], 0);

// SINIESTRO
setEff("dark", ["psychic","ghost"], 2);
setEff("dark", ["fighting","dark","fairy"], 0.5);

// ACERO
setEff("steel", ["ice","rock","fairy"], 2);
setEff("steel", ["fire","water","electric","steel"], 0.5);

// HADA
setEff("fairy", ["fighting","dragon","dark"], 2);
setEff("fairy", ["fire","poison","steel"], 0.5);

// ======================
// Estado
// ======================
let selected = []; // array de 0 a 2 keys, ej: ["grass","fairy"]


// DOM
const grid = document.getElementById("typeGrid");

const chip1 = document.getElementById("chipType1");
const chip2 = document.getElementById("chipType2");
const btnClear = document.getElementById("btnClear");

// ======================
// Helpers UI
// ======================
function labelOf(key) {
  return TYPES.find(t => t.key === key)?.label ?? key;
}

function createTypeButton(type, onClick) {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = `type-btn type-${type.key}`;
  btn.textContent = type.label;
  btn.dataset.typeKey = type.key;
  btn.addEventListener("click", () => onClick(type.key));
  return btn;
}

function renderGrid() {
  grid.innerHTML = "";

  for (const t of TYPES) {
    const btn = createTypeButton(t, () => toggleType(t.key));
    if (selected.includes(t.key)) btn.classList.add("selected");
    grid.appendChild(btn);
  }
}
function toggleType(key) {
  // Si ya está seleccionado → lo quitamos
  if (selected.includes(key)) {
    selected = selected.filter(k => k !== key);
  } 
  // Si NO está seleccionado
  else {
    // Si ya hay 2, quitamos el más antiguo (posición 0)
    if (selected.length === 2) {
      selected.shift();
    }
    // Añadimos el nuevo al final
    selected.push(key);
  }

  renderGrid();
  updateChips();
  renderDefense();
  renderAttack();

}



function updateChips() {
  const t1 = selected[0] ? TYPES.find(t => t.key === selected[0]) : null;
  const t2 = selected[1] ? TYPES.find(t => t.key === selected[1]) : null;

  if (t1) {
    chip1.textContent = `Tipo 1: ${t1.label}`;
    chip1.className = `chip type-${t1.key}`;
  } else {
    chip1.textContent = "Tipo 1: —";
    chip1.className = "chip neutral";
  }

  if (t2) {
    chip2.textContent = `Tipo 2: ${t2.label}`;
    chip2.className = `chip type-${t2.key}`;
  } else {
    chip2.textContent = "Tipo 2: —";
    chip2.className = "chip neutral";
  }
}


function makeTag(typeKey) {
  const span = document.createElement("span");
  span.className = `tag type-${typeKey}`;
  span.textContent = labelOf(typeKey);
  return span;
}

function fillBox(id, typeKeys) {
  const el = document.getElementById(id);
  el.innerHTML = "";
  for (const k of typeKeys) el.appendChild(makeTag(k));
}

function clearBox(id) {
  document.getElementById(id).innerHTML = "";
}

// ======================
// Defensa (Sufre)
// ======================
function calcDefense(def1, def2 = null) {
  const result = {};
  for (const atk of TYPES) {
    let mult = E[atk.key][def1];
    if (def2) mult *= E[atk.key][def2];
    result[atk.key] = mult;
  }
  return result;
}

function groupDefense(defMap) {
  const groups = {4:[], 2:[], 1:[], 0.5:[], 0.25:[], 0:[]};

  for (const [atkKey, mult] of Object.entries(defMap)) {
    if (mult === 4) groups[4].push(atkKey);
    else if (mult === 2) groups[2].push(atkKey);
    else if (mult === 1) groups[1].push(atkKey);
    else if (mult === 0.5) groups[0.5].push(atkKey);
    else if (mult === 0.25) groups[0.25].push(atkKey);
    else if (mult === 0) groups[0].push(atkKey);
  }

  const sortByLabel = (a,b) => labelOf(a).localeCompare(labelOf(b), "es");
  for (const k of Object.keys(groups)) groups[k].sort(sortByLabel);

  return groups;
}
function showRow(rowId, shouldShow) {
  const row = document.getElementById(rowId);
  if (!row) return;
  row.style.display = shouldShow ? "" : "none";
}

function renderDefense() {
  const defRows = document.getElementById("def-rows");

if (selected.length === 0) {
  defRows.classList.add("is-hidden");
  showRow("def-row-4", false);
showRow("def-row-2", false);
showRow("def-row-1", false);
showRow("def-row-05", false);
showRow("def-row-025", false);
showRow("def-row-0", false);

  clearBox("def-4"); clearBox("def-2"); clearBox("def-1");
  clearBox("def-05"); clearBox("def-025"); clearBox("def-0");
  return;
}

// Si hay tipo elegido, mostramos las filas
defRows.classList.remove("is-hidden");


  const defMap = calcDefense(selected[0], selected[1] ?? null);
  const g = groupDefense(defMap);

  fillBox("def-4", g[4]);
  fillBox("def-2", g[2]);
  fillBox("def-1", g[1]);
  fillBox("def-05", g[0.5]);
  fillBox("def-025", g[0.25]);
  fillBox("def-0", g[0]);
  showRow("def-row-4", g[4].length > 0);
showRow("def-row-2", g[2].length > 0);
showRow("def-row-1", g[1].length > 0);
showRow("def-row-05", g[0.5].length > 0);
showRow("def-row-025", g[0.25].length > 0);
showRow("def-row-0", g[0].length > 0);

}
// ======================
// Ataque (ATACA) - solo STAB
// ======================
function calcAttackSTAB(stab1, stab2 = null) {
  const result = {};

  for (const def of TYPES) {
    const d = def.key;

    const m1 = stab1 ? E[stab1][d] : 1;
    const m2 = stab2 ? E[stab2][d] : 1;

    // Como los ataques son de un tipo u otro, cogemos el mejor multiplicador
    const best = stab2 ? Math.max(m1, m2) : m1;
    result[d] = best;
  }

  return result;
}

function groupAttack(atkMap) {
  const groups = {2:[], 1:[], 0.5:[], 0:[]};

  for (const [defKey, mult] of Object.entries(atkMap)) {
    if (mult === 2) groups[2].push(defKey);
    else if (mult === 1) groups[1].push(defKey);
    else if (mult === 0.5) groups[0.5].push(defKey);
    else if (mult === 0) groups[0].push(defKey);
  }

  const sortByLabel = (a,b) => labelOf(a).localeCompare(labelOf(b), "es");
  for (const k of Object.keys(groups)) groups[k].sort(sortByLabel);

  return groups;
}

function renderAttack() {
  const atkRows = document.getElementById("atk-rows");

  // Si no hay ningún tipo seleccionado, ocultamos ATACA entero
  if (selected.length === 0) {
    atkRows.classList.add("is-hidden");

    showRow("atk-row-2", false);
    showRow("atk-row-1", false);
    showRow("atk-row-05", false);
    showRow("atk-row-0", false);

    clearBox("atk-2");
    clearBox("atk-1");
    clearBox("atk-05");
    clearBox("atk-0");
    return;
  }

  // Si hay 1 o 2 tipos, mostramos ATACA
  atkRows.classList.remove("is-hidden");

  const stab1 = selected[0];
  const stab2 = selected[1] ?? null;

  const atkMap = calcAttackSTAB(stab1, stab2);
  const g = groupAttack(atkMap);

  fillBox("atk-2", g[2]);
  fillBox("atk-1", g[1]);
  fillBox("atk-05", g[0.5]);
  fillBox("atk-0", g[0]);

  // Ocultar filas vacías
  showRow("atk-row-2", g[2].length > 0);
  showRow("atk-row-1", g[1].length > 0);
  showRow("atk-row-05", g[0.5].length > 0);
  showRow("atk-row-0", g[0].length > 0);
}



btnClear.addEventListener("click", () => {
  selected = [];
  renderGrid();
  updateChips();
  renderDefense();
  renderAttack();
});



// Inicializar
renderGrid();
updateChips();
renderDefense();
renderAttack();


// ====== Configuración general ======
const API_BASE = "https://68bb0de684055bce63f10505.mockapi.io/api/v1/dispositivos_IoT";
const TZ_MX = "America/Mexico_City";

// ====== DOM helpers comunes (se crean al vuelo según existencia) ======
function getEl(id) {
  return document.getElementById(id);
}

// Mensajería (si existe el div#msg en la página)
export function showMessage(text, type = "success") {
  const msg = getEl("msg");
  if (!msg) return;
  msg.className = `alert alert-${type}`;
  msg.textContent = text;
  msg.classList.remove("d-none");
  setTimeout(() => msg.classList.add("d-none"), 3500);
}

// IP pública
export async function getPublicIP() {
  try {
    const r = await fetch("https://api.ipify.org?format=json");
    if (!r.ok) throw new Error("No se pudo obtener IP");
    const data = await r.json();
    return data.ip || "0.0.0.0";
  } catch (e) {
    console.warn("IP fallback:", e.message);
    return "0.0.0.0";
  }
}

// Fecha/hora en CDMX
export function nowInMexicoCityISO() {
  const now = new Date();
  const fmt = new Intl.DateTimeFormat("sv-SE", {
    timeZone: TZ_MX,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false
  });
  return fmt.format(now).replace(" ", "T");
}

// Ordenamiento por id numérica (desc)
function toNumId(x) {
  const n = Number(x?.id);
  return Number.isFinite(n) ? n : -Infinity;
}
function sortByIdDesc(a, b) {
  return toNumId(b) - toNumId(a);
}

// Descarga TODO (hasta 1000) y ordena en cliente por id desc
export async function fetchAllOrderedDesc(max = 1000) {
  const url = `${API_BASE}?page=1&limit=${max}`;
  const r = await fetch(url);
  if (!r.ok) throw new Error("Error al consultar registros");
  const data = await r.json();
  if (!Array.isArray(data)) return [];
  return data.slice().sort(sortByIdDesc);
}

// Render común de tabla y “último status”
export function renderTableAndLast(records, limit, tableBodyId = "tablaBody", lastDivId = "ultimoStatus") {
  const tbody = getEl(tableBodyId);
  const lastDiv = getEl(lastDivId);

  if (!records || records.length === 0) {
    if (tbody) tbody.innerHTML = `<tr><td colspan="5">Sin datos</td></tr>`;
    if (lastDiv) {
      lastDiv.className = "alert alert-secondary";
      lastDiv.textContent = "Sin registros";
    }
    return;
  }

  const sliced = records.slice(0, limit);

  if (tbody) {
    tbody.innerHTML = sliced.map(item => `
      <tr>
        <td>${item.id ?? ""}</td>
        <td>${item.name ?? ""}</td>
        <td><span class="badge text-bg-primary">${item.status ?? ""}</span></td>
        <td>${item.ip ?? ""}</td>
        <td>${item.date ?? ""}</td>
      </tr>
    `).join("");
  }

  const last = records[0]; // mayor id
  if (lastDiv) {
    lastDiv.className = "alert alert-info";
    lastDiv.innerHTML = `
      <strong>Status:</strong> ${last.status ?? "(sin status)"} 
      <span class="ms-3"><strong>ID:</strong> ${last.id ?? "-"}</span>
      <span class="ms-3"><strong>Fecha:</strong> ${last.date ?? "-"}</span>
    `;
  }
}

// Alta de registro
export async function postRecord({ name = "", status }) {
  const ip = await getPublicIP();
  const date = nowInMexicoCityISO();
  const payload = { name, status, ip, date };

  const r = await fetch(API_BASE, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
  if (!r.ok) throw new Error("Error al guardar");
  return r.json();
}

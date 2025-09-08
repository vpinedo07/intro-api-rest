// Configuración
const API_BASE = "https://68bb0de684055bce63f10505.mockapi.io/api/v1/dispositivos_IoT";
const TZ_MX = "America/Mexico_City";

// Elementos del DOM
const form = document.getElementById("formRegistro");
const statusSel = document.getElementById("status");
const nameInput = document.getElementById("name");
const tablaBody = document.getElementById("tablaBody");
const ultimoStatusDiv = document.getElementById("ultimoStatus");
const msg = document.getElementById("msg");
const btnRefrescar = document.getElementById("btnRefrescar");

// Utilidades
function showMessage(text, type = "success") {
  msg.className = `alert alert-${type}`;
  msg.textContent = text;
  msg.classList.remove("d-none");
  setTimeout(() => msg.classList.add("d-none"), 3500);
}

async function getPublicIP() {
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

function nowInMexicoCityISO() {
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

/* ====== NUEVO: utilidades de ordenamiento ====== */
function toNumId(x) {
  const n = Number(x?.id);
  return Number.isFinite(n) ? n : -Infinity; // si no es numérico, que quede al inicio
}

function sortByIdDesc(a, b) {
  return toNumId(b) - toNumId(a);
}

/* ====== AHORA CARGAMOS MÁS Y ORDENAMOS EN CLIENTE ====== */
async function cargarUltimos5() {
  try {
    // Traemos una página grande y ordenamos aquí para evitar problemas de orden en el servidor
    const url = `${API_BASE}?page=1&limit=1000`; // ajusta el limit si algún día tienes más de 1000
    const r = await fetch(url);
    if (!r.ok) throw new Error("Error al consultar registros");
    const data = await r.json();

    if (!Array.isArray(data) || data.length === 0) {
      tablaBody.innerHTML = `<tr><td colspan="5">Sin datos</td></tr>`;
      ultimoStatusDiv.className = "alert alert-secondary";
      ultimoStatusDiv.textContent = "Sin registros";
      return;
    }

    // Ordena por id numérico descendente
    const ordenados = data.slice().sort(sortByIdDesc);

    // Toma los últimos 5 (por id desc = primeros 5 del arreglo ordenado)
    const top5 = ordenados.slice(0, 5);

    // Render tabla
    tablaBody.innerHTML = top5
      .map(
        (item) => `
        <tr>
          <td>${item.id ?? ""}</td>
          <td>${item.name ?? ""}</td>
          <td><span class="badge text-bg-primary">${item.status ?? ""}</span></td>
          <td>${item.ip ?? ""}</td>
          <td>${item.date ?? ""}</td>
        </tr>`
      )
      .join("");

    // Último status = registro con mayor id
    const last = ordenados[0];
    ultimoStatusDiv.className = "alert alert-info";
    ultimoStatusDiv.innerHTML = `
      <strong>Status:</strong> ${last.status ?? "(sin status)"} 
      <span class="ms-3"><strong>ID:</strong> ${last.id ?? "-"}</span>
      <span class="ms-3"><strong>Fecha:</strong> ${last.date ?? "-"}</span>
    `;
  } catch (e) {
    console.error(e);
    showMessage("No se pudieron cargar los registros", "danger");
  }
}

async function agregarRegistro(e) {
  e.preventDefault();
  const status = statusSel.value;
  if (!status) {
    showMessage("Selecciona un status", "warning");
    return;
  }

  const name = nameInput.value?.trim() || "";
  const ip = await getPublicIP();
  const date = nowInMexicoCityISO(); // CDMX

  const payload = { name, status, ip, date };

  try {
    const r = await fetch(API_BASE, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    if (!r.ok) throw new Error("Error al guardar");
    await r.json();

    showMessage("Registro agregado correctamente");
    form.reset();
    await cargarUltimos5();
  } catch (e) {
    console.error(e);
    showMessage("No se pudo guardar el registro", "danger");
  }
}

// Eventos
document.addEventListener("DOMContentLoaded", async () => {
  await cargarUltimos5();
});

form.addEventListener("submit", agregarRegistro);
btnRefrescar.addEventListener("click", cargarUltimos5);

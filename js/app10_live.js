import { showMessage, fetchAllOrderedDesc, renderTableAndLast } from "./common.js";

let pollingId = null;
const INTERVAL_MS = 2000;

// Carga y pinta últimos 10
async function cargarUltimos10() {
  try {
    const records = await fetchAllOrderedDesc(1000);
    renderTableAndLast(records, 10);
  } catch (e) {
    console.error(e);
    showMessage("Error al actualizar registros", "danger");
  }
}

function startPolling() {
  if (pollingId) return;
  pollingId = setInterval(cargarUltimos10, INTERVAL_MS);
}

function stopPolling() {
  if (!pollingId) return;
  clearInterval(pollingId);
  pollingId = null;
}

document.addEventListener("visibilitychange", () => {
  // Pausa cuando la pestaña no es visible para evitar llamadas innecesarias
  if (document.hidden) {
    stopPolling();
  } else {
    cargarUltimos10(); // refresca inmediato al volver
    startPolling();
  }
});

document.addEventListener("DOMContentLoaded", async () => {
  await cargarUltimos10(); // primera carga
  startPolling();          // luego polling cada 2 s
});

import { showMessage, fetchAllOrderedDesc, renderTableAndLast, postRecord } from "./common.js";

const form = document.getElementById("formRegistro");
const statusSel = document.getElementById("status");
const nameInput = document.getElementById("name");
const btnRefrescar = document.getElementById("btnRefrescar");

async function cargarUltimos5() {
  try {
    const records = await fetchAllOrderedDesc(1000);
    renderTableAndLast(records, 5);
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
  try {
    await postRecord({ name, status });
    showMessage("Registro agregado correctamente");
    form.reset();
    await cargarUltimos5();
  } catch (e) {
    console.error(e);
    showMessage("No se pudo guardar el registro", "danger");
  }
}

document.addEventListener("DOMContentLoaded", cargarUltimos5);
form.addEventListener("submit", agregarRegistro);
btnRefrescar.addEventListener("click", cargarUltimos5);

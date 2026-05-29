import { BASE } from './apiConfig.js'

export async function getCargos() {
  const res = await fetch(`${BASE}/cargos`)
  return res.json()
}
 
export async function addCargo(cargoData) {
  const res = await fetch(`${BASE}/cargos`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      nombre: cargoData.nombre,
      salarioBase: Number(cargoData.salarioBase) // <-- Tomamos directamente la propiedad mapeada del formulario
    })
  });

  if (!res.ok) {
    const errorText = await res.text();
    console.error("Error en el servidor al guardar cargo:", errorText);
    throw new Error('No se pudo guardar el cargo');
  }

  return res.json();
}
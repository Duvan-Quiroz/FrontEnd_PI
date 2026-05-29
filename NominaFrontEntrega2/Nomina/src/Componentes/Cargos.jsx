import { useState } from 'react'

export default function Cargos({ cargos = [], onAddCargo }) {
  const [form, setForm] = useState({ nombre: '', salarioBase: '' })
  const [mensaje, setMensaje] = useState('')

  const handleChange = (event) => {
    const { name, value } = event.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  // 1. Convertimos el handleSubmit en una función asíncrona (async)
  const handleSubmit = async (event) => {
    event.preventDefault()
    setMensaje('') // Limpiamos mensajes previos

    try {
      // 2. Esperamos la respuesta real del backend usando await
      const nuevoCargo = await onAddCargo(form)
      
      // 3. Si el backend nos responde con el objeto guardado de forma exitosa
      if (nuevoCargo && nuevoCargo.nombre) {
        setMensaje(`Cargo "${nuevoCargo.nombre}" guardado exitosamente`)
        setForm({ nombre: '', salarioBase: '' }) // Limpiamos los inputs del formulario
      } else {
        setMensaje('El cargo se guardó, pero la respuesta no contiene datos válidos.')
      }
    } catch (error) {
      console.error("Error al guardar desde el formulario:", error)
      setMensaje(error.message || 'Ocurrió un error al intentar guardar el cargo.')
    }
  }

  return (
    <div id="cargo" className="vista">
      <h2>Gestión de Cargos</h2>
      <div className="card">
        <form onSubmit={handleSubmit}>
          <input
            name="nombre"
            value={form.nombre}
            onChange={handleChange}
            placeholder="Nombre del cargo"
            required
          />
          <input
            name="salarioBase"
            value={form.salarioBase}
            onChange={handleChange}
            placeholder="Salario base"
            required
          />
          <button type="submit">Guardar cargo</button>
        </form>
        {mensaje && <p className="mensaje">{mensaje}</p>}
      </div>

      <div className="table-responsive">
        <table id="tablaCargos" border="1" width="100%">
          <thead>
            <tr>
              <th>Nombre</th>
              <th>Salario base</th>
            </tr>
          </thead>
          <tbody>
            {cargos.length === 0 ? (
              <tr>
                <td colSpan="2">No hay cargos registrados</td>
              </tr>
            ) : (
              cargos.map((cargo) => (
                <tr key={cargo.id}>
                  <td>{cargo.nombre}</td>
                  <td>{cargo.salarioBase}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
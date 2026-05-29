import { useEffect, useState } from 'react'
import Navbar from './Componentes/Navbar'
import Emplaeados from './Componentes/Emplaeados'
import Inicio from './Componentes/Inicio'
import Cargos from './Componentes/Cargos'
import Nomina from './Componentes/Nomina'
import Pagos from './Componentes/Pagos'
import Deduccion from './Componentes/Deduccion'
import Bonificacion from './Componentes/Bonificacion'
import Registro from './Componentes/Registro'
import Login from './Componentes/Login'
import MisGastos from './Componentes/MisGastos'
import PrivateRoute from './Componentes/PrivateRoute'
import { Routes, Route } from 'react-router-dom'
import { getSessionUser, loginUser, logoutUser, registerUser, saveSessionUser, getUsers } from './services/userService'
import { getEmployees, addEmployee } from './services/employeeService'
import { getCargos, addCargo } from './services/cargoService'
import { getNominas, addNomina } from './services/nominaService'
import { getPagos, addPago } from './services/pagoService'
import { getDeducciones, addDeduccion } from './services/deduccionService'
import { getBonificaciones, addBonificacion } from './services/bonificacionService'

export default function App() {
  const [user, setUser] = useState(getSessionUser())
  const [users, setUsers] = useState([])
  const [employees, setEmployees] = useState([])
  const [cargos, setCargos] = useState([])
  const [nominas, setNominas] = useState([])
  const [pagos, setPagos] = useState([])
  const [deducciones, setDeducciones] = useState([])
  const [bonificaciones, setBonificaciones] = useState([])

  // Cargar datos al iniciar
  useEffect(() => {
    getUsers().then(setUsers)
    getEmployees().then(setEmployees)
    getCargos().then(setCargos)
    getNominas().then(setNominas)
    getPagos().then(setPagos)
    getDeducciones().then(setDeducciones)
    getBonificaciones().then(setBonificaciones)
  }, [])

  const movimientosUsuario = user
    ? [
        ...deducciones
          .filter((d) => d.empleadoDocumento === user.documento)
          .map((d) => ({ id: `deduccion-${d.id}`, tipo: 'Deducción', valor: d.valor, descripcion: d.tipo, fecha: '', categoria: '' })),
        ...bonificaciones
          .filter((b) => b.empleadoDocumento === user.documento)
          .map((b) => ({ id: `bonificacion-${b.id}`, tipo: 'Bonificación', valor: b.valor, descripcion: b.tipo, fecha: '', categoria: '' })),
        ...pagos
          .filter((p) => {
            const nomina = nominas.find((n) => n.id === p.nominaId)
            return nomina?.empleadoDocumento === user.documento
          })
          .map((p) => ({ id: `pago-${p.id}`, tipo: 'Pago', valor: p.monto, descripcion: p.periodo, fecha: p.fecha, categoria: '' })),
      ]
    : []

  
  
    const handleRegister = async (userData) => {
  try {
    const response = await fetch('http://localhost:8080/api/auth/register', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        nombres: userData.nombres,
        tipoDocumento: userData.tipoDocumento, 
        documento: userData.documento,
        edad: Number(userData.edad) // Se asegura de enviar un número entero
      }),
    });

    // Si el servidor responde con un error, inspeccionamos qué nos dice
    if (!response.ok) {
      const errorText = await response.text();
      console.error("Detalle del error devuelto por el servidor:", errorText);
      return { success: false, message: 'Error al registrar el usuario en el servidor' };
    }

    const data = await response.json();
    
    // Tu backend devuelve un AuthResponseDTO. Ajustamos la lectura de su respuesta:
    return { 
      success: true, 
      message: data.mensaje || '¡Usuario registrado exitosamente!' 
    };

  } catch (error) {
    console.error('Error en la conexión:', error);
    return { success: false, message: 'No se pudo conectar con el servidor backend' };
  }
};

// ... Dentro de tu componente principal App ...

const handleLogin = async (documento) => {
    try {
      // 1. Llama a tu servicio fetch (que ya apunta a /api/auth/login)
      const data = await loginUser(documento);
      
      console.log("Respuesta real del DTO:", data); // <-- Deja este log para que veas la magia en la consola
      
      // 2. CORRECCIÓN CLAVE: Evaluamos 'data.success' y leemos 'data.user' tal como viene en tu DTO
      if (data && data.success) {
        setUser(data.user); // Guardamos el usuario usando la propiedad correcta en inglés
        
        return { 
          success: true, 
          message: data.message || '¡Bienvenido al sistema!' 
        };
      } else {
        // Si el backend explícitamente mandó success: false
        return { 
          success: false, 
          message: data.message || 'Número de documento o credenciales inválidas.' 
        };
      }
    } catch (error) {
      console.error('Error atrapado en handleLogin:', error);
      return { 
        success: false, 
        message: 'El número de documento no se encuentra registrado o el servidor está caído.' 
      };
    }
  };

// ... En tu return de JSX de App.jsx, asegúrate de pasarlo así:
// <Route path="/login" element={<Login onLogin={handleLogin} />} />

  const handleLogout = () => {
    logoutUser()
    setUser(null)
  }

  const handleAddEmployee = async (employeeData) => {
    const newEmployee = await addEmployee(employeeData)
    setEmployees((prev) => [...prev, newEmployee])
    return newEmployee
  }

  const handleAddCargo = async (cargoForm) => {
    try {
      // 1. Llamamos al servicio (que ya envía 'salarioBase' mapeado como número)
      const data = await addCargo(cargoForm);
      
      // 2. OJO AQUÍ: Asegúrate de actualizar el estado agregando el objeto completo que devuelve el Backend
      // El backend devuelve el objeto de dominio con 'id', 'nombre' y 'salarioBase'
      setCargos((prevCargos) => [...prevCargos, data]);
      
      // 3. CRUCIAL: Tienes que retornar 'data' para que Cargos.jsx reciba el objeto en el 'await'
      return data; 
      
    } catch (error) {
      console.error("Error en handleAddCargo de App.jsx:", error);
      throw error; // Propagamos el error para que lo capture el try/catch de la vista
    }
  };

  const handleAddNomina = async (nominaData) => {
    const newNomina = await addNomina(nominaData)
    setNominas((prev) => [...prev, newNomina])
    return newNomina
  }

  const handleAddPago = async (pagoData) => {
    const newPago = await addPago(pagoData)
    setPagos((prev) => [...prev, newPago])
    return newPago
  }

  const handleAddDeduccion = async (deduccionData) => {
    const newDeduccion = await addDeduccion(deduccionData)
    setDeducciones((prev) => [...prev, newDeduccion])
    return newDeduccion
  }

  const handleAddBonificacion = async (bonificacionData) => {
    const newBonificacion = await addBonificacion(bonificacionData)
    setBonificaciones((prev) => [...prev, newBonificacion])
    return newBonificacion
  }

  return (
    <>
      <Navbar user={user} onLogout={handleLogout} />
      <Routes>
        <Route path="/" element={<Inicio user={user} totalUsers={users.length} totalNominas={nominas.length} totalPagos={pagos.length} />} />
        <Route path="/register" element={<Registro onRegister={handleRegister} />} />
        <Route path="/login" element={<Login onLogin={handleLogin} />} />
        <Route path="/gastos" element={<PrivateRoute user={user}><MisGastos user={user} movimientos={movimientosUsuario} /></PrivateRoute>} />
        <Route path="/empleados" element={<PrivateRoute user={user}><Emplaeados employees={employees} cargos={cargos} onAddEmployee={handleAddEmployee} /></PrivateRoute>} />
        <Route path="/nomina" element={<PrivateRoute user={user}><Nomina employees={employees} nominas={nominas} onAddNomina={handleAddNomina} /></PrivateRoute>} />
        <Route path="/cargos" element={<PrivateRoute user={user}><Cargos cargos={cargos} onAddCargo={handleAddCargo} /></PrivateRoute>} />
        <Route path="/pagos" element={<PrivateRoute user={user}><Pagos nominas={nominas} pagos={pagos} deducciones={deducciones} bonificaciones={bonificaciones} onAddPago={handleAddPago} /></PrivateRoute>} />
        <Route path="/deducciones" element={<PrivateRoute user={user}><Deduccion employees={employees} deducciones={deducciones} onAddDeduccion={handleAddDeduccion} /></PrivateRoute>} />
        <Route path="/bonificaciones" element={<PrivateRoute user={user}><Bonificacion employees={employees} bonificaciones={bonificaciones} onAddBonificacion={handleAddBonificacion} /></PrivateRoute>} />
      </Routes>
    </>
  )
}

import { BASE } from './apiConfig.js'
 
export async function registerUser(userData) {
  const res = await fetch(`${BASE}/usuarios/registro`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(userData)
  })
  return res.json()
}
 
export async function loginUser(documento) {
  // Ajustamos la ruta para que coincida con @RequestMapping("/api/auth") y @PostMapping("/login")
  const res = await fetch(`${BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ documento }) // Envía el JSON que tu Map de Java leerá mediante payload.get("documento")
  })
  
  if (!res.ok) {
    // Si el servidor responde con error (ej. 400 o 500) lanzamos una excepción
    const errorText = await res.text();
    console.error("Error devuelto por el servidor:", errorText);
    throw new Error('El número de documento no se encuentra registrado');
  }

  return res.json()
}

 
export function getSessionUser() {
  const user = sessionStorage.getItem('user')
  return user ? JSON.parse(user) : null
}
 
export function saveSessionUser(user) {
  sessionStorage.setItem('user', JSON.stringify(user))
}
 
export function logoutUser() {
  sessionStorage.removeItem('user')
}
 
export async function getUsers() {
  const res = await fetch(`${BASE}/usuarios`)
  return res.json()
}
 
 
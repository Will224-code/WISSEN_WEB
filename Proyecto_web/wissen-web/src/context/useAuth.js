import { useContext } from 'react'
import { AuthContext } from './contexto.js'

// Devuelve { usuario, rol, cargando, entrar, registrar, salir, refrescar, negocioAbierto, abrirNegocio, cerrarNegocio }
export function useAuth() {
    const valor = useContext(AuthContext)
    if (!valor) throw new Error('useAuth debe usarse dentro de <AuthProvider>')
    return valor
}

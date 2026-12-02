import { useContext } from 'react'
import { AuthContext } from './contexto.js'

// Da acceso a la sesión: usuario, rol, negocio abierto y las acciones para entrar y salir.
export function useAuth() {
    const valor = useContext(AuthContext)
    if (!valor) throw new Error('useAuth debe usarse dentro de <AuthProvider>')
    return valor
}

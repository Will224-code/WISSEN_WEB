import { Navigate, useLocation } from 'react-router-dom'
import Cargando from '../components/Cargando'
import { useAuth } from '../context/useAuth'
import NoEncontrada from '../pages/NoEncontrada'

// nivel: 'visitante' (solo sin sesión) | 'usuario' | 'vendedor' (negocio abierto) | 'administrador'
// Sin sesión -> /entrar · con sesión pero sin permiso -> aviso SIS-04
export default function RutaProtegida({ nivel, children }) {
    const { usuario, rol, cargando, negocioAbierto } = useAuth()
    const ubicacion = useLocation()

    if (cargando) return <Cargando pantalla />

    if (nivel === 'visitante') {
        return usuario ? <Navigate to="/" replace /> : children
    }

    if (!usuario) {
        return <Navigate to="/entrar" replace state={{ desde: ubicacion.pathname }} />
    }

    const permitido =
        nivel === 'usuario' ||
        (nivel === 'vendedor' && Boolean(negocioAbierto)) ||
        (nivel === 'administrador' && rol === 'administrador')

    return permitido ? children : <NoEncontrada codigo="SIS-04" />
}

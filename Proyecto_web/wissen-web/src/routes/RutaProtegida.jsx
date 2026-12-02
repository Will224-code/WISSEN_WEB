import { Navigate, useLocation } from 'react-router-dom'
import ComponenteIndicadorCargando from '../components/comunes/ComponenteIndicadorCargando'
import { useAuth } from '../context/useAuth'
import PaginaNoEncontrada from '../pages/PaginaNoEncontrada'
import { nivelAdministrador, nivelUsuario, nivelVendedor, nivelVisitante, rolAdministrador } from '../lib/constantes'

// nivel: visitante (solo sin sesión), usuario, vendedor (negocio abierto) o administrador.
// Sin sesión manda a entrar; con sesión pero sin permiso muestra el aviso SIS-04.
export default function RutaProtegida({ nivel, children }) {
    const { usuario, rol, cargando, negocioAbierto } = useAuth()
    const ubicacion = useLocation()

    if (cargando) return <ComponenteIndicadorCargando pantalla />

    if (nivel === nivelVisitante) {
        return usuario ? <Navigate to="/" replace /> : children
    }

    if (!usuario) {
        return <Navigate to="/entrar" replace state={{ desde: ubicacion.pathname }} />
    }

    const permitido =
        nivel === nivelUsuario ||
        (nivel === nivelVendedor && Boolean(negocioAbierto)) ||
        (nivel === nivelAdministrador && rol === rolAdministrador)

    return permitido ? children : <PaginaNoEncontrada codigo="SIS-04" />
}

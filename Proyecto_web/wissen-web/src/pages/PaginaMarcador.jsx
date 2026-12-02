import { useNavigate } from 'react-router-dom'
import ComponenteBotonGeneral from '../components/formularios/ComponenteBotonGeneral'
import ComponenteBarraSuperior from '../components/estructura/ComponenteBarraSuperior'
import ComponenteEstructuraPagina from '../components/estructura/ComponenteEstructuraPagina'
import { useAuth } from '../context/useAuth'

// TEMPORAL: sustituye a las páginas que todavía no existen. Se borra cuando estén todas.
// conSalir: muestra «Cerrar sesión» (mientras no exista MiPerfil).
export default function PaginaMarcador({ titulo, conSalir = false }) {
    const navegar = useNavigate()
    const { usuario, salir } = useAuth()

    async function cerrarSesion() {
        await salir()
        navegar('/entrar')
    }

    return (
        <>
            <ComponenteBarraSuperior variante="catalogo" />
            <ComponenteEstructuraPagina>
                <h1>{titulo}</h1>
                <p>Esta página todavía no está hecha.</p>
                {usuario && (
                    <p>
                        Sesión abierta como {usuario.nombre} ({usuario.matricula}).
                    </p>
                )}
                {conSalir && (
                    <ComponenteBotonGeneral variante="contorno-peligro" onClick={cerrarSesion}>
                        Cerrar sesión
                    </ComponenteBotonGeneral>
                )}
            </ComponenteEstructuraPagina>
        </>
    )
}

import { useNavigate } from 'react-router-dom'
import Boton from '../components/Boton'
import BarraSuperior from '../components/estructura/BarraSuperior'
import Pagina from '../components/estructura/Pagina'
import { useAuth } from '../context/useAuth'

// TEMPORAL: sustituye a las páginas que todavía no existen. Se borra cuando estén todas.
// conSalir: muestra «Cerrar sesión» (mientras no exista MiPerfil).
export default function Marcador({ titulo, conSalir = false }) {
    const navegar = useNavigate()
    const { usuario, salir } = useAuth()

    async function cerrarSesion() {
        await salir()
        navegar('/entrar')
    }

    return (
        <>
            <BarraSuperior variante="catalogo" />
            <Pagina>
                <h1>{titulo}</h1>
                <p>Esta página todavía no está hecha.</p>
                {usuario && <p>Sesión abierta como {usuario.nombre} ({usuario.matricula}).</p>}
                {conSalir && (
                    <Boton variante="contorno-peligro" onClick={cerrarSesion}>
                        Cerrar sesión
                    </Boton>
                )}
            </Pagina>
        </>
    )
}

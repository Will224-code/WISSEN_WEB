import { useNavigate } from 'react-router-dom'
import Boton from '../components/Boton'
import Pagina from '../components/estructura/Pagina'
import BarraSuperior from '../components/estructura/BarraSuperior'
import { obtenerMensaje } from '../lib/mensajes'

// Versión mínima: se completa el domingo (con EstadoVacio).
// codigo: SIS-03 (no existe la página) o SIS-04 (sin permiso)
export default function NoEncontrada({ codigo = 'SIS-03' }) {
    const navegar = useNavigate()
    return (
        <>
            <BarraSuperior variante="catalogo" />
            <Pagina>
                <p>{obtenerMensaje(codigo)}</p>
                <Boton onClick={() => navegar('/')}>Ir al catálogo</Boton>
            </Pagina>
        </>
    )
}

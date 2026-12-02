import { useNavigate } from 'react-router-dom'
import ComponenteBotonGeneral from '../components/formularios/ComponenteBotonGeneral'
import ComponenteEstructuraPagina from '../components/estructura/ComponenteEstructuraPagina'
import ComponenteBarraSuperior from '../components/estructura/ComponenteBarraSuperior'
import { obtenerMensaje } from '../lib/mensajes'

// Versión mínima: se completa el domingo (con EstadoVacio).
// codigo: SIS-03 (no existe la página) o SIS-04 (sin permiso)
export default function PaginaNoEncontrada({ codigo = 'SIS-03' }) {
    const navegar = useNavigate()
    return (
        <>
            <ComponenteBarraSuperior variante="catalogo" />
            <ComponenteEstructuraPagina>
                <p>{obtenerMensaje(codigo)}</p>
                <ComponenteBotonGeneral onClick={() => navegar('/')}>Ir al catálogo</ComponenteBotonGeneral>
            </ComponenteEstructuraPagina>
        </>
    )
}

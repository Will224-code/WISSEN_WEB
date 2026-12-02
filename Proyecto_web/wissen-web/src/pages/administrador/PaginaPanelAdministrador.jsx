import { useCallback, useState } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import ComponenteMensajeAviso from '../../components/comunes/ComponenteMensajeAviso'
import ComponenteBarraSuperior from '../../components/estructura/ComponenteBarraSuperior'
import ComponenteEstructuraPagina from '../../components/estructura/ComponenteEstructuraPagina'
import { obtenerMensaje } from '../../lib/mensajes'
import { useCarga } from '../../hooks/useCarga'
import { contarRegistrosAdministracion } from '../../services/administracion'
import PaginaNoEncontrada from '../PaginaNoEncontrada'
import ComponenteSeccionAdministradores from '../../components/admin/ComponenteSeccionAdministradores'
import ComponenteSeccionBitacora from '../../components/admin/ComponenteSeccionBitacora'
import ComponenteSeccionCategorias from '../../components/admin/ComponenteSeccionCategorias'
import ComponenteSeccionNegocios from '../../components/admin/ComponenteSeccionNegocios'
import ComponenteSeccionPublicaciones from '../../components/admin/ComponenteSeccionPublicaciones'
import ComponenteSeccionReportes from '../../components/admin/ComponenteSeccionReportes'
import ComponenteSeccionUsuarios from '../../components/admin/ComponenteSeccionUsuarios'
import '../../styles/paginas/administrador/panel-administrador.css'

// Secciones del panel. El contador solo va donde la lista se carga completa (las publicaciones se cargan de 10 en 10).
const SECCIONES = [
    { id: 'publicaciones', etiqueta: 'Publicaciones', Componente: ComponenteSeccionPublicaciones, contador: false },
    { id: 'negocios', etiqueta: 'Negocios', Componente: ComponenteSeccionNegocios, contador: true },
    { id: 'usuarios', etiqueta: 'Usuarios', Componente: ComponenteSeccionUsuarios, contador: true },
    { id: 'categorias', etiqueta: 'Categorías', Componente: ComponenteSeccionCategorias, contador: true },
    {
        id: 'administradores',
        etiqueta: 'Administradores',
        Componente: ComponenteSeccionAdministradores,
        contador: true,
    },
    { id: 'bitacora', etiqueta: 'Bitácora', Componente: ComponenteSeccionBitacora, contador: true },
    { id: 'reportes', etiqueta: 'Reportes', Componente: ComponenteSeccionReportes, contador: false },
]

// /admin/:seccion · administrador
export default function PaginaPanelAdministrador() {
    const navegar = useNavigate()
    const { seccion } = useParams()
    const ubicacion = useLocation()
    // Si se llega desde un detalle tras una baja, el aviso viene en el estado de la navegación
    let avisoInicial = ''
    if (ubicacion.state && ubicacion.state.aviso) {
        avisoInicial = obtenerMensaje(ubicacion.state.aviso)
    }
    const [aviso, setAviso] = useState(avisoInicial)
    // Contadores: primero los de la carga inicial; cada sección los actualiza cuando recarga su lista
    const iniciales = useCarga(contarRegistrosAdministracion).datos
    const [actualizados, setActualizados] = useState({})

    const actual = SECCIONES.find((seccionPanel) => seccionPanel.id === seccion)

    const alAvisar = useCallback((codigo, datos) => setAviso(obtenerMensaje(codigo, datos)), [])
    const alContar = useCallback(
        (cantidad) => setActualizados((anteriores) => ({ ...anteriores, [seccion]: cantidad })),
        [seccion],
    )

    // Sección desconocida
    if (!actual) return <PaginaNoEncontrada />

    const pestanas = []
    for (const seccionPanel of SECCIONES) {
        // Solo algunas secciones muestran contador: el actualizado, o el de la carga inicial
        let contador
        if (seccionPanel.contador) {
            contador = actualizados[seccionPanel.id]

            if (contador === undefined && iniciales) {
                contador = iniciales[seccionPanel.id]
            }
        }

        pestanas.push({ id: seccionPanel.id, etiqueta: seccionPanel.etiqueta, contador })
    }
    const { Componente } = actual

    return (
        <>
            <ComponenteBarraSuperior
                variante="administrador"
                pestanas={pestanas}
                activa={actual.id}
                alElegir={(id) => navegar(`/admin/${id}`)}
            />
            <ComponenteEstructuraPagina>
                {/* key: al cambiar de sección se vuelve a cargar y se limpian los filtros */}
                <Componente key={actual.id} alAvisar={alAvisar} alContar={alContar} />
            </ComponenteEstructuraPagina>
            <ComponenteMensajeAviso mensaje={aviso} alCerrar={() => setAviso('')} />
        </>
    )
}

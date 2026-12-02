import { useCallback, useState } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import Aviso from '../../components/Aviso'
import BarraSuperior from '../../components/estructura/BarraSuperior'
import Pagina from '../../components/estructura/Pagina'
import { rolAdministrador } from '../../lib/constantes'
import { obtenerMensaje } from '../../lib/mensajes'
import { useCarga } from '../../lib/useCarga'
import { listarAdministradores, listarBitacora } from '../../services/administracion'
import { listarCategorias } from '../../services/categorias'
import { listarNegocios } from '../../services/negocios'
import { listarUsuarios } from '../../services/usuarios'
import NoEncontrada from '../NoEncontrada'
import SeccionAdministradores from './secciones/SeccionAdministradores'
import SeccionBitacora from './secciones/SeccionBitacora'
import SeccionCategorias from './secciones/SeccionCategorias'
import SeccionNegocios from './secciones/SeccionNegocios'
import SeccionPublicaciones from './secciones/SeccionPublicaciones'
import SeccionUsuarios from './secciones/SeccionUsuarios'
import '../../styles/paginas/admin/panel-administrador.css'

// Secciones del panel (sin «Reportes», recortada). `contador`: solo donde la lista se carga completa
// (las publicaciones se cargan de 10 en 10, así que no llevan contador).
const SECCIONES = [
    { id: 'publicaciones', etiqueta: 'Publicaciones', Componente: SeccionPublicaciones, contador: false },
    { id: 'negocios', etiqueta: 'Negocios', Componente: SeccionNegocios, contador: true },
    { id: 'usuarios', etiqueta: 'Usuarios', Componente: SeccionUsuarios, contador: true },
    { id: 'categorias', etiqueta: 'Categorías', Componente: SeccionCategorias, contador: true },
    { id: 'administradores', etiqueta: 'Administradores', Componente: SeccionAdministradores, contador: true },
    { id: 'bitacora', etiqueta: 'Bitácora', Componente: SeccionBitacora, contador: true },
]

// Cuántos hay de cada cosa, para mostrar el número en todas las pestañas desde el principio
async function cargarContadores() {
    const [negocios, usuarios, categorias, administradores, bitacora] = await Promise.all([
        listarNegocios(),
        listarUsuarios(),
        listarCategorias(),
        listarAdministradores(),
        listarBitacora(),
    ])
    return {
        datos: {
            negocios: negocios.datos?.length,
            usuarios: usuarios.datos?.filter((u) => u.rol !== rolAdministrador).length,
            categorias: categorias.datos?.length,
            administradores: administradores.datos?.length,
            bitacora: bitacora.datos?.length,
        },
        error: null,
    }
}

// Pantallas 29–34 · /admin/:seccion · solo administrador (RutaProtegida)
export default function PanelAdministrador() {
    const navegar = useNavigate()
    const { seccion } = useParams()
    const ubicacion = useLocation()
    // Si se llega desde un detalle tras una baja, el aviso viene en el estado de la navegación
    const [aviso, setAviso] = useState(() =>
        ubicacion.state?.aviso ? obtenerMensaje(ubicacion.state.aviso) : '',
    )
    // Contadores: primero los de la carga inicial; cada sección los actualiza cuando recarga su lista
    const iniciales = useCarga(cargarContadores).datos
    const [actualizados, setActualizados] = useState({})

    const actual = SECCIONES.find((s) => s.id === seccion)

    const alAvisar = useCallback((codigo, datos) => setAviso(obtenerMensaje(codigo, datos)), [])
    const alContar = useCallback(
        (cantidad) => setActualizados((anteriores) => ({ ...anteriores, [seccion]: cantidad })),
        [seccion],
    )

    // Sección desconocida
    if (!actual) return <NoEncontrada />

    const pestanas = SECCIONES.map((s) => ({
        id: s.id,
        etiqueta: s.etiqueta,
        contador: s.contador ? (actualizados[s.id] ?? iniciales?.[s.id]) : undefined,
    }))
    const { Componente } = actual

    return (
        <>
            <BarraSuperior variante="administrador" pestanas={pestanas} activa={actual.id} alElegir={(id) => navegar(`/admin/${id}`)} />
            <Pagina>
                {/* key: al cambiar de sección se vuelve a cargar y se limpian los filtros */}
                <Componente key={actual.id} alAvisar={alAvisar} alContar={alContar} />
            </Pagina>
            <Aviso mensaje={aviso} alCerrar={() => setAviso('')} />
        </>
    )
}

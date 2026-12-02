import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/useAuth'
import Avatar from '../Avatar'
import Boton from '../Boton'
import FotoNegocio from '../FotoNegocio'
import Icono from '../Icono'
import Marca from './Marca.jsx'
import Pestanas from './Pestanas.jsx'
import { rolAdministrador } from '../../lib/constantes'
import '../../styles/piezas/barra-superior.css'

const PESTANAS_CATALOGO = [
    { id: 'catalogo', etiqueta: 'Catálogo' },
    { id: 'negocios', etiqueta: 'Negocios' },
]
const RUTAS_CATALOGO = { catalogo: '/', negocios: '/negocios' }

const PESTANAS_NEGOCIO = [
    { id: 'panel', etiqueta: 'Panel inicial' },
    { id: 'configuracion', etiqueta: 'Configuración' },
]

// Barra superior de toda la aplicación.
// variante:
//   catalogo (marca + pestañas + sesión) | detalle (Volver + logo + sesión) | perfil (logo + «Mi perfil» + avatar)
//   negocio (foto y nombre del negocio + pestañas «Panel inicial» y «Configuración»)
//   administrador (morada: «Modo administrador», pestañas con contador y «Salir del panel»)
//   administrador-detalle (morada: Volver + «Modo administrador» + «Salir del panel»)
// activa: catalogo → 'catalogo' | 'negocios' · negocio → 'panel' | 'configuracion' · administrador → id de la pestaña
// negocio: fila del negocio abierto (solo variante negocio)
// pestanas, alElegir: pestañas del panel (solo variante administrador) · alVolver: solo administrador-detalle
export default function BarraSuperior({
    variante = 'catalogo',
    activa,
    negocio,
    pestanas = [],
    alElegir,
    alVolver,
}) {
    const navegar = useNavigate()
    const { usuario, rol } = useAuth()
    const fotoUsuario = usuario?.foto_perfil || undefined

    // ---------- Negocio ----------
    if (variante === 'negocio') {
        const base = `/mi-negocio/${negocio.id_negocio}`
        return (
            <header className="barra-superior barra-superior--negocio">
                <div className="barra-superior__identidad">
                    <FotoNegocio foto={negocio.foto_negocio} tamano="chico" />
                    <b className="barra-superior__nombre">{negocio.nombre}</b>
                </div>
                <div className="barra-superior__pestanas">
                    <Pestanas
                        pestanas={PESTANAS_NEGOCIO}
                        activa={activa ?? 'panel'}
                        alElegir={(id) => navegar(id === 'panel' ? base : `${base}/configuracion`)}
                        etiqueta="Secciones del negocio"
                    />
                </div>
            </header>
        )
    }

    // ---------- Administrador ----------
    if (variante === 'administrador' || variante === 'administrador-detalle') {
        const salir = (
            <Boton variante="contorno" chico className="barra-superior__boton" onClick={() => navegar('/')}>
                <Icono nombre="salir" /> Salir del panel
            </Boton>
        )

        if (variante === 'administrador-detalle') {
            return (
                <header className="barra-superior barra-superior--administrador">
                    <Boton
                        variante="contorno"
                        chico
                        className="barra-superior__boton"
                        onClick={() => (alVolver ? alVolver() : navegar(-1))}
                    >
                        <Icono nombre="atras" /> Volver
                    </Boton>
                    <b className="barra-superior__modo">Modo administrador</b>
                    {salir}
                </header>
            )
        }

        return (
            <header className="barra-superior barra-superior--administrador barra-superior--panel">
                <div className="barra-superior__identidad">
                    <span className="barra-superior__logo">
                        <Icono nombre="libreta" />
                    </span>
                    <b className="barra-superior__modo">Modo administrador</b>
                </div>
                <Pestanas
                    variante="administrador"
                    className="barra-superior__pestanas-admin"
                    pestanas={pestanas}
                    activa={activa}
                    alElegir={alElegir}
                    etiqueta="Secciones del panel de administrador"
                />
                {salir}
            </header>
        )
    }

    // ---------- Catálogo, detalle y perfil ----------
    const sesion = usuario ? (
        <div className="barra-superior__sesion">
            {rol === rolAdministrador && variante === 'catalogo' && (
                <Boton variante="opciones" chico onClick={() => navegar('/admin/publicaciones')}>
                    Ver panel de administrador
                </Boton>
            )}
            <button type="button" className="barra-superior__enlace" onClick={() => navegar('/perfil')}>
                Mi perfil
            </button>
            <Avatar foto={fotoUsuario} alPulsar={() => navegar('/perfil')} etiqueta="Mi perfil" />
        </div>
    ) : (
        <Boton variante="contorno" chico onClick={() => navegar('/entrar')}>
            Iniciar sesión
        </Boton>
    )

    const marca = (
        <button
            type="button"
            className="barra-superior__marca"
            onClick={() => navegar('/')}
            aria-label="Wissen, ir al catálogo"
        >
            <Marca />
        </button>
    )

    if (variante === 'detalle') {
        return (
            <header className="barra-superior">
                <button type="button" className="barra-superior__enlace" onClick={() => navegar(-1)}>
                    <Icono nombre="atras" /> Volver
                </button>
                {marca}
                {sesion}
            </header>
        )
    }

    if (variante === 'perfil') {
        return (
            <header className="barra-superior">
                {marca}
                <span className="barra-superior__titulo">Mi perfil</span>
                <Avatar foto={fotoUsuario} />
            </header>
        )
    }

    return (
        <header className="barra-superior">
            {marca}
            <div className="barra-superior__pestanas">
                <Pestanas
                    pestanas={PESTANAS_CATALOGO}
                    activa={activa ?? 'catalogo'}
                    alElegir={(id) => navegar(RUTAS_CATALOGO[id])}
                    etiqueta="Secciones del catálogo"
                />
            </div>
            {sesion}
        </header>
    )
}

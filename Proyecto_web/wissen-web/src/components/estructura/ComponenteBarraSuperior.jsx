import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/useAuth'
import ComponenteImagenAvatar from '../comunes/ComponenteImagenAvatar'
import ComponenteBotonGeneral from '../formularios/ComponenteBotonGeneral'
import ComponenteImagenNegocio from '../negocio/ComponenteImagenNegocio'
import ComponenteIconoSimbolo from '../comunes/ComponenteIconoSimbolo'
import ComponenteImagenMarca from './ComponenteImagenMarca.jsx'
import { rolAdministrador } from '../../lib/constantes'
import '../../styles/componentes/estructura/barra-superior.css'
import '../../styles/componentes/estructura/pestanas.css'

const PESTANAS_CATALOGO = [
    { id: 'catalogo', etiqueta: 'Catálogo' },
    { id: 'negocios', etiqueta: 'Negocios' },
]
const RUTAS_CATALOGO = { catalogo: '/', negocios: '/negocios' }

const PESTANAS_NEGOCIO = [
    { id: 'panel', etiqueta: 'Panel inicial' },
    { id: 'configuracion', etiqueta: 'Configuración' },
]

// variante: separador (cuelgan de la barra azul) | administrador (sobre la barra morada)
// pestanas: [{ id, etiqueta, contador? }] · activa: id · alElegir(id)
function ComponenteMenuPestanas({
    variante = 'separador',
    pestanas,
    activa,
    alElegir,
    etiqueta = 'Secciones',
    className = '',
}) {
    return (
        <div
            className={['pestanas', `pestanas--${variante}`, className].filter(Boolean).join(' ')}
            role="tablist"
            aria-label={etiqueta}
        >
            {pestanas.map((pestana) => {
                const esActiva = pestana.id === activa
                return (
                    <button
                        key={pestana.id}
                        type="button"
                        role="tab"
                        aria-selected={esActiva}
                        className={['pestanas__boton', esActiva && 'es-activa'].filter(Boolean).join(' ')}
                        onClick={() => alElegir?.(pestana.id)}
                    >
                        {pestana.etiqueta}
                        {pestana.contador !== undefined && (
                            <span className="pestanas__contador">{pestana.contador}</span>
                        )}
                    </button>
                )
            })}
        </div>
    )
}

// Barra superior de toda la aplicación.
// variante:
//   catalogo (marca + pestañas + sesión) | detalle (Volver + logo + sesión) | perfil (logo + «Mi perfil» + avatar)
//   negocio (foto y nombre del negocio + pestañas «Panel inicial» y «Configuración»)
//   administrador (morada: «Modo administrador», pestañas con contador y «Salir del panel»)
//   administrador-detalle (morada: Volver + «Modo administrador» + «Salir del panel»)
// activa: catalogo → 'catalogo' | 'negocios' · negocio → 'panel' | 'configuracion' · administrador → id de la pestaña
// negocio: fila del negocio abierto (solo variante negocio)
// pestanas, alElegir: pestañas del panel (solo variante administrador) · alVolver: solo administrador-detalle
export default function ComponenteBarraSuperior({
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
                    <ComponenteImagenNegocio foto={negocio.foto_negocio} tamano="chico" />
                    <b className="barra-superior__nombre">{negocio.nombre}</b>
                </div>
                <div className="barra-superior__pestanas">
                    <ComponenteMenuPestanas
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
            <ComponenteBotonGeneral
                variante="contorno"
                chico
                className="barra-superior__boton"
                onClick={() => navegar('/')}
            >
                <ComponenteIconoSimbolo nombre="salir" /> Salir del panel
            </ComponenteBotonGeneral>
        )

        if (variante === 'administrador-detalle') {
            return (
                <header className="barra-superior barra-superior--administrador">
                    <ComponenteBotonGeneral
                        variante="contorno"
                        chico
                        className="barra-superior__boton"
                        onClick={() => (alVolver ? alVolver() : navegar(-1))}
                    >
                        <ComponenteIconoSimbolo nombre="atras" /> Volver
                    </ComponenteBotonGeneral>
                    <b className="barra-superior__modo">Modo administrador</b>
                    {salir}
                </header>
            )
        }

        return (
            <header className="barra-superior barra-superior--administrador barra-superior--panel">
                <div className="barra-superior__identidad">
                    <span className="barra-superior__logo">
                        <ComponenteIconoSimbolo nombre="libreta" />
                    </span>
                    <b className="barra-superior__modo">Modo administrador</b>
                </div>
                <ComponenteMenuPestanas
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
                <ComponenteBotonGeneral variante="opciones" chico onClick={() => navegar('/admin/publicaciones')}>
                    Ver panel de administrador
                </ComponenteBotonGeneral>
            )}
            <button type="button" className="barra-superior__enlace" onClick={() => navegar('/perfil')}>
                Mi perfil
            </button>
            <ComponenteImagenAvatar foto={fotoUsuario} alPulsar={() => navegar('/perfil')} etiqueta="Mi perfil" />
        </div>
    ) : (
        <ComponenteBotonGeneral variante="contorno" chico onClick={() => navegar('/entrar')}>
            Iniciar sesión
        </ComponenteBotonGeneral>
    )

    const marca = (
        <button
            type="button"
            className="barra-superior__marca"
            onClick={() => navegar('/')}
            aria-label="Wissen, ir al catálogo"
        >
            <ComponenteImagenMarca />
        </button>
    )

    if (variante === 'detalle') {
        return (
            <header className="barra-superior">
                <button type="button" className="barra-superior__enlace" onClick={() => navegar(-1)}>
                    <ComponenteIconoSimbolo nombre="atras" /> Volver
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
                <ComponenteImagenAvatar foto={fotoUsuario} />
            </header>
        )
    }

    return (
        <header className="barra-superior">
            {marca}
            <div className="barra-superior__pestanas">
                <ComponenteMenuPestanas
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

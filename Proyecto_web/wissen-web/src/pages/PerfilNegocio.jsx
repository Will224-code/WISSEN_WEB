import { useCallback, useEffect, useMemo, useState } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import Alerta from '../components/Alerta'
import Boton from '../components/Boton'
import Cargando from '../components/Cargando'
import Credencial from '../components/Credencial'
import EstadoVacio from '../components/EstadoVacio'
import Icono from '../components/Icono'
import Ruta from '../components/estructura/Ruta'
import TarjetaPublicacion from '../components/TarjetaPublicacion'
import VentanaBaja from '../components/admin/VentanaBaja'
import ZonaBaja from '../components/admin/ZonaBaja'
import BarraSuperior from '../components/estructura/BarraSuperior'
import Pagina from '../components/estructura/Pagina'
import { obtenerMensaje } from '../lib/mensajes'
import { darBajaNegocio, obtenerNegocio } from '../services/negocios'
import { listarPublicaciones } from '../services/publicaciones'
import NoEncontrada from './NoEncontrada'
import '../styles/paginas/perfil-negocio.css'

// Debe coincidir con las publicaciones que pide el servicio por página
const POR_PAGINA = 10

// Pide datos con `cargar` cada vez que cambia `cargar` o `version`.
function useConsulta(cargar, version = 0) {
    const solicitud = useMemo(() => ({ cargar, version }), [cargar, version])
    const [resultado, setResultado] = useState({ solicitud: null, datos: null, error: '' })

    useEffect(() => {
        let activo = true
        solicitud.cargar().then(({ datos, error }) => {
            if (activo) setResultado({ solicitud, datos, error: error ?? '' })
        })
        return () => {
            activo = false
        }
    }, [solicitud])

    const cargando = resultado.solicitud !== solicitud
    return { solicitud, datos: cargando ? null : resultado.datos, error: cargando ? '' : resultado.error, cargando }
}

// Pantalla 28 · /negocio/:id · todos
// modoAdministrador (pantalla 39, ruta /admin/negocio/:id): barra morada, publicaciones que abren
// su detalle de administrador y zona de baja del negocio.
export default function PerfilNegocio({ modoAdministrador = false }) {
    const { id } = useParams()
    const navegar = useNavigate()
    const ubicacion = useLocation()
    const [versionPublicaciones, setVersionPublicaciones] = useState(0)
    // Modo administrador: baja pendiente de confirmar
    const [bajaNegocio, setBajaNegocio] = useState(false)

    const pedirNegocio = useCallback(() => obtenerNegocio({ idNegocio: id }), [id])
    const negocio = useConsulta(pedirNegocio)

    const pedirPublicaciones = useCallback(() => listarPublicaciones({ idNegocio: id, pagina: 1 }), [id])
    const primera = useConsulta(pedirPublicaciones, versionPublicaciones)

    // «Ver más»: páginas siguientes, ligadas a la primera con la que se pidieron
    const [extra, setExtra] = useState({ base: null, lista: [], pagina: 1, hayMas: false })
    const [cargandoMas, setCargandoMas] = useState(false)
    const [errorMas, setErrorMas] = useState('')

    const listaPrimera = primera.datos ?? []
    const extraVigente = !primera.cargando && extra.base === primera.solicitud
    const publicaciones = [...listaPrimera, ...(extraVigente ? extra.lista : [])]
    const pagina = extraVigente ? extra.pagina : 1
    const hayMas = primera.cargando || primera.error ? false : extraVigente ? extra.hayMas : listaPrimera.length === POR_PAGINA

    async function verMas() {
        setCargandoMas(true)
        setErrorMas('')
        const { datos, error } = await listarPublicaciones({ idNegocio: id, pagina: pagina + 1 })
        setCargandoMas(false)
        if (error) {
            setErrorMas(obtenerMensaje('SIS-01'))
            return
        }
        const idsCargados = new Set(publicaciones.map((p) => p.id_publicacion))
        setExtra({
            base: primera.solicitud,
            lista: [...(extraVigente ? extra.lista : []), ...datos.filter((p) => !idsCargados.has(p.id_publicacion))],
            pagina: pagina + 1,
            hayMas: datos.length === POR_PAGINA,
        })
    }

    // «Volver»: a la página anterior; si se abrió directo, al listado
    const listado = modoAdministrador ? '/admin/negocios' : '/negocios'
    function volver() {
        if (ubicacion.key === 'default') navegar(listado)
        else navegar(-1)
    }

    const barra = modoAdministrador ? (
        <BarraSuperior variante="administrador-detalle" alVolver={() => navegar('/admin/negocios')} />
    ) : (
        <BarraSuperior variante="catalogo" activa="negocios" />
    )

    if (negocio.cargando) {
        return (
            <>
                {barra}
                <Pagina>
                    <div className="perfil-negocio__cargando">
                        <Cargando />
                    </div>
                </Pagina>
            </>
        )
    }

    if (negocio.error || !negocio.datos) {
        return <NoEncontrada codigo="SIS-03" />
    }

    return (
        <>
            {barra}
            <Pagina className="perfil-negocio">
                <div className="perfil-negocio__volver">
                    <Boton variante="contorno" chico onClick={volver}>
                        <Icono nombre="atras" /> Volver
                    </Boton>
                    <Ruta className="perfil-negocio__ruta" pasos={[{ etiqueta: 'Negocios', a: listado }, { etiqueta: negocio.datos.nombre }]} />
                </div>

                <Credencial negocio={negocio.datos} />

                <h2 className="perfil-negocio__subtitulo">
                    Publicaciones{' '}
                    {!primera.cargando && !primera.error && <span className="perfil-negocio__cantidad">({publicaciones.length})</span>}
                </h2>

                <div className="perfil-negocio__publicaciones">
                    {primera.cargando && <Cargando />}

                    {!primera.cargando && primera.error && (
                        <div className="perfil-negocio__error">
                            <Alerta mensaje={obtenerMensaje('SIS-01')} />
                            <Boton variante="contorno" onClick={() => setVersionPublicaciones((v) => v + 1)}>
                                Reintentar
                            </Boton>
                        </div>
                    )}

                    {!primera.cargando && !primera.error && publicaciones.length === 0 && <EstadoVacio mensaje="VAC-06" />}

                    {publicaciones.length > 0 && (
                        <div className="rejilla-fichas perfil-negocio__rejilla">
                            {publicaciones.map((publicacion) => (
                                <TarjetaPublicacion
                                    key={publicacion.id_publicacion}
                                    publicacion={publicacion}
                                    alPulsar={(p) => navegar(`${modoAdministrador ? '/admin/publicacion' : '/publicacion'}/${p.id_publicacion}`)}
                                />
                            ))}
                        </div>
                    )}

                    {hayMas && (
                        <div className="perfil-negocio__mas">
                            <Alerta mensaje={errorMas} />
                            <Boton variante="contorno" onClick={verMas} disabled={cargandoMas}>
                                {cargandoMas ? 'Cargando…' : 'Ver más'}
                            </Boton>
                        </div>
                    )}
                </div>

                {modoAdministrador && (
                    <ZonaBaja
                        texto={
                            hayMas || primera.cargando || primera.error
                                ? 'Se borrarán también sus publicaciones.'
                                : `Se borrarán también sus ${publicaciones.length} publicaciones.`
                        }
                        textoBoton="Eliminar negocio"
                        alPulsar={() => setBajaNegocio(true)}
                    />
                )}
            </Pagina>

            {modoAdministrador && bajaNegocio && (
                <VentanaBaja
                    tipo="negocio"
                    nombre={negocio.datos.nombre}
                    ejecutar={() => darBajaNegocio({ idNegocio: negocio.datos.id_negocio })}
                    alTerminar={() => navegar('/admin/negocios', { state: { aviso: 'AVI-02' } })}
                    alCancelar={() => setBajaNegocio(false)}
                />
            )}
        </>
    )
}

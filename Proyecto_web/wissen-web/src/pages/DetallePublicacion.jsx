import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import Alerta from '../components/Alerta'
import Aviso from '../components/Aviso'
import Boton from '../components/Boton'
import Cargando from '../components/Cargando'
import Comentario from '../components/Comentario'
import BotonRed from '../components/BotonRed'
import DatoContacto from '../components/DatoContacto'
import Estrellas from '../components/Estrellas'
import Etiqueta from '../components/Etiqueta'
import FormularioComentario from '../components/FormularioComentario'
import Galeria from '../components/Galeria'
import Hoja from '../components/estructura/Hoja'
import Icono from '../components/Icono'
import Ordenar from '../components/Ordenar'
import Precio from '../components/Precio'
import Ruta from '../components/estructura/Ruta'
import Tarjeta from '../components/Tarjeta'
import VentanaConfirmacion from '../components/VentanaConfirmacion'
import VentanaBaja from '../components/admin/VentanaBaja'
import ZonaBaja from '../components/admin/ZonaBaja'
import BarraSuperior from '../components/estructura/BarraSuperior'
import Pagina from '../components/estructura/Pagina'
import { useAuth } from '../context/useAuth'
import { obtenerMensaje } from '../lib/mensajes'
import { primeraDeCadaRed } from '../lib/redes'
import { enlaceWhatsApp } from '../lib/whatsapp'
import {
    calificarPublicacion,
    obtenerMiCalificacion,
    obtenerPromedioPublicacion,
} from '../services/calificaciones'
import { crearComentario, darBajaComentario, eliminarComentario, listarComentarios } from '../services/comentarios'
import { darBajaPublicacion, obtenerPublicacion } from '../services/publicaciones'
import { registrarClicPublicacion, registrarVistaPublicacion } from '../services/reportes'
import NoEncontrada from './NoEncontrada'
import '../styles/paginas/detalle-publicacion.css'

// Pide datos con `cargar` (función estable, hecha con useCallback) cada vez que cambia
// `cargar` o `version` (subir la versión sirve para volver a pedir los mismos datos).
// Mientras no llega la respuesta, `cargando` es verdadero (se deriva, sin cambiar estado en el efecto).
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
    return { datos: cargando ? null : resultado.datos, error: cargando ? '' : resultado.error, cargando }
}

const formatoFecha = new Intl.DateTimeFormat('es-MX', { day: 'numeric', month: 'long', year: 'numeric' })

// Nombre del autor de un comentario (como lo muestra la pieza Comentario)
function nombreAutor(autor) {
    const nombre = [autor?.nombre, autor?.apellido_paterno].filter(Boolean).join(' ')
    return nombre || 'un usuario'
}

// Pantallas 20 y 21 · /publicacion/:id · todos
// modoAdministrador (pantalla 38, ruta /admin/publicacion/:id): barra morada, sin calificar ni comentar,
// «Eliminar» en cada comentario y zona de baja de la publicación.
export default function DetallePublicacion({ modoAdministrador = false }) {
    const { id } = useParams()
    const navegar = useNavigate()
    const { usuario } = useAuth()
    const idUsuario = usuario?.id_usuario

    const [versionCalificaciones, setVersionCalificaciones] = useState(0)
    const [versionComentarios, setVersionComentarios] = useState(0)
    const [orden, setOrden] = useState('recientes')
    const [verAvisoRegistro, setVerAvisoRegistro] = useState(false)
    const [miEleccion, setMiEleccion] = useState(null)
    const [errorCalificar, setErrorCalificar] = useState('')
    const [errorComentarios, setErrorComentarios] = useState('')
    // Modo administrador: bajas pendientes de confirmar y aviso de éxito
    const [bajaPublicacion, setBajaPublicacion] = useState(false)
    const [bajaComentario, setBajaComentario] = useState(null)
    const [aviso, setAviso] = useState('')

    // ---- Datos ----
    const pedirPublicacion = useCallback(() => obtenerPublicacion({ idPublicacion: id }), [id])
    const publicacion = useConsulta(pedirPublicacion)

    // Se vuelve a pedir después de calificar (versionCalificaciones)
    const pedirPromedio = useCallback(() => obtenerPromedioPublicacion({ idPublicacion: id }), [id])
    const promedio = useConsulta(pedirPromedio, versionCalificaciones)

    const pedirMiCalificacion = useCallback(
        () => (idUsuario ? obtenerMiCalificacion({ idPublicacion: id }) : Promise.resolve({ datos: null, error: null })),
        [id, idUsuario],
    )
    const miCalificacion = useConsulta(pedirMiCalificacion)

    // Se vuelve a pedir después de comentar o eliminar (versionComentarios)
    const pedirComentarios = useCallback(() => listarComentarios({ idPublicacion: id, orden }), [id, orden])
    const comentarios = useConsulta(pedirComentarios, versionComentarios)

    // Una vista por publicación abierta (no en modo administrador)
    const vistaContada = useRef(null)
    useEffect(() => {
        if (modoAdministrador || vistaContada.current === id) return
        vistaContada.current = id
        registrarVistaPublicacion({ idPublicacion: id })
    }, [id, modoAdministrador])

    const barra = modoAdministrador ? (
        <BarraSuperior variante="administrador-detalle" alVolver={() => navegar('/admin/publicaciones')} />
    ) : (
        <BarraSuperior variante="detalle" />
    )

    // ---- Estados de la página ----
    if (publicacion.cargando) {
        return (
            <>
                {barra}
                <Pagina>
                    <div className="detalle__cargando">
                        <Cargando />
                    </div>
                </Pagina>
            </>
        )
    }

    if (publicacion.error || !publicacion.datos) {
        return <NoEncontrada codigo="SIS-03" />
    }

    const datos = publicacion.datos
    const negocio = datos.negocio ?? {}
    const redes = primeraDeCadaRed(negocio.red_social_negocio)
    const esVisitante = !usuario
    const esDueno = Boolean(usuario) && negocio.id_usuario === idUsuario
    // El administrador y el dueño no califican ni comentan
    const puedeOpinar = !modoAdministrador && !esDueno

    const miValor = miEleccion?.id === id ? miEleccion.valor : (miCalificacion.datos?.estrellas ?? 0)
    const valorPromedio = promedio.datos?.promedio ?? 0
    const cantidadCalificaciones = promedio.datos?.cantidad ?? 0
    const listaComentarios = comentarios.datos ?? []

    // ---- Acciones ----
    async function calificar(estrellas) {
        if (esVisitante) {
            setVerAvisoRegistro(true)
            return
        }
        setErrorCalificar('')
        setMiEleccion({ id, valor: estrellas })
        const { error } = await calificarPublicacion({ idPublicacion: datos.id_publicacion, estrellas })
        if (error) {
            setMiEleccion(null)
            setErrorCalificar(error)
            return
        }
        setVersionCalificaciones((v) => v + 1)
    }

    async function comentar(texto) {
        const { error } = await crearComentario({ idPublicacion: datos.id_publicacion, textoComentario: texto })
        if (error) return { error }
        setVersionComentarios((v) => v + 1)
        return { error: null }
    }

    async function borrarComentario(comentario) {
        setErrorComentarios('')
        const { error } = await eliminarComentario({ idComentario: comentario.id_comentario })
        if (error) {
            setErrorComentarios(error)
            return
        }
        setVersionComentarios((v) => v + 1)
    }

    return (
        <>
            {barra}
            <Pagina className="detalle">
                <Ruta
                    pasos={[
                        modoAdministrador
                            ? { etiqueta: 'Publicaciones', a: '/admin/publicaciones' }
                            : { etiqueta: 'Catálogo', a: '/' },
                        { etiqueta: datos.nombre },
                    ]}
                />

                {/* ---- Publicación ---- */}
                <Hoja className="detalle__hoja">
                    <Galeria imagenes={datos.imagen_publicacion} />

                    <div className="detalle__info">
                        <h1 className="detalle__nombre">{datos.nombre}</h1>
                        <div className="detalle__datos">
                            <Precio valor={datos.precio} />
                            {datos.tipo && <Etiqueta variante="tipo">{datos.tipo}</Etiqueta>}
                            {negocio.categoria?.nombre && <Etiqueta variante="categoria">{negocio.categoria.nombre}</Etiqueta>}
                        </div>
                        {modoAdministrador && datos.fecha_creacion && (
                            <p className="detalle__nota">
                                <Icono nombre="calendario" tamano="chico" /> Publicado el {formatoFecha.format(new Date(datos.fecha_creacion))}
                            </p>
                        )}
                        <p className="detalle__descripcion">{datos.descripcion}</p>

                        <Tarjeta className="detalle__vendedor">
                            <DatoContacto
                                icono="tienda"
                                nota="Vendido por"
                                valor={negocio.nombre}
                                a={`${modoAdministrador ? '/admin/negocio' : '/negocio'}/${negocio.id_negocio}`}
                                textoIr="Ver negocio"
                            />
                            <DatoContacto
                                resaltado
                                icono="telefono"
                                nota="Contacto del vendedor · pulsa para abrir WhatsApp"
                                valor={negocio.telefono}
                                vacio="Sin teléfono"
                                enlace={enlaceWhatsApp(negocio.telefono)}
                                alPulsarEnlace={() => registrarClicPublicacion({ idPublicacion: datos.id_publicacion })}
                            />
                            {redes.length > 0 && (
                                <div className="detalle__redes">
                                    {redes.map((r) => (
                                        <BotonRed key={r.red} red={r.red} enlace={r.enlace} />
                                    ))}
                                </div>
                            )}
                        </Tarjeta>
                    </div>
                </Hoja>

                {/* ---- Calificaciones y comentarios ---- */}
                <Tarjeta className="detalle__opiniones">
                    <section>
                        <h2 className="detalle__subtitulo">Calificaciones</h2>
                        <div className="detalle__promedio">
                            <b className="detalle__promedio-numero">{valorPromedio.toFixed(1)}</b>
                            <div>
                                <Estrellas valor={valorPromedio} />
                                <div className="detalle__nota">
                                    {cantidadCalificaciones} {cantidadCalificaciones === 1 ? 'calificación' : 'calificaciones'}
                                </div>
                            </div>
                        </div>

                        {puedeOpinar && (
                            <>
                                <p className="detalle__mi-calificacion">
                                    Tu calificación{' '}
                                    {esVisitante ? (
                                        <Icono nombre="candado" tamano="chico" />
                                    ) : (
                                        <span className="detalle__nota">(puedes cambiarla)</span>
                                    )}
                                </p>
                                <Estrellas modo="seleccion" valor={miValor} alElegir={calificar} etiqueta="Tu calificación" />
                                <Alerta mensaje={errorCalificar} />

                                <FormularioComentario
                                    bloqueado={esVisitante}
                                    alPulsarBloqueado={() => setVerAvisoRegistro(true)}
                                    alEnviar={comentar}
                                />
                            </>
                        )}
                    </section>

                    <section>
                        <div className="detalle__comentarios-cabecera">
                            <h2 className="detalle__subtitulo">
                                Comentarios <span className="detalle__nota">({listaComentarios.length})</span>
                            </h2>
                            <Ordenar valor={orden} alCambiar={setOrden} />
                        </div>

                        <Alerta mensaje={errorComentarios} />

                        {comentarios.cargando && <p className="detalle__nota">Cargando…</p>}

                        {!comentarios.cargando && comentarios.error && (
                            <div className="detalle__error">
                                <Alerta mensaje={obtenerMensaje('SIS-01')} />
                                <Boton variante="contorno" chico onClick={() => setVersionComentarios((v) => v + 1)}>
                                    Reintentar
                                </Boton>
                            </div>
                        )}

                        {!comentarios.cargando && !comentarios.error && listaComentarios.length === 0 && (
                            <p className="detalle__nota">
                                {modoAdministrador ? obtenerMensaje('VAC-07') : 'Aún no hay comentarios'}
                            </p>
                        )}

                        {listaComentarios.map((comentario) => (
                            <Comentario
                                key={comentario.id_comentario}
                                comentario={comentario}
                                variante={
                                    modoAdministrador
                                        ? 'administrador'
                                        : idUsuario && comentario.id_usuario === idUsuario
                                            ? 'propio'
                                            : 'normal'
                                }
                                alEliminar={borrarComentario}
                                alDarBaja={setBajaComentario}
                            />
                        ))}
                    </section>
                </Tarjeta>

                {modoAdministrador && (
                    <ZonaBaja
                        texto="Se borrarán también sus imágenes, calificaciones y comentarios."
                        textoBoton="Eliminar publicación"
                        alPulsar={() => setBajaPublicacion(true)}
                    />
                )}
            </Pagina>

            {modoAdministrador && bajaPublicacion && (
                <VentanaBaja
                    tipo="publicación"
                    nombre={datos.nombre}
                    ejecutar={() => darBajaPublicacion({ idPublicacion: datos.id_publicacion })}
                    alTerminar={() => navegar('/admin/publicaciones', { state: { aviso: 'AVI-02' } })}
                    alCancelar={() => setBajaPublicacion(false)}
                />
            )}

            {modoAdministrador && bajaComentario && (
                <VentanaBaja
                    tipo="comentario"
                    nombre={`«${bajaComentario.texto}», de ${nombreAutor(bajaComentario.autor)}`}
                    ejecutar={() => darBajaComentario({ idComentario: bajaComentario.id_comentario })}
                    alTerminar={() => {
                        setBajaComentario(null)
                        setAviso(obtenerMensaje('AVI-02'))
                        setVersionComentarios((v) => v + 1)
                    }}
                    alCancelar={() => setBajaComentario(null)}
                />
            )}

            <Aviso mensaje={aviso} alCerrar={() => setAviso('')} />

            {verAvisoRegistro && (
                <VentanaConfirmacion
                    icono="usuario"
                    tono="azul"
                    titulo="Regístrate para calificar y comentar"
                    texto="Necesitas una cuenta para dejar tu calificación y tu comentario."
                    textoConfirmar="Registrarse"
                    alConfirmar={() => navegar('/registro', { state: { desde: `/publicacion/${id}` } })}
                    alCancelar={() => setVerAvisoRegistro(false)}
                />
            )}
        </>
    )
}

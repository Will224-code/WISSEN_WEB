import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import Alerta from '../components/Alerta'
import Boton from '../components/Boton'
import Cargando from '../components/Cargando'
import Comentario from '../components/Comentario'
import ContactoVendedor from '../components/ContactoVendedor'
import Estrellas from '../components/Estrellas'
import Etiqueta from '../components/Etiqueta'
import FormularioComentario from '../components/FormularioComentario'
import Galeria from '../components/Galeria'
import Hoja from '../components/Hoja'
import Icono from '../components/Icono'
import Ordenar from '../components/Ordenar'
import Precio from '../components/Precio'
import Ruta from '../components/Ruta'
import Tarjeta from '../components/Tarjeta'
import VentanaConfirmacion from '../components/VentanaConfirmacion'
import BarraSuperior from '../components/estructura/BarraSuperior'
import Pagina from '../components/estructura/Pagina'
import { useAuth } from '../context/useAuth'
import { obtenerMensaje } from '../lib/mensajes'
import {
  calificarPublicacion,
  obtenerMiCalificacion,
  obtenerPromedioPublicacion,
} from '../services/calificaciones'
import { crearComentario, eliminarComentario, listarComentarios } from '../services/comentarios'
import { obtenerPublicacion } from '../services/publicaciones'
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

// Pantallas 20 y 21 · /publicacion/:id · todos
// modoAdministrador: lo agrega S (pantalla 38). Aquí solo oculta calificar y comentar.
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

  // ---- Estados de la página ----
  if (publicacion.cargando) {
    return (
      <>
        {!modoAdministrador && <BarraSuperior variante="detalle" />}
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
      {!modoAdministrador && <BarraSuperior variante="detalle" />}
      <Pagina className="detalle">
        <Ruta pasos={[{ etiqueta: 'Catálogo', a: '/' }, { etiqueta: datos.nombre }]} />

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
            <p className="detalle__descripcion">{datos.descripcion}</p>

            <Tarjeta className="detalle__vendedor">
              <Link className="detalle__negocio" to={`/negocio/${negocio.id_negocio}`}>
                <span className="detalle__negocio-icono">
                  <Icono nombre="tienda" />
                </span>
                <span className="detalle__negocio-texto">
                  <span className="detalle__nota">Vendido por</span>
                  <b>{negocio.nombre}</b>
                </span>
                <span className="detalle__ver">
                  Ver negocio <Icono nombre="siguiente" tamano="chico" />
                </span>
              </Link>
              <ContactoVendedor
                telefono={negocio.telefono}
                redes={negocio.red_social_negocio}
                alPulsarWhatsApp={() => registrarClicPublicacion({ idPublicacion: datos.id_publicacion })}
              />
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
              <p className="detalle__nota">Aún no hay comentarios</p>
            )}

            {listaComentarios.map((comentario) => (
              <Comentario
                key={comentario.id_comentario}
                comentario={comentario}
                variante={!modoAdministrador && idUsuario && comentario.id_usuario === idUsuario ? 'propio' : 'normal'}
                alEliminar={borrarComentario}
              />
            ))}
          </section>
        </Tarjeta>
      </Pagina>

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

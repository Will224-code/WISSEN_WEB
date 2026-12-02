import { useState } from 'react'
import ComponenteMensajeAlerta from '../comunes/ComponenteMensajeAlerta'
import ComponenteBotonGeneral from '../formularios/ComponenteBotonGeneral'
import { maximoCaracteresComentario, ordenComentariosAntiguos, ordenComentariosRecientes } from '../../lib/constantes'
import { obtenerMensaje } from '../../lib/mensajes'
import ComponenteImagenAvatar from '../comunes/ComponenteImagenAvatar'
import ComponenteSelectorEstrellas from './ComponenteSelectorEstrellas'
import { formatearFecha } from '../../lib/formato/formatoFecha'
import { obtenerNombreCorto } from '../../lib/formato/nombres'
import { armarClases } from '../../lib/formato/clases'
import '../../styles/componentes/formularios/campo.css'
import '../../styles/paginas/usuario/detalle-publicacion.css'
import '../../styles/componentes/publicacion/comentario.css'

// Cuadro para cambiar el texto de un comentario propio. alGuardar es async y devuelve { error }.
function ComponenteEdicionComentario({ comentario, alGuardar, alCancelar }) {
    const [texto, setTexto] = useState(comentario.texto)
    const [error, setError] = useState('')
    const [guardando, setGuardando] = useState(false)

    async function guardar() {
        if (!texto.trim()) {
            setError(obtenerMensaje('COM-01'))
            return
        }
        setError('')
        setGuardando(true)
        const respuesta = await alGuardar(comentario, texto.trim())
        setGuardando(false)
        if (respuesta?.error) setError(respuesta.error)
    }

    return (
        <article className="comentario">
            <div className="comentario__cuerpo">
                <div className="comentario__edicion">
                    <textarea
                        className="comentario__campo"
                        aria-label="Editar comentario"
                        maxLength={maximoCaracteresComentario}
                        value={texto}
                        disabled={guardando}
                        onChange={(evento) => setTexto(evento.target.value)}
                    />
                    <span className="comentario__contador">
                        {texto.length}/{maximoCaracteresComentario}
                    </span>
                </div>

                <ComponenteMensajeAlerta mensaje={error} />

                <div className="comentario__acciones-edicion">
                    <ComponenteBotonGeneral variante="confirmar" chico disabled={guardando} onClick={guardar}>
                        {guardando ? 'Guardando…' : 'Guardar'}
                    </ComponenteBotonGeneral>
                    <ComponenteBotonGeneral variante="contorno" chico disabled={guardando} onClick={alCancelar}>
                        Cancelar
                    </ComponenteBotonGeneral>
                </div>
            </div>
        </article>
    )
}

// Un comentario. Con variante propio el autor puede editarlo y eliminarlo, con administrador puede darlo de baja.
function ComponenteTarjetaComentario({
    comentario,
    variante = 'normal',
    alEliminar,
    alEditar,
    alDarBaja,
    calificacion,
    className = '',
}) {
    if (!comentario) return null

    const fecha = formatearFecha(comentario.fecha)
    // La acción del menú depende de quién ve el comentario
    let accion = null
    if (variante === 'propio') {
        accion = alEliminar
    } else if (variante === 'administrador') {
        accion = alDarBaja
    }

    return (
        <article className={armarClases(['comentario', className])}>
            <ComponenteImagenAvatar
                foto={comentario.autor?.foto_perfil}
                tamano="chico"
                className="comentario__avatar"
            />

            <div className="comentario__cuerpo">
                <div className="comentario__encabezado">
                    <span>
                        <b>{obtenerNombreCorto(comentario.autor) || 'Usuario'}</b>{' '}
                        {calificacion ? <ComponenteSelectorEstrellas valor={calificacion} /> : null}{' '}
                        {fecha && (
                            <time className="comentario__fecha" dateTime={comentario.fecha}>
                                · {fecha}
                            </time>
                        )}
                    </span>

                    {(accion || (variante === 'propio' && alEditar)) && (
                        <span className="comentario__acciones">
                            {variante === 'propio' && alEditar && (
                                <button
                                    type="button"
                                    className="comentario__editar"
                                    onClick={() => alEditar(comentario)}
                                >
                                    Editar
                                </button>
                            )}
                            {accion && (
                                <button
                                    type="button"
                                    className="comentario__eliminar"
                                    onClick={() => accion(comentario)}
                                >
                                    Eliminar
                                </button>
                            )}
                        </span>
                    )}
                </div>

                <div className="comentario__texto">{comentario.texto}</div>
            </div>
        </article>
    )
}

// Lista de comentarios de una publicación. obtenerVariante decide si cada uno es normal, propio o administrador.
export default function ComponenteSeccionComentarios({
    comentarios,
    orden,
    alCambiarOrden,
    errorAccion = '',
    mensajeSinComentarios,
    obtenerVariante,
    alEliminar,
    alEditar,
    alDarBaja,
    alReintentar,
}) {
    const [idEditando, setIdEditando] = useState(null)
    const listaComentarios = comentarios.datos ?? []

    // Guarda y cierra la edición solo si salió bien
    async function guardarEdicion(comentario, texto) {
        const respuesta = await alEditar(comentario, texto)
        if (!respuesta?.error) setIdEditando(null)
        return respuesta
    }

    return (
        <section>
            <div className="detalle__comentarios-cabecera">
                <h2 className="detalle__subtitulo">
                    Comentarios <span className="detalle__nota">({listaComentarios.length})</span>
                </h2>
                <label className="ordenar">
                    Ordenar por
                    <select
                        className="ordenar__lista"
                        value={orden}
                        onChange={(evento) => alCambiarOrden(evento.target.value)}
                    >
                        <option value={ordenComentariosRecientes}>Más recientes</option>
                        <option value={ordenComentariosAntiguos}>Más antiguos</option>
                    </select>
                </label>
            </div>

            <ComponenteMensajeAlerta mensaje={errorAccion} />

            {comentarios.cargando && <p className="detalle__nota">Cargando…</p>}

            {!comentarios.cargando && comentarios.error && (
                <div className="detalle__error">
                    <ComponenteMensajeAlerta mensaje={obtenerMensaje('SIS-01')} />
                    <ComponenteBotonGeneral variante="contorno" chico onClick={alReintentar}>
                        Reintentar
                    </ComponenteBotonGeneral>
                </div>
            )}

            {!comentarios.cargando && !comentarios.error && listaComentarios.length === 0 && (
                <p className="detalle__nota">{mensajeSinComentarios}</p>
            )}

            {listaComentarios.map((comentario) =>
                idEditando === comentario.id_comentario ? (
                    <ComponenteEdicionComentario
                        key={comentario.id_comentario}
                        comentario={comentario}
                        alGuardar={guardarEdicion}
                        alCancelar={() => setIdEditando(null)}
                    />
                ) : (
                    <ComponenteTarjetaComentario
                        key={comentario.id_comentario}
                        comentario={comentario}
                        variante={obtenerVariante(comentario)}
                        alEliminar={alEliminar}
                        alEditar={alEditar ? (elegido) => setIdEditando(elegido.id_comentario) : undefined}
                        alDarBaja={alDarBaja}
                    />
                ),
            )}
        </section>
    )
}

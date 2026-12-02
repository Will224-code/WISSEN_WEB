import ComponenteMensajeAlerta from '../comunes/ComponenteMensajeAlerta'
import ComponenteBotonGeneral from '../formularios/ComponenteBotonGeneral'
import { ordenComentariosAntiguos, ordenComentariosRecientes } from '../../lib/constantes'
import { obtenerMensaje } from '../../lib/mensajes'
import ComponenteImagenAvatar from '../comunes/ComponenteImagenAvatar'
import ComponenteSelectorEstrellas from './ComponenteSelectorEstrellas'
import { formatearFecha } from '../../lib/formatoFecha'
import { obtenerNombreCorto } from '../../lib/nombres'
import '../../styles/componentes/formularios/campo.css'
import '../../styles/paginas/usuario/detalle-publicacion.css'
import '../../styles/componentes/publicacion/comentario.css'

// Un comentario (.cmt del boceto).
// comentario: fila de listarComentarios (texto, fecha y autor o null)
// variante: normal | propio | administrador
// alEliminar(comentario): «Eliminar» del autor (variante propio)
// alDarBaja(comentario): «Eliminar» del administrador (variante administrador)
// calificacion: opcional; si llega, se muestran las estrellas del autor
function ComponenteTarjetaComentario({
    comentario,
    variante = 'normal',
    alEliminar,
    alDarBaja,
    calificacion,
    className = '',
}) {
    if (!comentario) return null

    const fecha = formatearFecha(comentario.fecha)
    const accion = variante === 'propio' ? alEliminar : variante === 'administrador' ? alDarBaja : null

    return (
        <article className={['comentario', className].filter(Boolean).join(' ')}>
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

                    {accion && (
                        <button type="button" className="comentario__eliminar" onClick={() => accion(comentario)}>
                            Eliminar
                        </button>
                    )}
                </div>

                <div className="comentario__texto">{comentario.texto}</div>
            </div>
        </article>
    )
}

// Lista de comentarios de una publicacion.
// comentarios: resultado de useComentarios ({ datos, error, cargando })
// orden / alCambiarOrden: orden elegido
// errorAccion: error al eliminar un comentario (se muestra arriba de la lista)
// mensajeSinComentarios: texto cuando no hay comentarios
// obtenerVariante(comentario): 'normal' | 'propio' | 'administrador'
// alEliminar / alDarBaja: acciones de cada comentario segun su variante
// alReintentar(): vuelve a pedir los comentarios
export default function ComponenteSeccionComentarios({
    comentarios,
    orden,
    alCambiarOrden,
    errorAccion = '',
    mensajeSinComentarios,
    obtenerVariante,
    alEliminar,
    alDarBaja,
    alReintentar,
}) {
    const listaComentarios = comentarios.datos ?? []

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

            {listaComentarios.map((comentario) => (
                <ComponenteTarjetaComentario
                    key={comentario.id_comentario}
                    comentario={comentario}
                    variante={obtenerVariante(comentario)}
                    alEliminar={alEliminar}
                    alDarBaja={alDarBaja}
                />
            ))}
        </section>
    )
}

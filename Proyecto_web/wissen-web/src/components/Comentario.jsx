import Avatar from './Avatar'
import Estrellas from './Estrellas'
import '../styles/piezas/comentario.css'

const formatoFecha = new Intl.DateTimeFormat('es-MX', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
})

function obtenerNombreAutor(autor) {
    if (!autor) return 'Usuario'
    const nombre = [autor.nombre, autor.apellido_paterno].filter(Boolean).join(' ')
    return nombre || 'Usuario'
}

function obtenerFechaLegible(fecha) {
    if (!fecha) return ''
    const fechaComoDato = new Date(fecha)
    return Number.isNaN(fechaComoDato.getTime()) ? '' : formatoFecha.format(fechaComoDato)
}

// Un comentario (.cmt del boceto).
// comentario: fila de listarComentarios (texto, fecha y autor o null)
// variante: normal | propio | administrador
// alEliminar(comentario): «Eliminar» del autor (variante propio)
// alDarBaja(comentario): «Eliminar» del administrador (variante administrador)
// calificacion: opcional; si llega, se muestran las estrellas del autor
export default function Comentario({
    comentario,
    variante = 'normal',
    alEliminar,
    alDarBaja,
    calificacion,
    className = '',
}) {
    if (!comentario) return null

    const fecha = obtenerFechaLegible(comentario.fecha)
    const accion =
        variante === 'propio' ? alEliminar : variante === 'administrador' ? alDarBaja : null

    return (
        <article className={['comentario', className].filter(Boolean).join(' ')}>
            <Avatar foto={comentario.autor?.foto_perfil} tamano="chico" className="comentario__avatar" />

            <div className="comentario__cuerpo">
                <div className="comentario__encabezado">
                    <span>
                        <b>{obtenerNombreAutor(comentario.autor)}</b>{' '}
                        {calificacion ? <Estrellas valor={calificacion} /> : null}{' '}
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

import ComponenteImagenAvatar from './ComponenteImagenAvatar'
import ComponenteSelectorEstrellas from './ComponenteSelectorEstrellas'
import { formatearFecha } from '../lib/formatoFecha'
import { obtenerNombreCorto } from '../lib/nombres'
import '../styles/componentes/publicacion/comentario.css'

// Un comentario (.cmt del boceto).
// comentario: fila de listarComentarios (texto, fecha y autor o null)
// variante: normal | propio | administrador
// alEliminar(comentario): «Eliminar» del autor (variante propio)
// alDarBaja(comentario): «Eliminar» del administrador (variante administrador)
// calificacion: opcional; si llega, se muestran las estrellas del autor
export default function ComponenteTarjetaComentario({
    comentario,
    variante = 'normal',
    alEliminar,
    alDarBaja,
    calificacion,
    className = '',
}) {
    if (!comentario) return null

    const fecha = formatearFecha(comentario.fecha)
    const accion =
        variante === 'propio' ? alEliminar : variante === 'administrador' ? alDarBaja : null

    return (
        <article className={['comentario', className].filter(Boolean).join(' ')}>
            <ComponenteImagenAvatar foto={comentario.autor?.foto_perfil} tamano="chico" className="comentario__avatar" />

            <div className="comentario__cuerpo">
                <div className="comentario__encabezado">
                    <span>
                        <b>{(obtenerNombreCorto(comentario.autor) || 'Usuario')}</b>{' '}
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

import Alerta from '../Alerta'
import Boton from '../Boton'
import Comentario from '../Comentario'
import Ordenar from '../Ordenar'
import { obtenerMensaje } from '../../lib/mensajes'
import '../../styles/paginas/detalle-publicacion.css'

// Lista de comentarios de una publicacion.
// comentarios: resultado de useComentarios ({ datos, error, cargando })
// orden / alCambiarOrden: orden elegido
// errorAccion: error al eliminar un comentario (se muestra arriba de la lista)
// mensajeSinComentarios: texto cuando no hay comentarios
// obtenerVariante(comentario): 'normal' | 'propio' | 'administrador'
// alEliminar / alDarBaja: acciones de cada comentario segun su variante
// alReintentar(): vuelve a pedir los comentarios
export default function SeccionComentarios({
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
                <Ordenar valor={orden} alCambiar={alCambiarOrden} />
            </div>

            <Alerta mensaje={errorAccion} />

            {comentarios.cargando && <p className="detalle__nota">Cargando…</p>}

            {!comentarios.cargando && comentarios.error && (
                <div className="detalle__error">
                    <Alerta mensaje={obtenerMensaje('SIS-01')} />
                    <Boton variante="contorno" chico onClick={alReintentar}>
                        Reintentar
                    </Boton>
                </div>
            )}

            {!comentarios.cargando && !comentarios.error && listaComentarios.length === 0 && (
                <p className="detalle__nota">{mensajeSinComentarios}</p>
            )}

            {listaComentarios.map((comentario) => (
                <Comentario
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

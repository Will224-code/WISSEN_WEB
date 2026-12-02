import ComponenteMensajeAlerta from '../ComponenteMensajeAlerta'
import ComponenteBotonGeneral from '../ComponenteBotonGeneral'
import ComponenteTarjetaComentario from '../ComponenteTarjetaComentario'
import ComponenteSelectorOrden from '../ComponenteSelectorOrden'
import { obtenerMensaje } from '../../lib/mensajes'
import '../../styles/paginas/usuario/detalle-publicacion.css'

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
                <ComponenteSelectorOrden valor={orden} alCambiar={alCambiarOrden} />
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

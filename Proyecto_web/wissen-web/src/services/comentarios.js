/////// Importacion de archivos ///////
import { supabase } from '../lib/supabaseClient';
import { obtenerMensaje } from '../lib/mensajes';
import { obtenerIdUsuarioSesion } from '../lib/supabase/sesionUsuario';
import { codigoSinFilaEncontrada, buscarCodigoMensaje } from '../lib/supabase/codigosError';


/////// Configuraciones ///////

// Vista de la base de datos con los datos públicos de los usuarios: id, nombre, apellido paterno y foto.
// Hace falta porque la tabla usuario solo deja leer la fila propia, y en los comentarios
// hay que mostrar el nombre de otras personas. La debe crear quien administra Supabase.
const vistaUsuarioPublico = 'usuario_publico'

// Función de la base de datos (rpc) para que el administrador borre el comentario de cualquier persona;
// la baja queda anotada en la bitácora.
const funcionDarBajaComentario = 'dar_de_baja_comentario' 


/////// Listar los comentarios de una publicacion ///////
// orden: "recientes" (por defecto) o "antiguos".
// Cada comentario trae un campo autor con { id_usuario, nombre, apellido_paterno, foto_perfil },
// o null si no se pudo consultar. Primero se piden los comentarios y después sus autores.
export async function listarComentarios({ idPublicacion, orden = 'recientes' }) {

    if (!idPublicacion) {
        return { datos: null, error: obtenerMensaje('SIS-06') }
    }

    // Pedir los comentarios
    const { data: listaComentarios, error: errorListarComentarios } = await supabase
        .from('comentario')
        .select('*')
        .eq('id_publicacion', idPublicacion)
        .order('fecha', { ascending: orden === 'antiguos' })

    if (errorListarComentarios) {
        return { datos: null, error: obtenerMensaje('SIS-06') }
    }

    if (listaComentarios.length === 0) {
        return { datos: [], error: null }
    }

    // Los autores se piden todos juntos en una sola consulta (aunque alguien comente varias veces),
    // en vez de hacer una consulta por comentario
    const idsAutoresComentarios = [...new Set(listaComentarios.map((comentario) => comentario.id_usuario))]

    const { data: listaAutores } = await supabase
        .from(vistaUsuarioPublico)
        .select('id_usuario, nombre, apellido_paterno, foto_perfil')
        .in('id_usuario', idsAutoresComentarios)

    // Guardar los autores por id para encontrarlos rapido
    const autoresPorId = {}
    for (const autor of listaAutores || []) {
        autoresPorId[autor.id_usuario] = autor
    }

    // Agregar a cada comentario su autor
    const comentariosConAutor = listaComentarios.map((comentario) => ({
        ...comentario,
        autor: autoresPorId[comentario.id_usuario] || null,
    }))

    return { datos: comentariosConAutor, error: null }
}


/////// Crear un comentario (usuario con sesion) ///////
// El autor siempre es quien tiene la sesión abierta.
export async function crearComentario({ idPublicacion, textoComentario }) {

    if (!idPublicacion) {
        return { datos: null, error: obtenerMensaje('SIS-06') }
    }

    if (!textoComentario || textoComentario.trim() === '') {
        return { datos: null, error: obtenerMensaje('COM-01') }
    }

    const idUsuario = await obtenerIdUsuarioSesion()
    if (!idUsuario) {
        return { datos: null, error: obtenerMensaje('SIS-02') }
    }

    const { data: comentarioCreado, error: errorCrearComentario } = await supabase
        .from('comentario')
        .insert({
            id_publicacion: idPublicacion,
            id_usuario: idUsuario,
            texto: textoComentario.trim(),
        })
        .select()
        .single()

    if (errorCrearComentario) {
        return { datos: null, error: obtenerMensaje('SIS-05') }
    }

    return { datos: comentarioCreado, error: null }
}


/////// Modificar un comentario (solo su autor) ///////
export async function modificarComentario({ idComentario, textoComentario }) {

    if (!idComentario) {
        return { datos: null, error: obtenerMensaje('SIS-06') }
    }

    if (!textoComentario || textoComentario.trim() === '') {
        return { datos: null, error: obtenerMensaje('COM-01') }
    }

    const { data: comentarioModificado, error: errorModificarComentario } = await supabase
        .from('comentario')
        .update({ texto: textoComentario.trim() })
        .eq('id_comentario', idComentario)
        .select()
        .single()

    if (errorModificarComentario) {
        // Sin fila: el comentario no existe o no es tuyo (la base no avisa cuál de las dos)
        if (errorModificarComentario.code === codigoSinFilaEncontrada) {
            return { datos: null, error: obtenerMensaje('SIS-04') }
        }
        return { datos: null, error: obtenerMensaje('SIS-06') }
    }

    return { datos: comentarioModificado, error: null }
}


/////// Eliminar un comentario (solo su autor) ///////
// Cada quien borra solo los suyos. El administrador usa darBajaComentario.
export async function eliminarComentario({ idComentario }) {

    if (!idComentario) {
        return { datos: null, error: obtenerMensaje('SIS-06') }
    }

    const { data: comentariosBorrados, error: errorEliminarComentario } = await supabase
        .from('comentario')
        .delete()
        .eq('id_comentario', idComentario)
        .select()

    if (errorEliminarComentario) {
        return { datos: null, error: obtenerMensaje('SIS-06') }
    }

    // Si no es tu comentario, Supabase no da error: responde bien pero no borra nada. Por eso se revisa aquí.
    if (comentariosBorrados.length === 0) {
        return { datos: null, error: obtenerMensaje('SIS-04') }
    }

    return { datos: null, error: null }
}


/////// Dar de baja un comentario de cualquier usuario (solo administrador) ///////
export async function darBajaComentario({ idComentario }) {

    if (!idComentario) {
        return { datos: null, error: obtenerMensaje('SIS-06') }
    }

    const { error: errorBajaComentario } = await supabase.rpc(
        funcionDarBajaComentario, {
            p_id_comentario: idComentario,
        })

    if (errorBajaComentario) {
        const codigoMensaje = buscarCodigoMensaje(errorBajaComentario, ['SIS-04'])
        if (codigoMensaje) {
            return { datos: null, error: obtenerMensaje(codigoMensaje) }
        }
        return { datos: null, error: obtenerMensaje('SIS-06') }
    }

    return { datos: null, error: null }
}

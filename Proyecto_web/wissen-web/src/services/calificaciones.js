/////// Importacion de archivos ///////
import { supabase } from '../lib/supabaseClient';
import { obtenerMensaje } from '../lib/mensajes';
import { obtenerIdUsuarioSesion } from '../lib/supabase/sesionUsuario';


/////// Configuraciones ///////

// Estrellas permitidas
const estrellasMinimas = 1
const estrellasMaximas = 5


/////// Calificar una publicacion (usuario con sesion) ///////
// Cada usuario tiene una sola calificación por publicación: si vuelve a calificar,
// se cambia la anterior en lugar de crear otra.
// Para eso la tabla calificacion necesita una restricción única en (id_publicacion, id_usuario).
export async function calificarPublicacion({ idPublicacion, estrellas }) {

    if (!idPublicacion) {
        return { datos: null, error: obtenerMensaje('SIS-06') }
    }

    // Solo se aceptan números enteros de 1 a 5 (nada de 3.5 ni de texto)
    const estrellasValidas =
        Number.isInteger(estrellas) &&
        estrellas >= estrellasMinimas &&
        estrellas <= estrellasMaximas

    if (!estrellasValidas) {
        return { datos: null, error: obtenerMensaje('SIS-06') }
    }

    const idUsuario = await obtenerIdUsuarioSesion()
    if (!idUsuario) {
        return { datos: null, error: obtenerMensaje('SIS-02') }
    }

    // upsert significa "crear o actualizar": si ese usuario ya calificó esta publicación,
    // cambia su calificación. onConflict indica qué pareja identifica a "la misma" calificación.
    // La fecha se guarda en cada cambio.
    const { data: calificacionGuardada, error: errorCalificarPublicacion } = await supabase
        .from('calificacion')
        .upsert(
            {
                id_publicacion: idPublicacion,
                id_usuario: idUsuario,
                estrellas: estrellas,
                fecha: new Date().toISOString(),
            },
            { onConflict: 'id_publicacion,id_usuario' }
        )
        .select()
        .single()

    if (errorCalificarPublicacion) {
        return { datos: null, error: obtenerMensaje('SIS-05') }
    }

    return { datos: calificacionGuardada, error: null }
}


/////// Obtener la calificacion que yo di a una publicacion ///////
// Si todavia no he calificado, devuelve { datos: null, error: null } (no es un error).
export async function obtenerMiCalificacion({ idPublicacion }) {

    if (!idPublicacion) {
        return { datos: null, error: obtenerMensaje('SIS-06') }
    }

    const idUsuario = await obtenerIdUsuarioSesion()
    if (!idUsuario) {
        return { datos: null, error: obtenerMensaje('SIS-02') }
    }

    // maybeSingle devuelve la fila, o null si todavía no ha calificado (con single() eso sería un error)
    const { data: miCalificacion, error: errorObtenerMiCalificacion } = await supabase
        .from('calificacion')
        .select('*')
        .eq('id_publicacion', idPublicacion)
        .eq('id_usuario', idUsuario)
        .maybeSingle()

    if (errorObtenerMiCalificacion) {
        return { datos: null, error: obtenerMensaje('SIS-06') }
    }

    return { datos: miCalificacion, error: null }
}


/////// Obtener el promedio de estrellas de una publicacion (publico) ///////
// Calcula el promedio de estrellas, redondeado a un decimal (por ejemplo 4.3), y cuántas calificaciones hay.
// Devuelve { promedio, cantidad }. Si nadie ha calificado: promedio 0 y cantidad 0.
export async function obtenerPromedioPublicacion({ idPublicacion }) {

    if (!idPublicacion) {
        return { datos: null, error: obtenerMensaje('SIS-06') }
    }

    const { data: listaCalificaciones, error: errorObtenerPromedio } = await supabase
        .from('calificacion')
        .select('estrellas')
        .eq('id_publicacion', idPublicacion)

    if (errorObtenerPromedio) {
        return { datos: null, error: obtenerMensaje('SIS-06') }
    }

    // Sumar todas las estrellas y dividir entre la cantidad
    let sumaEstrellas = 0
    for (const calificacion of listaCalificaciones) {
        sumaEstrellas += calificacion.estrellas
    }

    const cantidadCalificaciones = listaCalificaciones.length
    const promedio = cantidadCalificaciones === 0 ? 0 
    : Math.round((sumaEstrellas / cantidadCalificaciones) * 10) / 10

    return { datos: { promedio: promedio, cantidad: cantidadCalificaciones }, error: null }
}

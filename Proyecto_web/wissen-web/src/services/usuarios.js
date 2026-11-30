/////// Importacion de archivos ///////
import { supabase } from '../lib/supabaseClient';
import { obtenerMensaje } from '../lib/mensajes';

/////// Obtener los datos de un usuario ///////
export async function obtenerUsuario({ idUsuario }) {

    const { data: obtenerUsuario, error: errorObtenerUsuario } = await supabase
        .from('usuario')
        .select('*')
        .eq('id_usuario', idUsuario)
        .single()

    if (errorObtenerUsuario) {
        return { datos: null, error: obtenerMensaje('SIS-06') }
    }
 
    return { datos: obtenerUsuario, error: null }
}

/////// Modificar los datos de un usuario ///////
export async function modificarUsuario({
    idUsuario,
    nombre,
    apellidoPaterno,
    apellidoMaterno,
    edad,
    licenciatura,
    semestre,
    fotoPerfil,
}) {
    
    // Verifica si hay algun id
    if (!idUsuario) {
        return { datos: null, error: obtenerMensaje('SIS-06') }
    }

    // Arma la lista de los datos a modificar
    const cambios = {}
    if (nombre !== undefined)          cambios.nombre = nombre
    if (apellidoPaterno !== undefined) cambios.apellido_paterno = apellidoPaterno
    if (apellidoMaterno !== undefined) cambios.apellido_materno = apellidoMaterno
    if (edad !== undefined)            cambios.edad = edad
    if (licenciatura !== undefined)    cambios.licenciatura = licenciatura
    if (semestre !== undefined)        cambios.semestre = semestre
    if (fotoPerfil !== undefined)      cambios.foto_perfil = fotoPerfil

    // Verifica si hay algo que modificar
    if (Object.keys(cambios).length === 0) {
        return { datos: null, error: obtenerMensaje('SIS-06') }
    }

    const { data: usuarioModificado, error: errorModificarUsuario } = await supabase
        .from('usuario')
        .update({
            nombre: nombre,
            apellido_paterno: apellidoPaterno,
            apellido_materno: apellidoMaterno,
            edad: edad,
            licenciatura: licenciatura,
            semestre: semestre,
            foto_perfil: fotoPerfil,
        })
        .eq('id_usuario', idUsuario)
        .select()
        .single()

    if (errorModificarUsuario) {
        return { datos: null, error: obtenerMensaje('SIS-06') }
    }

    return { datos: usuarioModificado, error: null }
}

/////// Listar los Usuario ///////
export async function listarUsuarios(){

    const {data: listaUsuarios, error: errorListarUsuarios} = await 
    supabase.from('usuario').select('*').order('nombre', { ascending: true })

    if(errorListarUsuarios){
        return {data:null, error: obtenerMensaje('SIS-06')}
    }

    return {datos: listaUsuarios, error: null}
}

/////// Dar de baja Usuario ///////
export async function darBajaUsuario({ idUsuario }) {

    // Llama a la funcion de supabase que se encarga de eliminar usuarios
    const { error: errorBajaUsuario } = await supabase.rpc(
        'dar_de_baja_usuario', {
            p_id_usuario: idUsuario,
        })

    if( errorBajaUsuario ){
        return { datos: null, error: obtenerMensaje('SIS-06') }
    }

    return { datos: null, error: null } 
}
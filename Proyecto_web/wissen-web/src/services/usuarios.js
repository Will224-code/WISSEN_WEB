/////// Importacion de archivos ///////
import { supabase } from '../lib/supabaseClient';
import { obtenerMensaje } from '../lib/mensajes';


/////// Dar de baja Usuario ///////
export async function darBajaUsuario({ idUsuario }) {

    const { error: errorBajaUsuario } = await supabase.rpc(
        'dar_de_baja_usuario', {
            p_id_usuario: idUsuario,
        })

    if( errorBajaUsuario ){
        return { datos: null, error: obtenerMensaje('SIS-05') }
    }

    return { datos: null, error: obtenerMensaje('SIS-06') }
}
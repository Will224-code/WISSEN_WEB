/////// Importacion de archivos ///////
import { supabase } from '../lib/supabaseClient';
import { obtenerMensaje } from '../lib/mensajes';


/////// Dar de baja Usuario ///////
export async function darBajaUsuario({ idUsuario }) {

    const{ error: errorBajaUsuario } = await 
    supabase.from('usuario').delete(idUsuario);

    if( errorBajaUsuario ){
        return { datos: null, error: obtenerMensaje('SIS-05') }
    }

}
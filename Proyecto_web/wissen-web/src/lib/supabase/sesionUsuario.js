/////// Importacion de archivos ///////
import { supabase } from '../supabaseClient';


/////// Obtener el id del usuario que tiene la sesion abierta ///////
// Devuelve el id, o null si nadie ha entrado.
export async function obtenerIdUsuarioSesion() {

    const { data: sesionUsuario } = await supabase.auth.getUser()

    if (!sesionUsuario.user) {
        return null
    }

    return sesionUsuario.user.id
}

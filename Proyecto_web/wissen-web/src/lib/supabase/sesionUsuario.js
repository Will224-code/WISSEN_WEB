import { supabase } from '../supabaseClient'

// Id del usuario con sesión abierta, o null si nadie ha entrado.
export async function obtenerIdUsuarioSesion() {
    const { data: sesionUsuario } = await supabase.auth.getUser()

    if (!sesionUsuario.user) {
        return null
    }

    return sesionUsuario.user.id
}

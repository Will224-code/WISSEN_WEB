/////// Importacion de archivos ///////
import { supabase } from '../lib/supabaseClient';
import { obtenerMensaje } from '../lib/mensajes';
import { buscarCodigoMensaje } from '../lib/supabase/codigosError';
import { rolAdministrador } from '../lib/constantes';
import { listarCategorias } from './categorias';
import { listarNegocios } from './negocios';
import { listarUsuarios } from './usuarios';


/////// Configuraciones ///////

// Funciones de la base de datos (rpc) que se llaman desde este archivo.
// Si en Supabase se llaman distinto, solo hay que cambiar estos nombres.

// Le pone el rol de administrador a la persona con esa matrícula.
// Avisa con ADM-02 si esa matrícula no existe, y con ADM-03 si ya era administrador.
const funcionAgregarAdministrador = 'agregar_administrador'

// Le quita el rol de administrador y deja la baja en la bitácora.
// No deja tocar al administrador maestro.
const funcionDarBajaAdministrador = 'dar_de_baja_administrador'


/////// Agregar un administrador (solo administrador) ///////
// Le da el rol de administrador a quien tenga esa matrícula (solo lo puede hacer otro administrador).
export async function agregarAdministrador({ matricula }) {

    if (!matricula || matricula.trim() === '') {
        return { datos: null, error: obtenerMensaje('ADM-01') }
    }

    // Las matrículas se guardan en minúsculas, así que se busca igual: sin espacios ni mayúsculas
    const matriculaLimpia = matricula.trim().toLowerCase()

    const { error: errorAgregarAdministrador } = await supabase.rpc(
        funcionAgregarAdministrador, {
            p_matricula: matriculaLimpia,
        })

    if (errorAgregarAdministrador) {
        
        // La función de la base avisa con un código: ADM-02, ADM-03 o SIS-04 (sin permiso)
        const codigoMensaje = buscarCodigoMensaje(errorAgregarAdministrador, ['ADM-02', 'ADM-03', 'SIS-04'])
        if (codigoMensaje) {
            return { datos: null, error: obtenerMensaje(codigoMensaje) }
        }
        return { datos: null, error: obtenerMensaje('SIS-06') }
    }

    // El nombre solo sirve para el aviso. Si no se pudo leer no importa: el administrador ya quedó agregado.
    const { data: nuevoAdministrador } = await supabase
        .from('usuario')
        .select('nombre')
        .eq('matricula', matriculaLimpia)
        .single()

    return { datos: { nombre: nuevoAdministrador ? nuevoAdministrador.nombre : null }, error: null }
}


/////// Listar los administradores (solo administrador) ///////
// Son los usuarios con rol de administrador, incluido el maestro.
export async function listarAdministradores() {

    const { data: listaAdministradores, error: errorListarAdministradores } = await supabase
        .from('usuario')
        .select('*')
        .eq('rol', rolAdministrador)
        .order('nombre', { ascending: true })

    if (errorListarAdministradores) {
        return { datos: null, error: obtenerMensaje('SIS-06') }
    }

    return { datos: listaAdministradores, error: null }
}


/////// Dar de baja a un administrador (solo administrador) ///////
// Le quita el rol de administrador (la persona sigue siendo un usuario normal) y lo anota en la bitácora.
// El administrador maestro no se puede dar de baja: la base avisa con SIS-04.
export async function darBajaAdministrador({ idUsuario }) {

    if (!idUsuario) {
        return { datos: null, error: obtenerMensaje('SIS-06') }
    }

    const { error: errorBajaAdministrador } = await supabase.rpc(
        funcionDarBajaAdministrador, {
            p_id_usuario: idUsuario,
        })

    if (errorBajaAdministrador) {
        const codigoMensaje = buscarCodigoMensaje(errorBajaAdministrador, ['SIS-04'])
        if (codigoMensaje) {
            return { datos: null, error: obtenerMensaje(codigoMensaje) }
        }
        return { datos: null, error: obtenerMensaje('SIS-06') }
    }

    return { datos: null, error: null }
}


/////// Listar la bitacora de bajas (solo administrador) ///////
// Historial de todo lo que se ha dado de baja, de lo más reciente a lo más antiguo.
export async function listarBitacora() {

    const { data: listaBitacora, error: errorListarBitacora } = await supabase
        .from('bitacora_baja')
        .select('*')
        .order('fecha', { ascending: false })

    if (errorListarBitacora) {
        return { datos: null, error: obtenerMensaje('SIS-06') }
    }

    return { datos: listaBitacora, error: null }
}


/////// Contar los registros de cada seccion del panel (solo administrador) ///////
// Sirve para mostrar el numero en las pestañas del panel. Si una lista no se pudo pedir,
// su cantidad queda en undefined (la pestaña se muestra sin numero).
export async function contarRegistrosAdministracion() {

    const [respuestaNegocios, respuestaUsuarios, respuestaCategorias, respuestaAdministradores, respuestaBitacora] =
        await Promise.all([
            listarNegocios(),
            listarUsuarios(),
            listarCategorias(),
            listarAdministradores(),
            listarBitacora(),
        ])

    return {
        datos: {
            negocios: respuestaNegocios.datos?.length,
            usuarios: respuestaUsuarios.datos?.filter((usuario) => usuario.rol !== rolAdministrador).length,
            categorias: respuestaCategorias.datos?.length,
            administradores: respuestaAdministradores.datos?.length,
            bitacora: respuestaBitacora.datos?.length,
        },
        error: null,
    }
}

/////// Importacion de archivos ///////
import { supabase } from '../lib/supabaseClient';
import { obtenerMensaje } from '../lib/mensajes';
import { buscarCodigoMensaje } from '../lib/supabase/codigosError';


/////// Configuraciones ///////

// Lo que se cuenta para los reportes: las veces que se abre una publicación
// y los clics en su botón de WhatsApp
const tipoVista = 'vista'
const tipoClicWhatsapp = 'clic_whatsapp'

// Funciones de la base de datos (rpc) que se llaman desde este archivo.
// Si en Supabase se llaman distinto, solo hay que cambiar estos nombres.

// Suma 1 al contador de la publicación en el día de hoy (hay una fila por publicación, tipo y día).
// No cuenta si quien la abre es el dueño del negocio.
const funcionRegistrarInteraccion = 'registrar_interaccion'

// Resumen del mes de un negocio: vistas y clics, en total y por publicación.
const funcionResumenNegocio = 'resumen_negocio'

// Resumen del mes de una sola publicación, día por día.
const funcionResumenPublicacion = 'resumen_publicacion'

// Resumen del mes de todo el sistema, para el administrador.
const funcionResumenGeneral = 'resumen_general'

// Los tres resúmenes devuelven una lista de filas (un arreglo), una por renglón del reporte:
//   resumen_negocio     → { id_publicacion, nombre, vistas, clics, promedio_calificacion, total_calificaciones }
//   resumen_publicacion → { dia, vistas, clics }
//   resumen_general     → { id_publicacion, nombre_publicacion, id_negocio, nombre_negocio, vistas, clics,
//                           promedio_calificacion, total_calificaciones }


/////// Funciones de apoyo (solo se usan dentro de este archivo) ///////

// La base de datos recibe el mes como una fecha completa, así que '2026-11' se convierte
// en '2026-11-01' (el primer día del mes).
// Si el formato no es AAAA-MM con un mes válido (01 a 12), devuelve null.
function convertirMesAFecha(mes) {

    const formatoMes = /^\d{4}-(0[1-9]|1[0-2])$/

    if (!mes || !formatoMes.test(mes)) {
        return null
    }

    return `${mes}-01`
}

// Aquí solo se avisa a la base de datos; es ella la que decide si cuenta (las del dueño no cuentan)
// y la que suma al contador del día.
async function registrarInteraccion(idPublicacion, tipoInteraccion) {

    if (!idPublicacion) {
        return { datos: null, error: obtenerMensaje('SIS-06') }
    }

    const { error: errorRegistrarInteraccion } = await supabase.rpc(
        funcionRegistrarInteraccion, {
            p_id_publicacion: idPublicacion,
            p_tipo: tipoInteraccion,
        })

    if (errorRegistrarInteraccion) {
        return { datos: null, error: obtenerMensaje('SIS-06') }
    }

    return { datos: null, error: null }
}

// Los tres reportes se consultan igual (llamar a una función de la base y devolver su respuesta),
// por eso comparten este paso.
async function consultarReporte(nombreFuncion, parametros) {

    const { data: resumen, error: errorConsultarReporte } = await supabase.rpc(nombreFuncion, parametros)

    if (errorConsultarReporte) {
        const codigoMensaje = buscarCodigoMensaje(errorConsultarReporte, ['SIS-04'])
        if (codigoMensaje) {
            return { datos: null, error: obtenerMensaje(codigoMensaje) }
        }
        return { datos: null, error: obtenerMensaje('SIS-06') }
    }

    return { datos: resumen, error: null }
}


/////// Registrar una vista de una publicacion (la pueden llamar visitantes) ///////


// Se llama al abrir una publicación, y también la pueden llamar visitantes sin sesión.
// Es un conteo secundario: si falla no debe estorbar al usuario, así que quien la llame
// puede ignorar el resultado.
export async function registrarVistaPublicacion({ idPublicacion }) {
    return await registrarInteraccion(idPublicacion, tipoVista)
}


/////// Registrar un clic en el boton de WhatsApp de una publicacion ///////
// Se llama cuando alguien pulsa el botón para contactar al negocio por WhatsApp.
export async function registrarClicPublicacion({ idPublicacion }) {
    return await registrarInteraccion(idPublicacion, tipoClicWhatsapp)
}


/////// Obtener el resumen de un negocio en un mes (solo su dueno) ///////
// mes se manda como texto 'AAAA-MM'. Ejemplo: '2026-11'.
export async function obtenerResumenNegocio({ idNegocio, mes }) {

    const fechaMes = convertirMesAFecha(mes)

    if (!idNegocio || !fechaMes) {
        return { datos: null, error: obtenerMensaje('SIS-06') }
    }

    return await consultarReporte(funcionResumenNegocio, {
        p_id_negocio: idNegocio,
        p_mes: fechaMes,
    })
}


/////// Obtener el resumen de una publicacion en un mes, dia por dia (su dueno o el administrador) ///////
export async function obtenerResumenPublicacion({ idPublicacion, mes }) {

    const fechaMes = convertirMesAFecha(mes)

    if (!idPublicacion || !fechaMes) {
        return { datos: null, error: obtenerMensaje('SIS-06') }
    }

    return await consultarReporte(funcionResumenPublicacion, {
        p_id_publicacion: idPublicacion,
        p_mes: fechaMes,
    })
}


/////// Obtener el resumen general de todo el sistema en un mes (solo administrador) ///////
export async function obtenerResumenGeneral({ mes }) {

    const fechaMes = convertirMesAFecha(mes)

    if (!fechaMes) {
        return { datos: null, error: obtenerMensaje('SIS-06') }
    }

    return await consultarReporte(funcionResumenGeneral, {
        p_mes: fechaMes,
    })
}

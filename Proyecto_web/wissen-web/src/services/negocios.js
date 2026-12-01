/////// Importacion de archivos ///////
import { supabase } from '../lib/supabaseClient';
import { obtenerMensaje } from '../lib/mensajes';
import { obtenerIdUsuarioSesion } from '../lib/supabase/sesionUsuario';
import {
    buscarCodigoMensaje,
    traducirCodigoFuncion,
    codigoSesionNoIniciada,
    codigoContrasenaNegocioIncorrecta,
    codigoCategoriaNoExiste,
} from '../lib/supabase/codigosError';


/////// Configuraciones ///////

// Cada negocio puede guardar hasta 3 enlaces por red social (aviso NEG-03)
const maximoEnlacesPorRed = 3

// Funciones de la base de datos (rpc) que se llaman desde este archivo.
// Si en Supabase se llaman distinto, solo hay que cambiar estos nombres.

// Crea el negocio y cifra su contraseña en un solo paso, y pasa al usuario a vendedor.
// Se hace en la base de datos para que la contraseña nunca se guarde en texto plano
// ni se pueda leer desde el navegador. Devuelve el id del negocio nuevo.
const funcionCrearNegocio = 'crear_negocio'

// Modifica los datos del negocio si la contraseña es correcta. Lo que se manda como null no cambia.
const funcionActualizarNegocio = 'actualizar_negocio'

// Compara la contraseña escrita con la guardada y responde true o false.
// Solo responde true si quien pregunta es el dueño del negocio.
const funcionVerificarContrasena = 'verificar_contrasena_negocio'

// Borra el negocio con todo lo suyo (publicaciones, imágenes, comentarios) si la contraseña es correcta.
// Los archivos de Storage no se borran solos.
const funcionEliminarNegocio = 'eliminar_negocio_propio'

// Lo mismo, pero lo usa el administrador: no pide contraseña y la baja queda anotada en la bitácora.
const funcionDarBajaNegocio = 'dar_de_baja_negocio'


/////// Funciones de apoyo (solo se usan dentro de este archivo) ///////

// Cuenta cuántos enlaces hay de cada red (Instagram, Facebook...) y avisa si alguna pasa del máximo.
function superaLimiteEnlaces(redesSociales) {

    const enlacesPorRed = {}

    for (const redSocial of redesSociales) {
        enlacesPorRed[redSocial.red] = (enlacesPorRed[redSocial.red] || 0) + 1

        if (enlacesPorRed[redSocial.red] > maximoEnlacesPorRed) {
            return true
        }
    }

    return false
}

// Prepara las redes para guardarlas: cada enlace es una fila de red_social_negocio ligada al negocio.
function crearFilasRedesSociales(idNegocio, redesSociales) {

    return redesSociales.map((redSocial) => ({
        id_negocio: idNegocio,
        red: redSocial.red,
        enlace: redSocial.enlace,
    }))
}

// Si algo falla después de crear el negocio, se borra para no dejar un negocio a medias.
// Se borra con la función de la base (pide la contraseña) porque borrar directo está bloqueado.
async function deshacerCreacionNegocio(idNegocio, contrasenaNegocio) {
    await supabase.rpc(funcionEliminarNegocio, {
        p_id_negocio: idNegocio,
        p_contrasena: contrasenaNegocio,
    })
}


/////// Listar negocios (publico) ///////
// Sirve para el listado de negocios. Los filtros son opcionales: sin ellos trae todos,
export async function listarNegocios({ texto, idCategoria } = {}) {

    let consultaNegocios = supabase
        .from('negocio')
        .select('*, categoria(nombre)')
        .order('id_negocio', { ascending: true })

    // Busca el texto dentro del nombre, sin importar mayúsculas o minúsculas
    if (texto && texto.trim() !== '') {
        consultaNegocios = consultaNegocios.ilike('nombre', `%${texto.trim()}%`)
    }

    if (idCategoria) {
        consultaNegocios = consultaNegocios.eq('id_categoria', idCategoria)
    }

    const { data: listaNegocios, error: errorListarNegocios } = await consultaNegocios

    if (errorListarNegocios) {
        return { datos: null, error: obtenerMensaje('SIS-06') }
    }

    return { datos: listaNegocios, error: null }
}


/////// Obtener un negocio con su categoria y sus redes sociales (publico) ///////
// Trae todo en una sola consulta: el negocio, el nombre de su categoría y sus redes.
export async function obtenerNegocio({ idNegocio }) {

    if (!idNegocio) {
        return { datos: null, error: obtenerMensaje('SIS-06') }
    }

    const { data: negocio, error: errorObtenerNegocio } = await supabase
        .from('negocio')
        .select('*, categoria(nombre), red_social_negocio(red, enlace)')
        .eq('id_negocio', idNegocio)
        .single()

    if (errorObtenerNegocio) {
        return { datos: null, error: obtenerMensaje('SIS-06') }
    }

    return { datos: negocio, error: null }
}


/////// Listar los negocios del usuario con sesion abierta ///////
// Son los negocios de "Mi perfil": solo los de quien tiene la sesión abierta.
export async function listarMisNegocios() {

    const idUsuario = await obtenerIdUsuarioSesion()
    if (!idUsuario) {
        return { datos: null, error: obtenerMensaje('SIS-02') }
    }

    const { data: listaMisNegocios, error: errorListarMisNegocios } = await supabase
        .from('negocio')
        .select('*, categoria(nombre)')
        .eq('id_usuario', idUsuario)
        .order('id_negocio', { ascending: true })

    if (errorListarMisNegocios) {
        return { datos: null, error: obtenerMensaje('SIS-06') }
    }

    return { datos: listaMisNegocios, error: null }
}


/////// Crear un negocio ///////
// Registra un negocio nuevo. El dueño es quien tiene la sesión abierta.
// Son varios pasos (negocio, contraseña y redes): si uno falla, se deshace lo anterior.
export async function crearNegocio({
    nombreNegocio,
    telefonoNegocio,
    descripcionNegocio,
    idCategoria,
    fotoNegocio,
    contrasenaNegocio,
    redesSociales = [],
}) {

    // 1. Revisar los datos antes de tocar la base de datos
    if (!nombreNegocio || nombreNegocio.trim() === '') {
        return { datos: null, error: obtenerMensaje('FRM-01', { campo: 'nombre' }) }
    }

    if (!telefonoNegocio || telefonoNegocio.trim() === '') {
        return { datos: null, error: obtenerMensaje('FRM-01', { campo: 'teléfono' }) }
    }

    if (!idCategoria) {
        return { datos: null, error: obtenerMensaje('NEG-01') }
    }

    if (!contrasenaNegocio || contrasenaNegocio.trim() === '') {
        return { datos: null, error: obtenerMensaje('FRM-01', { campo: 'contraseña' }) }
    }

    if (superaLimiteEnlaces(redesSociales)) {
        return { datos: null, error: obtenerMensaje('NEG-03') }
    }

    // El dueño sale siempre de la sesión dentro de la base de datos (auth.uid()),
    // así que nadie puede crear un negocio a nombre de otra persona
    const idUsuario = await obtenerIdUsuarioSesion()
    if (!idUsuario) {
        return { datos: null, error: obtenerMensaje('SIS-02') }
    }

    // Crear el negocio y guardar su contraseña cifrada (devuelve el id del negocio)
    const { data: idNegocioCreado, error: errorCrearNegocio } = await supabase.rpc(
        funcionCrearNegocio, {
            p_nombre: nombreNegocio.trim(),
            p_telefono: telefonoNegocio.trim(),
            p_id_categoria: idCategoria,
            p_contrasena: contrasenaNegocio,
            p_descripcion: descripcionNegocio,
            p_foto_negocio: fotoNegocio,
        })

    if (errorCrearNegocio) {
        // WS001 sin sesión, WS006 la categoría no existe
        const codigoMensaje = traducirCodigoFuncion(errorCrearNegocio, {
            [codigoSesionNoIniciada]: 'SIS-02',
            [codigoCategoriaNoExiste]: 'NEG-01',
        })
        return { datos: null, error: obtenerMensaje(codigoMensaje || 'SIS-05') }
    }

    // Guardar las redes sociales (si hay)
    if (redesSociales.length > 0) {
        const { error: errorCrearRedes } = await supabase
            .from('red_social_negocio')
            .insert(crearFilasRedesSociales(idNegocioCreado, redesSociales))

        if (errorCrearRedes) {
            await deshacerCreacionNegocio(idNegocioCreado, contrasenaNegocio)
            return { datos: null, error: obtenerMensaje('SIS-05') }
        }
    }

    // Devolver el negocio ya creado, con su categoría y sus redes
    return await obtenerNegocio({ idNegocio: idNegocioCreado })
}


/////// Modificar un negocio (solo su dueno) ///////
// Cambia solo lo que se mande: lo que no llegue se queda como estaba.
// Solo el dueño puede modificarlo y la base de datos lo comprueba con la contraseña del negocio.
// La contraseña solo hace falta si cambian los datos del negocio (no si solo cambian las redes).
export async function modificarNegocio({
    idNegocio,
    contrasenaNegocio,
    nombreNegocio,
    telefonoNegocio,
    descripcionNegocio,
    idCategoria,
    fotoNegocio,
    redesSociales,
}) {

    if (!idNegocio) {
        return { datos: null, error: obtenerMensaje('SIS-06') }
    }

    // Armar el cambio solo con lo que llegó (lo que viene undefined se ignora)
    const cambios = {}
    if (nombreNegocio !== undefined)      cambios.nombre = nombreNegocio
    if (telefonoNegocio !== undefined)    cambios.telefono = telefonoNegocio
    if (descripcionNegocio !== undefined) cambios.descripcion = descripcionNegocio
    if (idCategoria !== undefined)        cambios.id_categoria = idCategoria
    if (fotoNegocio !== undefined)        cambios.foto_negocio = fotoNegocio

    const hayCambiosNegocio = Object.keys(cambios).length > 0
    const hayCambiosRedes = redesSociales !== undefined

    if (!hayCambiosNegocio && !hayCambiosRedes) {
        return { datos: null, error: obtenerMensaje('SIS-06') }
    }

    if (cambios.nombre !== undefined && cambios.nombre.trim() === '') {
        return { datos: null, error: obtenerMensaje('FRM-01', { campo: 'nombre' }) }
    }

    if (hayCambiosRedes && superaLimiteEnlaces(redesSociales)) {
        return { datos: null, error: obtenerMensaje('NEG-03') }
    }

    // Modificar los datos del negocio (la función de la base revisa la contraseña).
    // Lo que se manda como null no cambia.
    if (hayCambiosNegocio) {

        if (!contrasenaNegocio) {
            return { datos: null, error: obtenerMensaje('NEG-02') }
        }

        const { error: errorModificarNegocio } = await supabase.rpc(
            funcionActualizarNegocio, {
                p_id_negocio: idNegocio,
                p_contrasena: contrasenaNegocio,
                p_nombre: cambios.nombre !== undefined ? cambios.nombre.trim() : null,
                p_telefono: cambios.telefono !== undefined ? cambios.telefono : null,
                p_id_categoria: cambios.id_categoria !== undefined ? cambios.id_categoria : null,
                p_descripcion: cambios.descripcion !== undefined ? cambios.descripcion : null,
                p_foto_negocio: cambios.foto_negocio !== undefined ? cambios.foto_negocio : null,
            })

        if (errorModificarNegocio) {
            // WS001 sin sesión, WS002 contraseña incorrecta (o no es el dueño), WS006 la categoría no existe
            const codigoMensaje = traducirCodigoFuncion(errorModificarNegocio, {
                [codigoSesionNoIniciada]: 'SIS-02',
                [codigoContrasenaNegocioIncorrecta]: 'NEG-02',
                [codigoCategoriaNoExiste]: 'NEG-01',
            })
            return { datos: null, error: obtenerMensaje(codigoMensaje || 'SIS-06') }
        }
    }

    // Reemplazar las redes: es más simple borrar las que había y guardar la lista nueva
    // que comparar una por una
    if (hayCambiosRedes) {
        const { error: errorBorrarRedes } = await supabase
            .from('red_social_negocio')
            .delete()
            .eq('id_negocio', idNegocio)

        if (errorBorrarRedes) {
            return { datos: null, error: obtenerMensaje('SIS-06') }
        }

        if (redesSociales.length > 0) {
            const { error: errorCrearRedes } = await supabase
                .from('red_social_negocio')
                .insert(crearFilasRedesSociales(idNegocio, redesSociales))

            if (errorCrearRedes) {
                return { datos: null, error: obtenerMensaje('SIS-05') }
            }
        }
    }

    // Devolver el negocio ya actualizado, con su categoría y sus redes
    return await obtenerNegocio({ idNegocio })
}


/////// Verificar la contrasena de un negocio (para "entrar al negocio") ///////
export async function verificarContrasenaNegocio({ idNegocio, contrasenaNegocio }) {

    if (!idNegocio) {
        return { datos: null, error: obtenerMensaje('SIS-06') }
    }

    if (!contrasenaNegocio) {
        return { datos: null, error: obtenerMensaje('NEG-02') }
    }

    const { data: contrasenaCorrecta, error: errorVerificarContrasena } = await supabase.rpc(
        funcionVerificarContrasena, {
            p_id_negocio: idNegocio,
            p_contrasena: contrasenaNegocio,
        })

    if (errorVerificarContrasena) {
        return { datos: null, error: obtenerMensaje('SIS-06') }
    }

    if (contrasenaCorrecta !== true) {
        return { datos: null, error: obtenerMensaje('NEG-02') }
    }

    return { datos: true, error: null }
}


/////// Eliminar un negocio (lo hace su dueno, con la contrasena del negocio) ///////
export async function eliminarNegocio({ idNegocio, contrasenaNegocio }) {

    if (!idNegocio) {
        return { datos: null, error: obtenerMensaje('SIS-06') }
    }

    if (!contrasenaNegocio) {
        return { datos: null, error: obtenerMensaje('NEG-02') }
    }

    const { error: errorEliminarNegocio } = await supabase.rpc(
        funcionEliminarNegocio, {
            p_id_negocio: idNegocio,
            p_contrasena: contrasenaNegocio,
        })

    if (errorEliminarNegocio) {
        // WS001 sin sesión, WS002 contraseña incorrecta (o no es el dueño)
        const codigoMensaje = traducirCodigoFuncion(errorEliminarNegocio, {
            [codigoSesionNoIniciada]: 'SIS-02',
            [codigoContrasenaNegocioIncorrecta]: 'NEG-02',
        })
        return { datos: null, error: obtenerMensaje(codigoMensaje || 'SIS-06') }
    }

    return { datos: null, error: null }
}


/////// Dar de baja un negocio (solo administrador) ///////
// Es la versión del administrador: no pide contraseña y deja la baja anotada en la bitácora.
export async function darBajaNegocio({ idNegocio }) {

    if (!idNegocio) {
        return { datos: null, error: obtenerMensaje('SIS-06') }
    }

    const { error: errorBajaNegocio } = await supabase.rpc(
        funcionDarBajaNegocio, {
            p_id_negocio: idNegocio,
        })

    if (errorBajaNegocio) {
        const codigoMensaje = buscarCodigoMensaje(errorBajaNegocio, ['SIS-04'])
        if (codigoMensaje) {
            return { datos: null, error: obtenerMensaje(codigoMensaje) }
        }
        return { datos: null, error: obtenerMensaje('SIS-06') }
    }

    return { datos: null, error: null }
}

/////// Importacion de archivos ///////
import { supabase } from '../lib/supabaseClient';
import { obtenerMensaje } from '../lib/mensajes';
import { codigoSinFilaEncontrada, buscarCodigoMensaje } from '../lib/supabase/codigosError';
import { eliminarImagen } from './imagenes';


/////// Configuraciones ///////

// El catálogo pide 10 publicaciones por vez y trae más cuando el usuario baja (decisión 4 del documento de desarrollo)
const publicacionesPorPagina = 10

// Máximo de imágenes por publicación (aviso PUB-01)
const maximoImagenes = 10

// Una publicación solo puede ser de uno de estos dos tipos
const tiposPublicacion = ['Producto', 'Servicio']

// Función de la base de datos (rpc) que usa el administrador para dar de baja una publicación:
// la borra junto con sus imágenes y comentarios, y deja la baja anotada en la bitácora.
// Si en Supabase se llama distinto, solo hay que cambiar este nombre.
const funcionDarBajaPublicacion = 'dar_de_baja_publicacion'

// Qué datos se traen junto con cada publicación, en una sola consulta:
//   - sus imágenes (url_imagen y orden)
//   - el negocio que la publica, con su categoría
// En la lista, "negocio!inner" permite filtrar las publicaciones por la categoría del negocio.
const columnasPublicacionLista =
    '*, imagen_publicacion(url_imagen, orden), negocio!inner(id_negocio, nombre, id_categoria, foto_negocio, categoria(nombre))'

// En el detalle se piden además el teléfono y las redes del negocio, que son los datos de contacto.
const columnasPublicacionDetalle =
    '*, imagen_publicacion(url_imagen, orden), negocio(id_negocio, id_usuario, nombre, telefono, foto_negocio, categoria(nombre), red_social_negocio(red, enlace))'


/////// Funciones de apoyo (solo se usan dentro de este archivo) ///////

// Cada URL se guarda como una fila de imagen_publicacion.
// "orden" empieza en 1 y la primera imagen es la principal (la que se ve en la tarjeta).
function crearFilasImagenes(idPublicacion, urlsImagenes) {

    return urlsImagenes.map((urlImagen, posicion) => ({
        id_publicacion: idPublicacion,
        url_imagen: urlImagen,
        orden: posicion + 1,
    }))
}

// Borra de Storage los archivos de una lista de URLs. Si uno falla, sigue con los demás
// (lo peor que pasa es que quede un archivo sin usar).
async function borrarArchivosImagenes(listaUrls) {

    for (const urlImagen of listaUrls) {
        await eliminarImagen({ urlImagen })
    }
}

// Si algo falla después de crear la publicación, se borra para no dejar una publicación sin imágenes.
async function deshacerCreacionPublicacion(idPublicacion) {
    await supabase.from('publicacion').delete().eq('id_publicacion', idPublicacion)
}

// Cambia todas las imágenes de una publicación por una lista nueva.
// Primero guarda las nuevas y después borra las viejas: así, si algo falla a la mitad,
// la publicación no se queda sin imágenes.
// Devuelve null si todo salió bien, o el código del error.
async function reemplazarImagenesPublicacion(idPublicacion, urlsImagenes) {

    // Las imágenes actuales, para saber cuáles borrar al final
    const { data: imagenesActuales, error: errorLeerImagenes } = await supabase
        .from('imagen_publicacion')
        .select('id_imagen, url_imagen')
        .eq('id_publicacion', idPublicacion)

    if (errorLeerImagenes) {
        return 'SIS-06'
    }

    // Guardar las nuevas
    const { error: errorCrearImagenes } = await supabase
        .from('imagen_publicacion')
        .insert(crearFilasImagenes(idPublicacion, urlsImagenes))

    if (errorCrearImagenes) {
        return 'SIS-05'
    }

    // Borrar las viejas
    const idsImagenesViejas = imagenesActuales.map((imagen) => imagen.id_imagen)
    if (idsImagenesViejas.length > 0) {
        await supabase.from('imagen_publicacion').delete().in('id_imagen', idsImagenesViejas)
    }

    // Si una URL vieja no está en la lista nueva, su archivo ya no sirve y se borra de Storage
    const urlsViejasSinUso = imagenesActuales
        .map((imagen) => imagen.url_imagen)
        .filter((urlVieja) => !urlsImagenes.includes(urlVieja))
    await borrarArchivosImagenes(urlsViejasSinUso)

    return null
}


/////// Listar publicaciones (publico) ///////
// Sirve para el catálogo, el perfil del negocio y el panel del vendedor.
// Todos los datos son opcionales: sin ninguno, trae la primera página del catálogo.
//   texto        → busca en el nombre
//   idCategoria  → categoria del negocio
//   tipo         → 'Producto' o 'Servicio'
//   idNegocio    → solo las de ese negocio (perfil del negocio y panel del vendedor)
//   pagina       → 1, 2, 3... (10 por página). Si llegan menos de 10, ya no hay más.
export async function listarPublicaciones({ texto, idCategoria, tipo, idNegocio, pagina = 1 } = {}) {

    // Qué filas pedir: la página 1 son las filas 0 a 9, la 2 las 10 a 19, y así
    const filaInicial = (pagina - 1) * publicacionesPorPagina
    const filaFinal = filaInicial + publicacionesPorPagina - 1

    let consultaPublicaciones = supabase
        .from('publicacion')
        .select(columnasPublicacionLista)
        .order('fecha_creacion', { ascending: false })
        .order('orden', { referencedTable: 'imagen_publicacion', ascending: true })
        .range(filaInicial, filaFinal)

    // Cada filtro se agrega solo si llegó
    if (texto && texto.trim() !== '') {
        consultaPublicaciones = consultaPublicaciones.ilike('nombre', `%${texto.trim()}%`)
    }

    if (tipo) {
        consultaPublicaciones = consultaPublicaciones.eq('tipo', tipo)
    }

    if (idNegocio) {
        consultaPublicaciones = consultaPublicaciones.eq('id_negocio', idNegocio)
    }

    if (idCategoria) {
        consultaPublicaciones = consultaPublicaciones.eq('negocio.id_categoria', idCategoria)
    }

    const { data: listaPublicaciones, error: errorListarPublicaciones } = await consultaPublicaciones

    if (errorListarPublicaciones) {
        return { datos: null, error: obtenerMensaje('SIS-06') }
    }

    return { datos: listaPublicaciones, error: null }
}


/////// Obtener una publicacion con sus imagenes y los datos del negocio (publico) ///////
// Trae lo necesario para la pantalla de detalle: la publicación, sus imágenes en orden
// y los datos del negocio (nombre, teléfono, redes).
export async function obtenerPublicacion({ idPublicacion }) {

    if (!idPublicacion) {
        return { datos: null, error: obtenerMensaje('SIS-06') }
    }

    const { data: publicacion, error: errorObtenerPublicacion } = await supabase
        .from('publicacion')
        .select(columnasPublicacionDetalle)
        .eq('id_publicacion', idPublicacion)
        .order('orden', { referencedTable: 'imagen_publicacion', ascending: true })
        .single()

    if (errorObtenerPublicacion) {
        return { datos: null, error: obtenerMensaje('SIS-06') }
    }

    return { datos: publicacion, error: null }
}


/////// Crear una publicacion (solo el dueno del negocio) ///////
// urlsImagenes: lista de URLs que devolvió subirImagen (de 1 a 10). La primera es la principal.
// Son dos pasos (la publicación y sus imágenes): si fallan las imágenes, se borra la publicación.
export async function crearPublicacion({
    idNegocio,
    nombrePublicacion,
    tipoPublicacion,
    descripcionPublicacion,
    precioPublicacion,
    urlsImagenes,
}) {

    if (!idNegocio) {
        return { datos: null, error: obtenerMensaje('SIS-06') }
    }

    if (urlsImagenes && urlsImagenes.length > maximoImagenes) {
        return { datos: null, error: obtenerMensaje('PUB-01') }
    }

    // Todos los campos son obligatorios y debe haber al menos una imagen.
    // El precio puede ser 0 (por ejemplo un servicio gratuito), pero no negativo.
    const precioNumerico = Number(precioPublicacion)
    const faltanDatos =
        !nombrePublicacion || nombrePublicacion.trim() === '' ||
        !descripcionPublicacion || descripcionPublicacion.trim() === '' ||
        !tiposPublicacion.includes(tipoPublicacion) ||
        precioPublicacion === undefined || precioPublicacion === null || precioPublicacion === '' ||
        Number.isNaN(precioNumerico) || precioNumerico < 0 ||
        !urlsImagenes || urlsImagenes.length === 0

    if (faltanDatos) {
        return { datos: null, error: obtenerMensaje('PUB-02') }
    }

    // Crear la publicacion
    const { data: publicacionCreada, error: errorCrearPublicacion } = await supabase
        .from('publicacion')
        .insert({
            id_negocio: idNegocio,
            nombre: nombrePublicacion.trim(),
            tipo: tipoPublicacion,
            descripcion: descripcionPublicacion.trim(),
            precio: precioNumerico,
        })
        .select()
        .single()

    if (errorCrearPublicacion) {
        return { datos: null, error: obtenerMensaje('SIS-05') }
    }

    // Guardar sus imagenes
    const { error: errorCrearImagenes } = await supabase
        .from('imagen_publicacion')
        .insert(crearFilasImagenes(publicacionCreada.id_publicacion, urlsImagenes))

    if (errorCrearImagenes) {
        await deshacerCreacionPublicacion(publicacionCreada.id_publicacion)
        return { datos: null, error: obtenerMensaje('SIS-05') }
    }

    // Devolver la publicacion completa, con sus imagenes
    return await obtenerPublicacion({ idPublicacion: publicacionCreada.id_publicacion })
}


/////// Modificar una publicacion (solo el dueno del negocio) ///////
// Cambia solo lo que se mande: lo que no llegue se queda como estaba.
// Ojo: si llega urlsImagenes, reemplaza TODAS las imágenes de la publicación.
// Solo el dueño del negocio puede modificarla; eso lo decide la base de datos.
export async function modificarPublicacion({
    idPublicacion,
    nombrePublicacion,
    tipoPublicacion,
    descripcionPublicacion,
    precioPublicacion,
    urlsImagenes,
}) {

    if (!idPublicacion) {
        return { datos: null, error: obtenerMensaje('SIS-06') }
    }

    // Armar el cambio solo con lo que llegó (lo que viene undefined se ignora)
    const cambios = {}
    if (nombrePublicacion !== undefined)      cambios.nombre = nombrePublicacion
    if (tipoPublicacion !== undefined)        cambios.tipo = tipoPublicacion
    if (descripcionPublicacion !== undefined) cambios.descripcion = descripcionPublicacion
    if (precioPublicacion !== undefined)      cambios.precio = Number(precioPublicacion)

    const hayCambiosPublicacion = Object.keys(cambios).length > 0
    const hayCambiosImagenes = urlsImagenes !== undefined

    if (!hayCambiosPublicacion && !hayCambiosImagenes) {
        return { datos: null, error: obtenerMensaje('SIS-06') }
    }

    // Validar lo que llegó (las mismas reglas que al crear)
    if (hayCambiosImagenes && urlsImagenes.length > maximoImagenes) {
        return { datos: null, error: obtenerMensaje('PUB-01') }
    }

    if (hayCambiosImagenes && urlsImagenes.length === 0) {
        return { datos: null, error: obtenerMensaje('PUB-02') }
    }

    const nombreVacio = cambios.nombre !== undefined && cambios.nombre.trim() === ''
    const descripcionVacia = cambios.descripcion !== undefined && cambios.descripcion.trim() === ''
    const tipoInvalido = cambios.tipo !== undefined && !tiposPublicacion.includes(cambios.tipo)
    const precioInvalido = cambios.precio !== undefined && (Number.isNaN(cambios.precio) || cambios.precio < 0)

    if (nombreVacio || descripcionVacia || tipoInvalido || precioInvalido) {
        return { datos: null, error: obtenerMensaje('PUB-02') }
    }

    // Modificar los datos de la publicacion
    if (hayCambiosPublicacion) {
        const { error: errorModificarPublicacion } = await supabase
            .from('publicacion')
            .update(cambios)
            .eq('id_publicacion', idPublicacion)
            .select()
            .single()

        if (errorModificarPublicacion) {
            // Sin fila: la publicación no existe o no es de tu negocio (la base no avisa cuál de las dos)
            if (errorModificarPublicacion.code === codigoSinFilaEncontrada) {
                return { datos: null, error: obtenerMensaje('SIS-04') }
            }
            return { datos: null, error: obtenerMensaje('SIS-06') }
        }
    }

    // Reemplazar las imagenes
    if (hayCambiosImagenes) {
        const codigoErrorImagenes = await reemplazarImagenesPublicacion(idPublicacion, urlsImagenes)
        if (codigoErrorImagenes) {
            return { datos: null, error: obtenerMensaje(codigoErrorImagenes) }
        }
    }

    // Devolver la publicacion ya actualizada
    return await obtenerPublicacion({ idPublicacion })
}


/////// Eliminar una publicacion (solo el dueno del negocio) ///////
// Borra la publicación y también sus imágenes de Storage. Sus comentarios y calificaciones
// se borran solos (en cascada). Solo el dueño del negocio puede hacerlo.
export async function eliminarPublicacion({ idPublicacion }) {

    if (!idPublicacion) {
        return { datos: null, error: obtenerMensaje('SIS-06') }
    }

    // Las URLs hay que leerlas antes de borrar: después ya no habría forma de saber qué archivos eran
    const { data: imagenesPublicacion } = await supabase
        .from('imagen_publicacion')
        .select('url_imagen')
        .eq('id_publicacion', idPublicacion)

    // .select() hace que la base devuelva las filas que borró, y así se sabe si de verdad se borró algo
    const { data: publicacionesBorradas, error: errorEliminarPublicacion } = await supabase
        .from('publicacion')
        .delete()
        .eq('id_publicacion', idPublicacion)
        .select()

    if (errorEliminarPublicacion) {
        return { datos: null, error: obtenerMensaje('SIS-06') }
    }

    // Si no eres el dueño, Supabase no da error: responde bien pero no borra nada. Por eso se revisa aquí.
    if (publicacionesBorradas.length === 0) {
        return { datos: null, error: obtenerMensaje('SIS-04') }
    }

    // Borrar los archivos de Storage
    const urlsImagenes = (imagenesPublicacion || []).map((imagen) => imagen.url_imagen)
    await borrarArchivosImagenes(urlsImagenes)

    return { datos: null, error: null }
}


/////// Dar de baja una publicacion (solo administrador) ///////
// Es la versión del administrador: no hace falta ser el dueño y la baja queda en la bitácora.
export async function darBajaPublicacion({ idPublicacion }) {

    if (!idPublicacion) {
        return { datos: null, error: obtenerMensaje('SIS-06') }
    }

    const { error: errorBajaPublicacion } = await supabase.rpc(
        funcionDarBajaPublicacion, {
            p_id_publicacion: idPublicacion,
        })

    if (errorBajaPublicacion) {
        const codigoMensaje = buscarCodigoMensaje(errorBajaPublicacion, ['SIS-04'])
        if (codigoMensaje) {
            return { datos: null, error: obtenerMensaje(codigoMensaje) }
        }
        return { datos: null, error: obtenerMensaje('SIS-06') }
    }

    return { datos: null, error: null }
}

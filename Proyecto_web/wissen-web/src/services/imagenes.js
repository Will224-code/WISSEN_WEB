/////// Importacion de archivos ///////
import { supabase } from '../lib/supabaseClient';
import { obtenerMensaje } from '../lib/mensajes';
import { comprimirImagen } from '../lib/imagenes/comprimirImagen';
import { esImagenPermitida } from '../lib/imagenes/validarImagen';
import { crearRutaImagen, separarUrlImagen } from '../lib/imagenes/rutasImagen';


/////// Configuraciones ///////

// Nombres de los buckets de Supabase Storage.
const BUCKETS = {
    perfil: 'fotos_perfil',
    negocio: 'fotos_negocio',
    producto: 'imagenes_publicacion',
}


/////// Subir una imagen a Storage y devolver su URL ///////
export async function subirImagen({ archivo, destino }) {

    const bucket = BUCKETS[destino]
    if (!archivo || !bucket) {
        return { datos: null, error: obtenerMensaje('SIS-06') }
    }

    // Validar que sea una imagen permitida
    if (!esImagenPermitida(archivo)) {
        return { datos: null, error: obtenerMensaje('PUB-03') }
    }

    // La carpeta de la imagen lleva el id del usuario
    const { data: sesionUsuario } = await supabase.auth.getUser()
    if (!sesionUsuario.user) {
        return { datos: null, error: obtenerMensaje('SIS-02') }
    }

    // Comprimir
    const imagenComprimida = await comprimirImagen(archivo)
    if (!imagenComprimida) {
        return { datos: null, error: obtenerMensaje('PUB-03') }
    }

    // Ruta del archivo: <id del usuario>/<nombre unico>.webp
    const ruta = crearRutaImagen(sesionUsuario.user.id)

    // Subir a Storage
    const { error: errorSubirImagen } = await supabase.storage
        .from(bucket)
        .upload(ruta, imagenComprimida, { contentType: 'image/webp' })

    if (errorSubirImagen) {
        return { datos: null, error: obtenerMensaje('SIS-05') }
    }

    // Obtener la URL publica
    const { data: urlPublica } = supabase.storage.from(bucket).getPublicUrl(ruta)

    return { datos: urlPublica.publicUrl, error: null }
}


/////// Eliminar una imagen de Storage a partir de su URL ///////
export async function eliminarImagen({ urlImagen }) {

    // Descomponer la URL en bucket y ruta
    const ubicacion = separarUrlImagen(urlImagen)
    if (!ubicacion) {
        return { datos: null, error: obtenerMensaje('SIS-06') }
    }

    const { data: archivosBorrados, error: errorEliminarImagen } = await supabase.storage
        .from(ubicacion.bucket)
        .remove([ubicacion.ruta])

    if (errorEliminarImagen) {
        return { datos: null, error: obtenerMensaje('SIS-06') }
    }

    // Si no tienes permiso, Storage simplemente no borra nada
    if (archivosBorrados.length === 0) {
        return { datos: null, error: obtenerMensaje('SIS-04') }
    }

    return { datos: null, error: null }
}


/////// Subir las imagenes nuevas de una lista y devolver todas las URLs en orden ///////
// Cada imagen es { archivo } (nueva, se sube) o { url } (ya estaba guardada, se conserva).
// Si una falla se detiene todo y devuelve el error.
export async function subirImagenesNuevas({ imagenes, destino }) {

    const listaUrls = []

    for (const imagen of imagenes) {
        if (!imagen.archivo) {
            listaUrls.push(imagen.url)
            continue
        }

        const { datos: urlImagenSubida, error: errorSubirImagen } = await subirImagen({
            archivo: imagen.archivo,
            destino: destino,
        })
        if (errorSubirImagen) {
            return { datos: null, error: errorSubirImagen }
        }

        listaUrls.push(urlImagenSubida)
    }

    return { datos: listaUrls, error: null }
}

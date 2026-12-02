// Configuración

// Máximo 1200 px de lado y calidad media-alta
const ladoMaximo = 1200
const calidadWebp = 0.8

// Comprime una imagen en el navegador y devuelve un archivo WebP más chico, o null si no se pudo leer.
export async function comprimirImagen(archivo) {
    try {
        const imagen = await createImageBitmap(archivo)

        // El lado más largo queda en 1200 px como máximo, sin deformar ni agrandar imágenes chicas
        const escala = Math.min(1, ladoMaximo / Math.max(imagen.width, imagen.height))
        const ancho = Math.round(imagen.width * escala)
        const alto = Math.round(imagen.height * escala)

        const lienzo = document.createElement('canvas')
        lienzo.width = ancho
        lienzo.height = alto
        lienzo.getContext('2d').drawImage(imagen, 0, 0, ancho, alto)

        const imagenComprimida = await new Promise((resolver) => {
            lienzo.toBlob(resolver, 'image/webp', calidadWebp)
        })

        return imagenComprimida
    } catch {
        // Si el archivo está dañado o no es una imagen
        return null
    }
}

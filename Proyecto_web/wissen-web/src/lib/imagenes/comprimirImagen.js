/////// Configuraciones ///////

// Compresion: lado maximo de 1200 px y calidad media-alta 
const ladoMaximo = 1200
const calidadWebp = 0.8


/////// Comprimir una imagen en el navegador ///////
// Recibe un archivo y devuelve un (archivo en memoria mas pequeno en formato WebP.
// Devuelve null si el archivo no se pudo leer como imagen.
// No habla con Supabase: solo trabaja con el archivo.
export async function comprimirImagen(archivo) {

    try {
        // Leer la imagen y conocer sus medidas
        const imagen = await createImageBitmap(archivo)

        // Calcular la medida nueva: el lado mas largo queda en 1200 px como maximo,
        // se mantiene la proporcion y nunca se agranda una imagen pequena
        const escala = Math.min(1, ladoMaximo / Math.max(imagen.width, imagen.height))
        const ancho = Math.round(imagen.width * escala)
        const alto = Math.round(imagen.height * escala)

        // Dibujarla en un lienzo con la medida nueva
        const lienzo = document.createElement('canvas')
        lienzo.width = ancho
        lienzo.height = alto
        lienzo.getContext('2d').drawImage(imagen, 0, 0, ancho, alto)

        // Convertir el lienzo a un archivo WebP
        const imagenComprimida = await new Promise((resolver) => {
            lienzo.toBlob(resolver, 'image/webp', calidadWebp)
        })

        return imagenComprimida
    } catch {
        // Si el archivo esta dañado o no es realmente una imagen
        return null
    }
}

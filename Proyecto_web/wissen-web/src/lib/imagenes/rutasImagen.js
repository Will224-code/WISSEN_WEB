/////// Configuraciones ///////

// URL publica de Storage tiene esta forma:
//   https://xxx.supabase.co/storage/v1/object/public/<bucket>/<ruta del archivo>
const separadorUrlPublica = '/object/public/'


/////// Crear la ruta donde se guardara una imagen ///////
// Forma: <id del usuario>/<nombre unico>.webp
// La carpeta lleva el id del usuario para que la politica de Storage
// compruebe que cada quien solo escribe en la suya.
export function crearRutaImagen(idUsuario) {
    return `${idUsuario}/${crypto.randomUUID()}.webp`
}


/////// Separar una URL publica en bucket y ruta ///////
// Ejemplo:
//   separarUrlImagen('https://x.supabase.co/storage/v1/object/public/fotos_perfil/abc/foto.webp')
//   → { bucket: 'fotos_perfil', ruta: 'abc/foto.webp' }
// Devuelve null si la URL no tiene la forma esperada.
export function separarUrlImagen(urlImagen) {

    if (!urlImagen) {
        return null
    }

    const posicion = urlImagen.indexOf(separadorUrlPublica)
    if (posicion === -1) {
        return null
    }

    // Lo que queda despues del separador es "<bucket>/<ruta>"
    const bucketYRuta = urlImagen.slice(posicion + separadorUrlPublica.length)
    const primeraDiagonal = bucketYRuta.indexOf('/')
    if (primeraDiagonal === -1) {
        return null
    }

    return {
        bucket: bucketYRuta.slice(0, primeraDiagonal),
        ruta: bucketYRuta.slice(primeraDiagonal + 1),
    }
}

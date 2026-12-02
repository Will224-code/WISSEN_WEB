import { useRef } from 'react'
import { obtenerMensaje } from '../../lib/mensajes'
import { esImagenPermitida } from '../../lib/imagenes/validarImagen'
import ComponenteIconoSimbolo from '../comunes/ComponenteIconoSimbolo'
import { maximoImagenes } from '../../services/publicaciones'
import { armarClases } from '../../lib/formato/clases'
import '../../styles/componentes/formularios/selector-imagenes.css'

// Elige hasta 10 imágenes, la primera es la principal.
// Las imágenes nuevas traen archivo, las ya guardadas solo url.
export default function ComponenteSelectorImagenes({ imagenes, alCambiar, alError, invalido = false }) {
    const entrada = useRef(null)

    // Avisa el error al formulario, si el formulario quiso enterarse
    function avisarError(textoError) {
        if (alError) {
            alError(textoError)
        }
    }

    // Busca una imagen de la lista por su clave
    function buscarImagen(clave) {
        for (const imagen of imagenes) {
            if (imagen.clave === clave) {
                return imagen
            }
        }

        return null
    }

    // La lista sin la imagen que tiene esa clave
    function imagenesSin(clave) {
        const restantes = []

        for (const imagen of imagenes) {
            if (imagen.clave !== clave) {
                restantes.push(imagen)
            }
        }

        return restantes
    }

    function alElegir(evento) {
        const archivos = Array.from(evento.target.files || [])

        // Se limpia el campo para poder elegir otra vez el mismo archivo
        evento.target.value = ''
        if (archivos.length === 0) {
            return
        }

        // Todos los archivos deben ser imágenes permitidas
        for (const archivo of archivos) {
            if (!esImagenPermitida(archivo)) {
                avisarError(obtenerMensaje('PUB-03'))
                return
            }
        }

        // Entre las que ya hay y las nuevas no se pasa del máximo
        if (imagenes.length + archivos.length > maximoImagenes) {
            avisarError(obtenerMensaje('PUB-01'))
            return
        }

        avisarError('')

        // Cada imagen nueva lleva su archivo y una dirección temporal para mostrarla
        const nuevas = []
        for (const archivo of archivos) {
            nuevas.push({
                clave: 'n-' + crypto.randomUUID(),
                url: URL.createObjectURL(archivo),
                archivo,
            })
        }

        alCambiar(imagenes.concat(nuevas))
    }

    function quitar(clave) {
        const quitada = buscarImagen(clave)

        // Solo las imágenes nuevas tienen dirección temporal que liberar
        if (quitada && quitada.archivo) {
            URL.revokeObjectURL(quitada.url)
        }

        avisarError('')
        alCambiar(imagenesSin(clave))
    }

    // La imagen elegida pasa al primer lugar de la lista
    function hacerPrincipal(clave) {
        const elegida = buscarImagen(clave)

        alCambiar([elegida].concat(imagenesSin(clave)))
    }

    const lleno = imagenes.length >= maximoImagenes

    return (
        <div className="selector-imagenes">
            <input
                ref={entrada}
                className="selector-imagenes__entrada"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                onChange={alElegir}
                aria-label="Añadir imágenes"
                tabIndex={-1}
            />

            {imagenes.length === 0 ? (
                <button
                    type="button"
                    className="selector-imagenes__vacio"
                    aria-invalid={invalido ? 'true' : undefined}
                    onClick={() => entrada.current.click()}
                >
                    <ComponenteIconoSimbolo nombre="imagen" tamano="grande" />
                    <strong>Añadir imágenes</strong>
                    <span>Hasta {maximoImagenes} imágenes JPG, PNG o WebP</span>
                </button>
            ) : (
                <div className="selector-imagenes__principal">
                    <img src={imagenes[0].url} alt="Imagen principal" />
                    <span className="selector-imagenes__cuenta">
                        {imagenes.length} / {maximoImagenes}
                    </span>
                </div>
            )}

            <ul className="selector-imagenes__miniaturas">
                {imagenes.map((imagen, posicion) => (
                    <li
                        key={imagen.clave}
                        className={armarClases(['selector-imagenes__miniatura', posicion === 0 && 'es-principal'])}
                    >
                        <button
                            type="button"
                            className="selector-imagenes__elegir"
                            onClick={() => hacerPrincipal(imagen.clave)}
                            aria-label={
                                posicion === 0
                                    ? `Imagen ${posicion + 1}, principal`
                                    : `Hacer principal la imagen ${posicion + 1}`
                            }
                        >
                            <img src={imagen.url} alt="" />
                        </button>
                        <button
                            type="button"
                            className="selector-imagenes__quitar"
                            onClick={() => quitar(imagen.clave)}
                            aria-label={`Quitar la imagen ${posicion + 1}`}
                        >
                            <ComponenteIconoSimbolo nombre="cerrar" tamano="chico" />
                        </button>
                    </li>
                ))}
                {imagenes.length > 0 && !lleno && (
                    <li className="selector-imagenes__miniatura">
                        <button
                            type="button"
                            className="selector-imagenes__mas"
                            onClick={() => entrada.current.click()}
                            aria-label="Añadir más imágenes"
                        >
                            <ComponenteIconoSimbolo nombre="mas" />
                        </button>
                    </li>
                )}
            </ul>

            <p className="selector-imagenes__ayuda">
                La primera imagen será la principal; toca otra para cambiarla. {imagenes.length}/{maximoImagenes}{' '}
                imágenes.
            </p>
        </div>
    )
}

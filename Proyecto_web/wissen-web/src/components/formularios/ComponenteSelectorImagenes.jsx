import { useRef } from 'react'
import { obtenerMensaje } from '../../lib/mensajes'
import { esImagenPermitida } from '../../lib/imagenes/validarImagen'
import ComponenteIconoSimbolo from '../comunes/ComponenteIconoSimbolo'
import { maximoImagenes } from '../../services/publicaciones'
import '../../styles/componentes/formularios/selector-imagenes.css'

// Elige hasta 10 imágenes. La primera es la principal.
// imagenes: [{ clave, url, archivo? }]  (archivo existe solo en las nuevas; las ya guardadas solo traen url)
// alCambiar(nuevaLista) · alError(texto)
export default function ComponenteSelectorImagenes({ imagenes, alCambiar, alError, invalido = false }) {
    const entrada = useRef(null)

    function alElegir(evento) {
        const archivos = Array.from(evento.target.files ?? [])
        evento.target.value = ''
        if (archivos.length === 0) return

        if (!archivos.every(esImagenPermitida)) {
            alError?.(obtenerMensaje('PUB-03'))
            return
        }
        if (imagenes.length + archivos.length > maximoImagenes) {
            alError?.(obtenerMensaje('PUB-01'))
            return
        }
        alError?.('')
        const nuevas = archivos.map((archivo) => ({
            clave: `n-${crypto.randomUUID()}`,
            url: URL.createObjectURL(archivo),
            archivo,
        }))
        alCambiar([...imagenes, ...nuevas])
    }

    function quitar(clave) {
        const quitada = imagenes.find((imagen) => imagen.clave === clave)
        if (quitada?.archivo) URL.revokeObjectURL(quitada.url)
        alError?.('')
        alCambiar(imagenes.filter((imagen) => imagen.clave !== clave))
    }

    function hacerPrincipal(clave) {
        const elegida = imagenes.find((imagen) => imagen.clave === clave)
        alCambiar([elegida, ...imagenes.filter((imagen) => imagen.clave !== clave)])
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
                    onClick={() => entrada.current?.click()}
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
                {imagenes.map((imagen, i) => (
                    <li
                        key={imagen.clave}
                        className={['selector-imagenes__miniatura', i === 0 && 'es-principal']
                            .filter(Boolean)
                            .join(' ')}
                    >
                        <button
                            type="button"
                            className="selector-imagenes__elegir"
                            onClick={() => hacerPrincipal(imagen.clave)}
                            aria-label={i === 0 ? `Imagen ${i + 1}, principal` : `Hacer principal la imagen ${i + 1}`}
                        >
                            <img src={imagen.url} alt="" />
                        </button>
                        <button
                            type="button"
                            className="selector-imagenes__quitar"
                            onClick={() => quitar(imagen.clave)}
                            aria-label={`Quitar la imagen ${i + 1}`}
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
                            onClick={() => entrada.current?.click()}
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

import { useState } from 'react'
import ComponenteIconoSimbolo from './ComponenteIconoSimbolo'
import '../styles/componentes/publicacion/galeria.css'

// Foto instantánea con cinta, contador «1 / 3», flechas y miniaturas (.galeria del boceto).
// imagenes: [{ url_imagen, orden }] (se ordenan por orden)
export default function ComponenteImagenGaleria({ imagenes = [], className = '' }) {
    const [posicion, setPosicion] = useState(0)
    const lista = [...imagenes].sort((imagenA, imagenB) => imagenA.orden - imagenB.orden)
    const total = lista.length
    const actual = Math.min(posicion, Math.max(total - 1, 0))

    function mover(paso) {
        setPosicion((actual + paso + total) % total)
    }

    return (
        <div className={['galeria', className].filter(Boolean).join(' ')}>
            <div className="galeria__foto">
                <div className="galeria__marco">
                    {total > 0 ? (
                        <img className="galeria__imagen" src={lista[actual].url_imagen} alt="" />
                    ) : (
                        <ComponenteIconoSimbolo nombre="imagen" tamano="grande" />
                    )}

                    {total > 1 && (
                        <>
                            <button type="button" className="galeria__flecha galeria__flecha--atras" onClick={() => mover(-1)} aria-label="Imagen anterior">
                                <ComponenteIconoSimbolo nombre="atras" />
                            </button>
                            <button type="button" className="galeria__flecha galeria__flecha--siguiente" onClick={() => mover(1)} aria-label="Imagen siguiente">
                                <ComponenteIconoSimbolo nombre="siguiente" />
                            </button>
                        </>
                    )}

                    {total > 0 && (
                        <span className="galeria__contador">
                            {actual + 1} / {total}
                        </span>
                    )}
                </div>
            </div>

            {total > 1 && (
                <div className="galeria__miniaturas">
                    {lista.map((imagen, i) => (
                        <button
                            key={imagen.url_imagen + i}
                            type="button"
                            className={['galeria__miniatura', i === actual && 'es-activa'].filter(Boolean).join(' ')}
                            onClick={() => setPosicion(i)}
                            aria-label={`Ver imagen ${i + 1} de ${total}`}
                            aria-current={i === actual}
                        >
                            <img src={imagen.url_imagen} alt="" loading="lazy" />
                        </button>
                    ))}
                </div>
            )}
        </div>
    )
}

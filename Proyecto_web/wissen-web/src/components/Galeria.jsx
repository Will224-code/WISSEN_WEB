import { useState } from 'react'
import Icono from './Icono'
import '../styles/piezas/galeria.css'

// Foto instantánea con cinta, contador «1 / 3», flechas y miniaturas (.galeria del boceto).
// imagenes: [{ url_imagen, orden }] (se ordenan por orden)
export default function Galeria({ imagenes = [], className = '' }) {
    const [posicion, setPosicion] = useState(0)
    const lista = [...imagenes].sort((a, b) => a.orden - b.orden)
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
                        <Icono nombre="imagen" tamano="grande" />
                    )}

                    {total > 1 && (
                        <>
                            <button type="button" className="galeria__flecha galeria__flecha--atras" onClick={() => mover(-1)} aria-label="Imagen anterior">
                                <Icono nombre="atras" />
                            </button>
                            <button type="button" className="galeria__flecha galeria__flecha--siguiente" onClick={() => mover(1)} aria-label="Imagen siguiente">
                                <Icono nombre="siguiente" />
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

import { useRef, useState } from 'react'
import ComponenteIconoSimbolo from '../comunes/ComponenteIconoSimbolo'
import '../../styles/componentes/publicacion/estrellas.css'

const MAXIMO = 5
const POSICIONES = [1, 2, 3, 4, 5]

function limitar(numero, minimo, maximo) {
    return Math.min(maximo, Math.max(minimo, numero))
}

// modo="lectura": pinta un valor; admite medias y decimales (por ejemplo 4.3).
// modo="seleccion": el usuario elige de 1 a 5 (estrellas grandes).
//   valor: la calificación actual · alElegir(n): se llama al elegir
//   Teclado: flechas, Inicio y Fin · deshabilitado: no deja elegir
export default function ComponenteSelectorEstrellas({
    modo = 'lectura',
    valor = 0,
    alElegir,
    deshabilitado = false,
    etiqueta = 'Calificación',
    className = '',
}) {
    const [resaltado, setResaltado] = useState(0)
    const botones = useRef([])
    const valorSeguro = limitar(Number(valor) || 0, 0, MAXIMO)

    if (modo === 'seleccion') {
        const elegido = Math.round(valorSeguro)
        const mostrado = resaltado || elegido

        function elegir(numero) {
            if (deshabilitado || !alElegir) return
            alElegir(numero)
        }

        function moverConTeclado(evento, numero) {
            let destino = null
            if (evento.key === 'ArrowRight' || evento.key === 'ArrowUp') destino = limitar(numero + 1, 1, MAXIMO)
            if (evento.key === 'ArrowLeft' || evento.key === 'ArrowDown') destino = limitar(numero - 1, 1, MAXIMO)
            if (evento.key === 'Home') destino = 1
            if (evento.key === 'End') destino = MAXIMO
            if (destino === null) return

            evento.preventDefault()
            botones.current[destino - 1]?.focus()
            elegir(destino)
        }

        return (
            <div
                className={['estrellas', 'estrellas--seleccion', className].filter(Boolean).join(' ')}
                role="radiogroup"
                aria-label={etiqueta}
                onMouseLeave={() => setResaltado(0)}
            >
                {POSICIONES.map((numero) => {
                    // Solo una estrella recibe el Tab: la elegida, o la primera si no hay
                    const recibeTab = elegido ? numero === elegido : numero === 1
                    return (
                        <button
                            key={numero}
                            ref={(elemento) => (botones.current[numero - 1] = elemento)}
                            type="button"
                            role="radio"
                            aria-checked={numero === elegido}
                            aria-label={numero === 1 ? '1 estrella' : `${numero} estrellas`}
                            tabIndex={recibeTab ? 0 : -1}
                            disabled={deshabilitado}
                            className={['estrellas__opcion', numero > mostrado && 'estrellas__opcion--apagada']
                                .filter(Boolean)
                                .join(' ')}
                            onClick={() => elegir(numero)}
                            onKeyDown={(evento) => moverConTeclado(evento, numero)}
                            onMouseEnter={() => !deshabilitado && setResaltado(numero)}
                        >
                            <ComponenteIconoSimbolo nombre="estrella" tamano="grande" />
                        </button>
                    )
                })}
            </div>
        )
    }

    // Modo lectura: estrella apagada abajo y la encendida encima, recortada
    const textoValor = valorSeguro.toLocaleString('es-MX', { maximumFractionDigits: 1 })

    return (
        <span
            className={['estrellas', className].filter(Boolean).join(' ')}
            role="img"
            aria-label={`${textoValor} de ${MAXIMO} estrellas`}
        >
            {POSICIONES.map((numero) => {
                const parte = limitar(valorSeguro - (numero - 1), 0, 1)
                return (
                    <span key={numero} className="estrellas__estrella">
                        <span className="estrellas__apagada">
                            <ComponenteIconoSimbolo nombre="estrella" />
                        </span>
                        <span className="estrellas__encendida" style={{ width: `${Math.round(parte * 100)}%` }}>
                            <ComponenteIconoSimbolo nombre="estrella" />
                        </span>
                    </span>
                )
            })}
        </span>
    )
}

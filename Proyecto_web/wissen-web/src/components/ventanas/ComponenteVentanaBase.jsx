import { useEffect, useId, useRef } from 'react'
import { createPortal } from 'react-dom'
import ComponenteIconoSimbolo from '../comunes/ComponenteIconoSimbolo'
import '../../styles/componentes/ventanas/ventana.css'

// Ventana emergente sobre un velo oscuro, se cierra con Escape o pulsando el velo.
// contenido va entre el texto y los botones. children son los botones de acción.
export default function ComponenteVentanaBase({
    variante = 'confirmacion',
    icono,
    tono = 'azul',
    titulo,
    texto,
    contenido,
    alCerrar,
    children,
}) {
    const idTitulo = useId()
    const cuadro = useRef(null)
    const cerrarRef = useRef(alCerrar)

    useEffect(() => {
        cerrarRef.current = alCerrar
    })

    useEffect(() => {
        const anterior = document.activeElement
        cuadro.current?.focus()

        function alTeclear(evento) {
            if (evento.key === 'Escape') cerrarRef.current?.()
        }
        document.addEventListener('keydown', alTeclear)

        return () => {
            document.removeEventListener('keydown', alTeclear)
            anterior?.focus?.()
        }
    }, [])

    function alPulsarVelo(evento) {
        if (evento.target === evento.currentTarget) alCerrar?.()
    }

    return createPortal(
        <div className="ventana__velo" onMouseDown={alPulsarVelo}>
            <div
                ref={cuadro}
                className={`ventana ventana--${variante}`}
                role="dialog"
                aria-modal="true"
                aria-labelledby={idTitulo}
                tabIndex={-1}
            >
                {icono && (
                    <span className={`ventana__icono ventana__icono--${tono}`}>
                        <ComponenteIconoSimbolo nombre={icono} tamano="grande" />
                    </span>
                )}
                <h3 className="ventana__titulo" id={idTitulo}>
                    {titulo}
                </h3>
                {texto && <p className="ventana__texto">{texto}</p>}
                {contenido && <div className="ventana__contenido">{contenido}</div>}
                {children && <div className="ventana__acciones">{children}</div>}
            </div>
        </div>,
        document.body,
    )
}

import { useEffect, useRef } from 'react'
import Icono from './Icono'
import '../styles/piezas/aviso.css'

// Aviso de éxito: aparece abajo y desaparece solo a los ~4 segundos.
export default function Aviso({ mensaje, alCerrar, duracion = 4000 }) {
    const cerrarRef = useRef(alCerrar)

    useEffect(() => {
        cerrarRef.current = alCerrar
    })

    useEffect(() => {
        if (!mensaje) return undefined
        const temporizador = setTimeout(() => cerrarRef.current?.(), duracion)
        return () => clearTimeout(temporizador)
    }, [mensaje, duracion])

    if (!mensaje) return null

    return (
        <div className="aviso" role="status">
            <Icono nombre="listo" />
            <span>{mensaje}</span>
        </div>
    )
}

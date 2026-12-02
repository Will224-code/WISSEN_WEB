import { useEffect, useState } from 'react'
import ComponenteIconoSimbolo from '../comunes/ComponenteIconoSimbolo'
import '../../styles/componentes/formularios/buscador.css'

// Cuadro de búsqueda con lupa.
// valor: el texto que ya se está buscando (lo controla la página).
// alBuscar(texto): se llama cuando el usuario deja de escribir `espera` milisegundos,
//   para no pedirle datos a Supabase por cada tecla.
export default function ComponenteCampoBuscador({
    valor = '',
    alBuscar,
    marcador = 'Buscar',
    etiqueta = 'Buscar',
    espera = 300,
    className = '',
}) {
    // Lo que se ve en el cuadro (cambia con cada tecla)
    const [texto, setTexto] = useState(valor)

    // Si la página cambia el valor desde fuera (por ejemplo «Limpiar filtros»), el cuadro lo copia
    const [valorAnterior, setValorAnterior] = useState(valor)
    if (valor !== valorAnterior) {
        setValorAnterior(valor)
        setTexto(valor)
    }

    // Espera a que el usuario deje de escribir y entonces avisa
    useEffect(() => {
        if (texto === valor) return
        const temporizador = setTimeout(() => alBuscar?.(texto), espera)
        return () => clearTimeout(temporizador)
    }, [texto, valor, espera, alBuscar])

    return (
        <div className={['buscador', className].filter(Boolean).join(' ')}>
            <ComponenteIconoSimbolo nombre="buscar" tamano="chico" className="buscador__icono" />
            <input
                type="search"
                className="buscador__control"
                value={texto}
                placeholder={marcador}
                aria-label={etiqueta}
                onChange={(evento) => setTexto(evento.target.value)}
            />
        </div>
    )
}

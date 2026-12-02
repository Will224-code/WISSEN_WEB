import { useState } from 'react'
import Boton from './Boton'
import Opcion from './Opcion'
import Ventana from './Ventana'
import '../styles/piezas/ventana-eleccion.css'

// Ventana para elegir una opción de una lista y continuar.
// opciones: [{ valor, etiqueta }] · alContinuar(valor) · alCancelar()
export default function VentanaEleccion({
    icono = 'tienda',
    tono = 'azul',
    titulo,
    texto,
    opciones,
    textoContinuar = 'Continuar',
    alContinuar,
    alCancelar,
}) {
    const [elegida, setElegida] = useState('')
    const nombre = 'eleccion-' + titulo

    return (
        <Ventana
            icono={icono}
            tono={tono}
            titulo={titulo}
            texto={texto}
            alCerrar={alCancelar}
            contenido={
                <div className="ventana-eleccion" role="radiogroup" aria-label={titulo}>
                    {opciones.map((o) => (
                        <Opcion
                            key={o.valor}
                            nombre={nombre}
                            valor={String(o.valor)}
                            marcada={elegida === String(o.valor)}
                            alCambiar={setElegida}
                        >
                            {o.etiqueta}
                        </Opcion>
                    ))}
                </div>
            }
        >
            <Boton disabled={!elegida} onClick={() => alContinuar?.(elegida)}>
                {textoContinuar}
            </Boton>
            <Boton variante="contorno" onClick={alCancelar}>
                Cancelar
            </Boton>
        </Ventana>
    )
}

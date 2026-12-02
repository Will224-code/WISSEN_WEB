import { useState } from 'react'
import ComponenteBotonGeneral from './ComponenteBotonGeneral'
import ComponenteSelectorOpcion from './ComponenteSelectorOpcion'
import ComponenteVentanaBase from './ComponenteVentanaBase'
import '../styles/piezas/ventana-eleccion.css'

// Ventana para elegir una opción de una lista y continuar.
// opciones: [{ valor, etiqueta }] · alContinuar(valor) · alCancelar()
export default function ComponenteVentanaEleccion({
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
        <ComponenteVentanaBase
            icono={icono}
            tono={tono}
            titulo={titulo}
            texto={texto}
            alCerrar={alCancelar}
            contenido={
                <div className="ventana-eleccion" role="radiogroup" aria-label={titulo}>
                    {opciones.map((o) => (
                        <ComponenteSelectorOpcion
                            key={o.valor}
                            nombre={nombre}
                            valor={String(o.valor)}
                            marcada={elegida === String(o.valor)}
                            alCambiar={setElegida}
                        >
                            {o.etiqueta}
                        </ComponenteSelectorOpcion>
                    ))}
                </div>
            }
        >
            <ComponenteBotonGeneral disabled={!elegida} onClick={() => alContinuar?.(elegida)}>
                {textoContinuar}
            </ComponenteBotonGeneral>
            <ComponenteBotonGeneral variante="contorno" onClick={alCancelar}>
                Cancelar
            </ComponenteBotonGeneral>
        </ComponenteVentanaBase>
    )
}

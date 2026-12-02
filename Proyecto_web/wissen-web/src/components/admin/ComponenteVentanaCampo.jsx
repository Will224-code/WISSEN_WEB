import { useState } from 'react'
import ComponenteMensajeAlerta from '../comunes/ComponenteMensajeAlerta'
import ComponenteBotonGeneral from '../formularios/ComponenteBotonGeneral'
import ComponenteCampoFormulario from '../formularios/ComponenteCampoFormulario'
import ComponenteVentanaBase from '../ventanas/ComponenteVentanaBase'

// Ventana con un campo de texto: agregar o editar categoría, agregar administrador.
// alEnviar es async y devuelve { error }. Si hay error sale en la ventana.
export default function ComponenteVentanaCampo({
    titulo,
    texto,
    etiqueta,
    marcador,
    valorInicial = '',
    textoConfirmar = 'Aceptar',
    alEnviar,
    alCancelar,
}) {
    const [valor, setValor] = useState(valorInicial)
    const [error, setError] = useState('')
    const [enviando, setEnviando] = useState(false)

    async function enviar(evento) {
        evento.preventDefault()
        setError('')
        setEnviando(true)
        const resultado = await alEnviar?.(valor)
        setEnviando(false)
        if (resultado?.error) setError(resultado.error)
    }

    const formulario = (
        <form id="ventana-campo" onSubmit={enviar} noValidate>
            <ComponenteCampoFormulario
                etiqueta={etiqueta}
                placeholder={marcador}
                value={valor}
                onChange={(evento) => setValor(evento.target.value)}
                autoFocus
                disabled={enviando}
            />
            <ComponenteMensajeAlerta mensaje={error} />
        </form>
    )

    return (
        <ComponenteVentanaBase
            titulo={titulo}
            texto={texto}
            contenido={formulario}
            alCerrar={enviando ? undefined : alCancelar}
        >
            <ComponenteBotonGeneral variante="confirmar" type="submit" form="ventana-campo" disabled={enviando}>
                {enviando ? 'Guardando…' : textoConfirmar}
            </ComponenteBotonGeneral>
            <ComponenteBotonGeneral variante="contorno-peligro" onClick={alCancelar} disabled={enviando}>
                Cancelar
            </ComponenteBotonGeneral>
        </ComponenteVentanaBase>
    )
}

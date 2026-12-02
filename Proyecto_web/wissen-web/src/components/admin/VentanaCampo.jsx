import { useState } from 'react'
import Alerta from '../Alerta'
import Boton from '../Boton'
import Campo from '../Campo'
import Ventana from '../Ventana'

// Ventana con un solo campo de texto: agregar o editar categoría, agregar administrador (ventanas 36, 37 y 40).
// alEnviar(valor) es async y devuelve { error }: si hay error se muestra dentro de la ventana;
// si no, quien la usa decide cerrarla (dentro de alEnviar o después).
export default function VentanaCampo({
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
            <Campo
                etiqueta={etiqueta}
                placeholder={marcador}
                value={valor}
                onChange={(e) => setValor(e.target.value)}
                autoFocus
                disabled={enviando}
            />
            <Alerta mensaje={error} />
        </form>
    )

    return (
        <Ventana titulo={titulo} texto={texto} contenido={formulario} alCerrar={enviando ? undefined : alCancelar}>
            <Boton variante="confirmar" type="submit" form="ventana-campo" disabled={enviando}>
                {enviando ? 'Guardando…' : textoConfirmar}
            </Boton>
            <Boton variante="contorno-peligro" onClick={alCancelar} disabled={enviando}>
                Cancelar
            </Boton>
        </Ventana>
    )
}

import { useState } from 'react'
import { obtenerMensaje } from '../lib/mensajes'
import ComponenteMensajeAlerta from './ComponenteMensajeAlerta'
import ComponenteBotonGeneral from './ComponenteBotonGeneral'
import ComponenteIconoSimbolo from './ComponenteIconoSimbolo'
import '../styles/componentes/publicacion/formulario-comentario.css'

const MAXIMO = 200

// Cuadro para escribir un comentario.
// alEnviar(texto): async; devuelve { error } (texto del error) o { error: null }
// bloqueado: visitante; el cuadro no se puede usar y al tocarlo llama a alPulsarBloqueado
export default function ComponenteFormularioComentario({ alEnviar, bloqueado = false, alPulsarBloqueado }) {
    const [texto, setTexto] = useState('')
    const [error, setError] = useState('')
    const [enviando, setEnviando] = useState(false)

    async function enviar(evento) {
        evento.preventDefault()
        if (bloqueado) {
            alPulsarBloqueado?.()
            return
        }
        if (!texto.trim()) {
            setError(obtenerMensaje('COM-01'))
            return
        }
        setError('')
        setEnviando(true)
        const respuesta = await alEnviar?.(texto.trim())
        setEnviando(false)
        if (respuesta?.error) {
            setError(respuesta.error)
            return
        }
        setTexto('')
    }

    return (
        <form className="formulario-comentario" onSubmit={enviar} noValidate>
            <div
                className={['formulario-comentario__cuadro', bloqueado && 'es-bloqueado'].filter(Boolean).join(' ')}
                onClick={bloqueado ? alPulsarBloqueado : undefined}
            >
                <textarea
                    className="formulario-comentario__texto"
                    aria-label="Escribe tu comentario"
                    placeholder="Escribe tu comentario"
                    maxLength={MAXIMO}
                    value={texto}
                    disabled={bloqueado || enviando}
                    onChange={(evento) => setTexto(evento.target.value)}
                />
                <span className="formulario-comentario__contador">
                    {texto.length}/{MAXIMO}
                </span>
            </div>

            <ComponenteMensajeAlerta mensaje={error} />

            <div className="formulario-comentario__acciones">
                {bloqueado ? (
                    <>
                        <ComponenteBotonGeneral variante="secundario" onClick={alPulsarBloqueado}>
                            <ComponenteIconoSimbolo nombre="candado" /> Comentar
                        </ComponenteBotonGeneral>
                        <span className="formulario-comentario__aviso">Regístrate para calificar y comentar</span>
                    </>
                ) : (
                    <ComponenteBotonGeneral type="submit" disabled={enviando}>
                        {enviando ? 'Guardando…' : 'Comentar'}
                    </ComponenteBotonGeneral>
                )}
            </div>
        </form>
    )
}

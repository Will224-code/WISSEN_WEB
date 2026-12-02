import { useState } from 'react'
import ComponenteMensajeAlerta from '../comunes/ComponenteMensajeAlerta'
import ComponenteVentanaConfirmacion from '../ventanas/ComponenteVentanaConfirmacion'

// Lo que se borra junto con cada tipo de baja (ventana 35 del boceto)
const TIPOS = {
    publicación: { det: 'esta', dep: 'Se borrarán también sus imágenes, calificaciones y comentarios.' },
    comentario: { det: 'este', dep: '' },
    categoría: { det: 'esta', dep: '' },
    negocio: { det: 'este', dep: 'Se borrarán también sus publicaciones.' },
    usuario: { det: 'este', dep: 'Se borrarán también sus negocios, calificaciones y comentarios.' },
    administrador: { det: 'este', dep: 'Perderá su acceso al panel; seguirá teniendo su cuenta de usuario.' },
}

// Qué pasa con los negocios de una categoría que se elimina
function textoCategoria(negociosAfectados) {
    if (!negociosAfectados) return 'Ningún negocio la usa.'
    return `${negociosAfectados} ${negociosAfectados === 1 ? 'negocio pasará' : 'negocios pasarán'} a la categoría «Otro».`
}

// Confirmación de una baja del administrador (ventana 35). Siempre en tono rojo.
// tipo: publicación | comentario | categoría | negocio | usuario | administrador
// nombre: qué se da de baja (se muestra en negritas) · negociosAfectados: solo para categoría
// ejecutar() es async y devuelve { error }. Si falla, el error sale dentro de la ventana;
// si sale bien, se llama alTerminar() (quien la usa cierra, recarga y muestra el aviso).
export default function ComponenteVentanaBaja({ tipo, nombre, negociosAfectados, ejecutar, alTerminar, alCancelar }) {
    const [error, setError] = useState('')
    const { det, dep } = TIPOS[tipo]
    const detalle = tipo === 'categoría' ? textoCategoria(negociosAfectados) : dep

    async function confirmar() {
        setError('')
        const { error: errorBaja } = await ejecutar()
        if (errorBaja) {
            setError(errorBaja)
            return
        }
        alTerminar?.()
    }

    return (
        <ComponenteVentanaConfirmacion
            icono="alerta"
            tono="rojo"
            peligro
            titulo={`¿Dar de baja ${det} ${tipo}?`}
            texto={
                <>
                    <b>{nombre}</b>
                    <br />
                    {detalle} Esta acción es permanente y no se puede deshacer. Quedará registrada en la bitácora.
                </>
            }
            textoConfirmar="Eliminar"
            alConfirmar={confirmar}
            alCancelar={alCancelar}
            contenido={error ? <ComponenteMensajeAlerta mensaje={error} /> : null}
        />
    )
}

import Boton from './Boton'
import Ventana from './Ventana'

// Ventana «Opciones» de una publicación: modificar o eliminar.
export default function VentanaOpciones({
    titulo = 'Opciones de la publicación',
    texto = '¿Qué quieres hacer con esta publicación?',
    alModificar,
    alEliminar,
    alCancelar,
}) {
    return (
        <Ventana icono="opciones" tono="morado" titulo={titulo} texto={texto} alCerrar={alCancelar}>
            <Boton onClick={alModificar}>Modificar</Boton>
            <Boton variante="peligro" onClick={alEliminar}>
                Eliminar
            </Boton>
            <Boton variante="contorno" onClick={alCancelar}>
                Cancelar
            </Boton>
        </Ventana>
    )
}

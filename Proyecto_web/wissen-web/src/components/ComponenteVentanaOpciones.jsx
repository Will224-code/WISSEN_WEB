import ComponenteBotonGeneral from './ComponenteBotonGeneral'
import ComponenteVentanaBase from './ComponenteVentanaBase'

// Ventana «Opciones» de una publicación: modificar o eliminar.
export default function ComponenteVentanaOpciones({
    titulo = 'Opciones de la publicación',
    texto = '¿Qué quieres hacer con esta publicación?',
    alModificar,
    alEliminar,
    alCancelar,
}) {
    return (
        <ComponenteVentanaBase icono="opciones" tono="morado" titulo={titulo} texto={texto} alCerrar={alCancelar}>
            <ComponenteBotonGeneral onClick={alModificar}>Modificar</ComponenteBotonGeneral>
            <ComponenteBotonGeneral variante="peligro" onClick={alEliminar}>
                Eliminar
            </ComponenteBotonGeneral>
            <ComponenteBotonGeneral variante="contorno" onClick={alCancelar}>
                Cancelar
            </ComponenteBotonGeneral>
        </ComponenteVentanaBase>
    )
}

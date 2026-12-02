import ComponenteBotonGeneral from './ComponenteBotonGeneral'
import ComponenteCampoFormulario from './ComponenteCampoFormulario'
import ComponenteIconoSimbolo from './ComponenteIconoSimbolo'
import '../styles/componentes/negocio/redes.css'

// Grupo de hasta `maximo` enlaces de una red social (pantalla 17).
// nombre: «Facebook» · enlaces: lista de textos (puede haber campos vacíos)
// alCambiar(lista): lista nueva · alLlegarAlMaximo(): se intentó agregar el enlace número maximo + 1 (NEG-03)
export default function ComponenteBloqueRed({ nombre, enlaces, alCambiar, alLlegarAlMaximo, maximo = 3 }) {
    function cambiarEnlace(posicion, valor) {
        alCambiar(enlaces.map((enlace, i) => (i === posicion ? valor : enlace)))
    }

    function agregar() {
        if (enlaces.length >= maximo) {
            alLlegarAlMaximo?.()
            return
        }
        alCambiar([...enlaces, ''])
    }

    return (
        <div className="bloque-red">
            <div className="bloque-red__cabecera">
                <b>{nombre}</b>
                <span className="bloque-red__cuenta">
                    {enlaces.length} / {maximo} enlaces
                </span>
            </div>
            <div className="bloque-red__enlaces">
                {enlaces.map((enlace, posicion) => (
                    <ComponenteCampoFormulario
                        key={posicion}
                        aria-label={`Enlace ${posicion + 1} de ${nombre}`}
                        placeholder={`https://enlace-de-${nombre.toLowerCase()}`}
                        value={enlace}
                        onChange={(evento) => cambiarEnlace(posicion, evento.target.value)}
                    />
                ))}
            </div>
            <ComponenteBotonGeneral variante="texto" onClick={agregar}>
                <ComponenteIconoSimbolo nombre="mas" tamano="chico" /> Agregar otro enlace
            </ComponenteBotonGeneral>
        </div>
    )
}

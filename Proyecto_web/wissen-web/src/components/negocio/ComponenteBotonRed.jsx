import ComponenteIconoSimbolo from '../comunes/ComponenteIconoSimbolo'
import '../../styles/componentes/negocio/redes.css'

const NOMBRE_RED = { facebook: 'Facebook', instagram: 'Instagram', twitter: 'Twitter' }

// Enlace a una red social del negocio, con forma de chip.
// red: 'facebook' | 'instagram' | 'twitter' · enlace: URL
export default function ComponenteBotonRed({ red, enlace }) {
    return (
        <a className="boton-red" href={enlace} target="_blank" rel="noreferrer">
            <ComponenteIconoSimbolo nombre="enlace" tamano="chico" />
            {NOMBRE_RED[red?.toLowerCase()] ?? red}
        </a>
    )
}

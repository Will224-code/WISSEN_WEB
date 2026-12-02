import { Link } from 'react-router-dom'
import ComponenteIconoSimbolo from './ComponenteIconoSimbolo'
import { armarClases } from '../../lib/formato/clases'
import '../../styles/componentes/comunes/dato-contacto.css'

// Ícono con un dato: [Vendido por], contacto del vendedor, etc.
// enlace vuelve el valor un enlace externo (WhatsApp). a vuelve toda la fila un enlace interno.
export default function ComponenteDatoContacto({
    icono = 'telefono',
    nota,
    valor,
    vacio = '—',
    enlace,
    alPulsarEnlace,
    a,
    textoIr = 'Ver',
    resaltado = false,
}) {
    const variante = a ? 'boton' : null
    const clases = armarClases([
        'dato-contacto',
        variante && `dato-contacto--${variante}`,
        resaltado && 'dato-contacto--resaltado',
    ])

    const contenido = (
        <>
            <span className="dato-contacto__icono">
                <ComponenteIconoSimbolo nombre={icono} />
            </span>
            <span className="dato-contacto__texto">
                {nota && <span className="dato-contacto__nota">{nota}</span>}
                {enlace && valor ? (
                    <a
                        className="dato-contacto__valor dato-contacto__enlace"
                        href={enlace}
                        target="_blank"
                        rel="noreferrer"
                        onClick={alPulsarEnlace}
                    >
                        {valor}
                    </a>
                ) : (
                    <strong className="dato-contacto__valor">{valor || vacio}</strong>
                )}
            </span>
            {a && (
                <span className="dato-contacto__ir">
                    {textoIr} <ComponenteIconoSimbolo nombre="siguiente" tamano="chico" />
                </span>
            )}
        </>
    )

    if (a) {
        return (
            <Link className={clases} to={a}>
                {contenido}
            </Link>
        )
    }

    return <div className={clases}>{contenido}</div>
}

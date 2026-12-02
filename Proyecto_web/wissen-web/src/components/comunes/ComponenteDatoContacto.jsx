import { Link } from 'react-router-dom'
import ComponenteIconoSimbolo from './ComponenteIconoSimbolo'
import '../../styles/componentes/comunes/dato-contacto.css'

// Ícono en un cuadro + texto: «Vendido por», contacto del vendedor, contacto automático (.info del boceto).
// icono: nombre del ícono · nota: texto pequeño de arriba · valor: el dato en negritas
// enlace: si llega, el valor es un enlace externo (por ejemplo WhatsApp) · alPulsarEnlace: se llama al pulsarlo
// a: ruta interna; con ella toda la fila se pulsa y muestra `textoIr ›` (variante boton)
// variante: boton (toda la fila se pulsa) | resaltado (ícono en amarillo)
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
    const clases = ['dato-contacto', variante && `dato-contacto--${variante}`, resaltado && 'dato-contacto--resaltado']
        .filter(Boolean)
        .join(' ')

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

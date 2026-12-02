import ComponenteImagenAvatar from '../comunes/ComponenteImagenAvatar'
import ComponenteIconoSimbolo from '../comunes/ComponenteIconoSimbolo'
import ComponenteMenuOpciones from '../comunes/ComponenteMenuOpciones'
import { armarClases } from '../../lib/formato/clases'
import '../../styles/componentes/admin/fila-lista.css'

// Fila de las listas del administrador, va dentro de un <ul>. forma: circulo, avatar o miniatura.
// Con alPulsar toda la fila se pulsa. opciones es el menú ⋮: [{ etiqueta, alPulsar, peligro, icono }]
export default function ComponenteFilaLista({
    forma = 'circulo',
    foto,
    icono = 'tienda',
    titulo,
    secundario,
    etiquetas = [],
    derecha,
    opciones,
    alPulsar,
    textoAbre = 'Ver detalle',
}) {
    let inicio
    if (forma === 'avatar') {
        inicio = <ComponenteImagenAvatar foto={foto} />
    } else {
        inicio = (
            <span className={`fila-lista__imagen fila-lista__imagen--${forma}`}>
                {foto ? <img src={foto} alt="" /> : <ComponenteIconoSimbolo nombre={icono} />}
            </span>
        )
    }

    const contenido = (
        <>
            {inicio}
            <span className="fila-lista__textos">
                <span className="fila-lista__titulo">{titulo}</span>
                {secundario && <span className="fila-lista__secundario">{secundario}</span>}
            </span>
            {etiquetas.map((etiqueta, posicion) => (
                <span key={posicion} className="fila-lista__etiqueta">
                    {etiqueta}
                </span>
            ))}
            {alPulsar && (
                <>
                    <span className="fila-lista__ir">{textoAbre}</span>
                    <ComponenteIconoSimbolo nombre="siguiente" className="fila-lista__flecha" />
                </>
            )}
        </>
    )

    return (
        <li className={armarClases(['fila-lista', alPulsar && 'fila-lista--abre'])}>
            {alPulsar ? (
                <button type="button" className="fila-lista__principal" onClick={alPulsar}>
                    {contenido}
                </button>
            ) : (
                <div className="fila-lista__principal">{contenido}</div>
            )}
            {derecha}
            {opciones && opciones.length > 0 && <ComponenteMenuOpciones opciones={opciones} />}
        </li>
    )
}

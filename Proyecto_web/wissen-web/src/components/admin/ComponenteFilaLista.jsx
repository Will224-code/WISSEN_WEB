import ComponenteImagenAvatar from '../comunes/ComponenteImagenAvatar'
import ComponenteIconoSimbolo from '../comunes/ComponenteIconoSimbolo'
import ComponenteMenuOpciones from '../comunes/ComponenteMenuOpciones'
import '../../styles/componentes/admin/fila-lista.css'

// Fila de las listas del administrador (.arow del boceto). Se pone dentro de un <ul>.
// forma (la imagen del inicio): circulo (foto o ícono) | avatar (persona) | miniatura (imagen rectangular)
// alPulsar: la fila entera se pulsa (variante --abre) y al pasar el cursor muestra `textoAbre ›`
// etiquetas: nodos (por ejemplo <Etiqueta>) a la derecha del texto
// derecha: contenido extra al final (botones, «Protegido»…) · opciones: menú ⋮ [{ etiqueta, alPulsar, peligro, icono }]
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
        <li className={['fila-lista', alPulsar && 'fila-lista--abre'].filter(Boolean).join(' ')}>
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

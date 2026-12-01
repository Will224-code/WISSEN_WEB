import Avatar from '../Avatar'
import Icono from '../Icono'
import MenuOpciones from '../MenuOpciones'
import '../../styles/piezas/admin/fila-lista.css'

// Fila de las listas del panel de administrador.
// Inicio: usarAvatar (persona) · foto (imagen) · icono (si no hay foto)
// alPulsar: la fila entera se pulsa (variante «abre») · opciones: menú ⋮ al final
// etiquetas: [{ texto, tono }] con tono: azul | amarillo | menta | morado
export default function FilaLista({
  usarAvatar = false,
  foto,
  icono = 'tienda',
  titulo,
  secundario,
  etiquetas = [],
  opciones,
  alPulsar,
}) {
  const inicio = usarAvatar ? (
    <Avatar foto={foto} />
  ) : (
    <span className="fila-lista__imagen">
      {foto ? <img src={foto} alt="" /> : <Icono nombre={icono} />}
    </span>
  )

  const contenido = (
    <>
      {inicio}
      <span className="fila-lista__textos">
        <span className="fila-lista__titulo">{titulo}</span>
        {secundario && <span className="fila-lista__secundario">{secundario}</span>}
      </span>
      {etiquetas.map((etiqueta) => (
        <span key={etiqueta.texto} className={`fila-lista__etiqueta fila-lista__etiqueta--${etiqueta.tono ?? 'azul'}`}>
          {etiqueta.texto}
        </span>
      ))}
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
      {opciones && opciones.length > 0 && <MenuOpciones opciones={opciones} />}
    </li>
  )
}

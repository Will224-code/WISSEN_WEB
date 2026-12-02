import '../../styles/componentes/estructura/encabezado-seccion.css'

// Título con marcatextos amarillo (h2.t del boceto), texto de apoyo
// y una acción opcional a la derecha (por ejemplo un <Boton>).
export default function ComponenteEncabezadoSeccion({ titulo, apoyo, accion, className = '' }) {
    const clases = ['encabezado-seccion', className].filter(Boolean).join(' ')

    return (
        <header className={clases}>
            <div>
                <h2 className="encabezado-seccion__titulo">{titulo}</h2>
                {apoyo && <p className="encabezado-seccion__apoyo">{apoyo}</p>}
            </div>
            {accion && <div className="encabezado-seccion__accion">{accion}</div>}
        </header>
    )
}

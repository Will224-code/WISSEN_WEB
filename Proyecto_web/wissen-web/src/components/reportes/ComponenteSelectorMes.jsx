import { obtenerEtiquetaMes, obtenerUltimosMeses } from '../../lib/reportes/meses'
import { armarClases } from '../../lib/formato/clases'
import '../../styles/componentes/reportes/selector-mes.css'

// Lista para elegir el mes del reporte (los últimos meses, el actual primero). mes y alCambiar son 'AAAA-MM'.
export default function ComponenteSelectorMes({ mes, alCambiar, className = '' }) {
    return (
        <label className={armarClases(['selector-mes', className])}>
            Mes
            <select className="selector-mes__lista" value={mes} onChange={(evento) => alCambiar(evento.target.value)}>
                {obtenerUltimosMeses().map((opcion) => (
                    <option key={opcion} value={opcion}>
                        {obtenerEtiquetaMes(opcion)}
                    </option>
                ))}
            </select>
        </label>
    )
}

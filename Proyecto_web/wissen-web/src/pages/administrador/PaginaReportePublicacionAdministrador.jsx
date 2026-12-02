import { useNavigate, useParams } from 'react-router-dom'
import ComponenteBarraSuperior from '../../components/estructura/ComponenteBarraSuperior'
import ComponenteEstructuraPagina from '../../components/estructura/ComponenteEstructuraPagina'
import ComponenteSeccionReportePublicacion from '../../components/reportes/ComponenteSeccionReportePublicacion'

// /admin/reportes/:pid · administrador
export default function PaginaReportePublicacionAdministrador() {
    const navegar = useNavigate()
    const { pid } = useParams()

    const volver = () => navegar('/admin/reportes')

    return (
        <>
            <ComponenteBarraSuperior variante="administrador-detalle" alVolver={volver} />
            <ComponenteEstructuraPagina>
                <ComponenteSeccionReportePublicacion
                    idPublicacion={pid}
                    textoVolver="Volver a los reportes"
                    alVolver={volver}
                    pasosRuta={(nombre) => [{ etiqueta: 'Reportes', a: '/admin/reportes' }, { etiqueta: nombre }]}
                />
            </ComponenteEstructuraPagina>
        </>
    )
}

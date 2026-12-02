import { useNavigate, useParams } from 'react-router-dom'
import ComponenteBarraSuperior from '../../components/estructura/ComponenteBarraSuperior'
import ComponenteEstructuraPagina from '../../components/estructura/ComponenteEstructuraPagina'
import ComponenteSeccionReportePublicacion from '../../components/reportes/ComponenteSeccionReportePublicacion'
import { useNegocioAbierto } from '../../hooks/useNegocioAbierto'

// /mi-negocio/:id/reportes/:pid · vendedor con el negocio abierto
export default function PaginaReportePublicacionNegocio() {
    const navegar = useNavigate()
    const { pid } = useParams()
    const { id, negocio } = useNegocioAbierto()

    if (!negocio) return null

    const volver = () => navegar(`/mi-negocio/${id}/reportes?vista=publicaciones`)

    return (
        <>
            <ComponenteBarraSuperior variante="negocio" negocio={negocio} activa="reportes" />
            <ComponenteEstructuraPagina>
                <ComponenteSeccionReportePublicacion
                    idPublicacion={pid}
                    idNegocio={id}
                    textoVolver="Volver a mis publicaciones"
                    alVolver={volver}
                    pasosRuta={(nombre) => [
                        { etiqueta: 'Reportes', a: `/mi-negocio/${id}/reportes` },
                        { etiqueta: 'Por publicación', a: `/mi-negocio/${id}/reportes?vista=publicaciones` },
                        { etiqueta: nombre },
                    ]}
                />
            </ComponenteEstructuraPagina>
        </>
    )
}

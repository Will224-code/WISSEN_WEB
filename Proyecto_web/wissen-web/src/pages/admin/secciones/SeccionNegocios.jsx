import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Campo from '../../../components/Campo'
import EstadoVacio from '../../../components/EstadoVacio'
import FilaLista from '../../../components/admin/FilaLista'
import Sugerencia from '../../../components/admin/Sugerencia'
import VentanaBaja from '../../../components/admin/VentanaBaja'
import { darBajaNegocio, listarNegocios } from '../../../services/negocios'
import EstadoCarga from '../apoyo/EstadoCarga'
import { useCarga, useRetardo } from '../apoyo/useCarga'

// Sección «Negocios» · listarNegocios + darBajaNegocio
export default function SeccionNegocios({ alAvisar, alContar }) {
  const navegar = useNavigate()
  const [texto, setTexto] = useState('')
  const textoBuscado = useRetardo(texto)
  const [aEliminar, setAEliminar] = useState(null)

  const cargar = useCallback(() => listarNegocios({ texto: textoBuscado }), [textoBuscado])
  const { datos: negocios, error, cargando, recargar } = useCarga(cargar)

  // El contador de la pestaña solo cuenta la lista completa (sin búsqueda)
  useEffect(() => {
    if (negocios && !textoBuscado.trim()) alContar(negocios.length)
  }, [negocios, textoBuscado, alContar])

  function alTerminarBaja() {
    setAEliminar(null)
    alAvisar('AVI-02')
    recargar()
  }

  return (
    <>
      <Sugerencia mensaje="SUG-02" />
      <Campo
        className="panel-admin__buscador"
        aria-label="Buscar negocios por nombre"
        placeholder="Buscar negocio por nombre"
        value={texto}
        onChange={(e) => setTexto(e.target.value)}
      />

      <EstadoCarga cargando={cargando} error={error} alReintentar={recargar}>
        {negocios && negocios.length === 0 ? (
          <EstadoVacio mensaje={textoBuscado.trim() ? 'VAC-03' : 'VAC-12'} />
        ) : (
          <ul className="panel-admin__lista">
            {(negocios ?? []).map((negocio) => (
              <FilaLista
                key={negocio.id_negocio}
                icono="tienda"
                foto={negocio.foto_negocio}
                titulo={negocio.nombre}
                secundario={negocio.categoria?.nombre}
                alPulsar={() => navegar(`/admin/negocio/${negocio.id_negocio}`)}
                opciones={[{ etiqueta: 'Dar de baja', peligro: true, alPulsar: () => setAEliminar(negocio) }]}
              />
            ))}
          </ul>
        )}
      </EstadoCarga>

      {aEliminar && (
        <VentanaBaja
          titulo="¿Dar de baja este negocio?"
          texto={`Se borrará «${aEliminar.nombre}» con sus publicaciones. Esta acción no se puede deshacer.`}
          ejecutar={() => darBajaNegocio({ idNegocio: aEliminar.id_negocio })}
          alTerminar={alTerminarBaja}
          alCancelar={() => setAEliminar(null)}
        />
      )}
    </>
  )
}

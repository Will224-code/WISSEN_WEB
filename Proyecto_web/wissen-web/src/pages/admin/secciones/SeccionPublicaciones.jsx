import { useCallback, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Boton from '../../../components/Boton'
import Campo from '../../../components/Campo'
import EstadoVacio from '../../../components/EstadoVacio'
import FilaLista from '../../../components/admin/FilaLista'
import Sugerencia from '../../../components/admin/Sugerencia'
import VentanaBaja from '../../../components/admin/VentanaBaja'
import { darBajaPublicacion, listarPublicaciones } from '../../../services/publicaciones'
import EstadoCarga from '../apoyo/EstadoCarga'
import { useCarga, useRetardo } from '../apoyo/useCarga'

// Debe coincidir con las publicaciones que pide el servicio por página
const POR_PAGINA = 10

// Sección «Publicaciones» · listarPublicaciones + darBajaPublicacion
export default function SeccionPublicaciones({ alAvisar }) {
  const navegar = useNavigate()
  const [texto, setTexto] = useState('')
  const textoBuscado = useRetardo(texto)
  const [aEliminar, setAEliminar] = useState(null)

  // Página 1: se vuelve a pedir con cada búsqueda nueva o recarga
  const cargarPrimera = useCallback(
    () => listarPublicaciones({ texto: textoBuscado, pagina: 1 }),
    [textoBuscado],
  )
  const { datos: primera, error, cargando, recargar } = useCarga(cargarPrimera)

  // «Ver más»: páginas siguientes, ligadas a la primera con la que se pidieron.
  // Si la primera página cambia (otra búsqueda, recarga), lo acumulado se descarta solo.
  const [extra, setExtra] = useState({ base: null, lista: [], pagina: 1, hayMas: false })
  const [cargandoMas, setCargandoMas] = useState(false)
  const [errorMas, setErrorMas] = useState('')

  const extraVigente = primera !== null && extra.base === primera
  const publicaciones = primera ? [...primera, ...(extraVigente ? extra.lista : [])] : []
  const pagina = extraVigente ? extra.pagina : 1
  const hayMas = primera ? (extraVigente ? extra.hayMas : primera.length === POR_PAGINA) : false

  async function verMas() {
    setCargandoMas(true)
    setErrorMas('')
    const { datos, error: errorCarga } = await listarPublicaciones({ texto: textoBuscado, pagina: pagina + 1 })
    setCargandoMas(false)
    if (errorCarga) {
      setErrorMas(errorCarga)
      return
    }
    // Sin duplicados, por si algo cambió entre una página y otra
    const ids = new Set(publicaciones.map((p) => p.id_publicacion))
    setExtra({
      base: primera,
      lista: [...(extraVigente ? extra.lista : []), ...datos.filter((p) => !ids.has(p.id_publicacion))],
      pagina: pagina + 1,
      hayMas: datos.length === POR_PAGINA,
    })
  }

  function alTerminarBaja() {
    setAEliminar(null)
    alAvisar('AVI-02')
    recargar()
  }

  return (
    <>
      <Sugerencia mensaje="SUG-01" />
      <Campo
        className="panel-admin__buscador"
        aria-label="Buscar publicaciones por nombre"
        placeholder="Buscar publicación por nombre"
        value={texto}
        onChange={(e) => setTexto(e.target.value)}
      />

      <EstadoCarga cargando={cargando} error={error} alReintentar={recargar}>
        {publicaciones.length === 0 ? (
          <EstadoVacio mensaje={textoBuscado.trim() ? 'VAC-02' : 'VAC-11'} />
        ) : (
          <>
            <ul className="panel-admin__lista">
              {publicaciones.map((publicacion) => (
                <FilaLista
                  key={publicacion.id_publicacion}
                  icono="imagen"
                  foto={publicacion.imagen_publicacion?.[0]?.url_imagen}
                  titulo={publicacion.nombre}
                  secundario={publicacion.negocio?.nombre}
                  etiquetas={[{ texto: publicacion.tipo, tono: publicacion.tipo === 'Servicio' ? 'menta' : 'amarillo' }]}
                  alPulsar={() => navegar(`/admin/publicacion/${publicacion.id_publicacion}`)}
                  opciones={[{ etiqueta: 'Dar de baja', peligro: true, alPulsar: () => setAEliminar(publicacion) }]}
                />
              ))}
            </ul>
            {errorMas && <p role="alert">{errorMas}</p>}
            {hayMas && (
              <div className="panel-admin__mas">
                <Boton variante="contorno" onClick={verMas} disabled={cargandoMas}>
                  {cargandoMas ? 'Cargando…' : 'Ver más'}
                </Boton>
              </div>
            )}
          </>
        )}
      </EstadoCarga>

      {aEliminar && (
        <VentanaBaja
          titulo="¿Dar de baja esta publicación?"
          texto={`Se borrará «${aEliminar.nombre}» con sus imágenes y comentarios. Esta acción no se puede deshacer.`}
          ejecutar={() => darBajaPublicacion({ idPublicacion: aEliminar.id_publicacion })}
          alTerminar={alTerminarBaja}
          alCancelar={() => setAEliminar(null)}
        />
      )}
    </>
  )
}

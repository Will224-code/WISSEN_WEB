import { useEffect, useState } from 'react'
import Boton from '../../../components/Boton'
import FilaLista from '../../../components/admin/FilaLista'
import Sugerencia from '../../../components/admin/Sugerencia'
import VentanaBaja from '../../../components/admin/VentanaBaja'
import VentanaCampo from '../../../components/admin/VentanaCampo'
import { crearCategoria, eliminarCategoria, listarCategorias, modificarCategoria } from '../../../services/categorias'
import EstadoCarga from '../apoyo/EstadoCarga'
import { useCarga } from '../apoyo/useCarga'

// Sección «Categorías» · listar, crear, modificar y eliminar. «Otro» (es_especial) no tiene menú ⋮.
export default function SeccionCategorias({ alAvisar, alContar }) {
  const { datos: categorias, error, cargando, recargar } = useCarga(listarCategorias)
  // ventana: null | { tipo: 'agregar' } | { tipo: 'editar', categoria } | { tipo: 'eliminar', categoria }
  const [ventana, setVentana] = useState(null)

  useEffect(() => {
    if (categorias) alContar(categorias.length)
  }, [categorias, alContar])

  function cerrar() {
    setVentana(null)
  }

  // Si el servicio devuelve error se queda abierta (con la Alerta); si no, cierra, avisa y recarga
  async function guardar(servicio, codigoAviso) {
    const resultado = await servicio
    if (resultado.error) return resultado
    cerrar()
    alAvisar(codigoAviso)
    recargar()
    return resultado
  }

  return (
    <>
      <Sugerencia mensaje="SUG-04" />
      <div className="panel-admin__cabecera">
        <Boton variante="opciones" onClick={() => setVentana({ tipo: 'agregar' })}>
          Agregar categoría
        </Boton>
      </div>

      <EstadoCarga cargando={cargando} error={error} alReintentar={recargar}>
        <ul className="panel-admin__lista">
          {(categorias ?? []).map((categoria) => (
            <FilaLista
              key={categoria.id_categoria}
              icono="etiqueta"
              titulo={categoria.nombre}
              opciones={
                categoria.es_especial
                  ? undefined
                  : [
                      { etiqueta: 'Editar', alPulsar: () => setVentana({ tipo: 'editar', categoria }) },
                      { etiqueta: 'Eliminar', peligro: true, alPulsar: () => setVentana({ tipo: 'eliminar', categoria }) },
                    ]
              }
            />
          ))}
        </ul>
      </EstadoCarga>

      {ventana?.tipo === 'agregar' && (
        <VentanaCampo
          titulo="Agregar categoría"
          etiqueta="Nombre de la categoría"
          marcador="Por ejemplo: Postres"
          textoConfirmar="Agregar"
          alEnviar={(valor) => guardar(crearCategoria({ nombreCategoria: valor }), 'AVI-03')}
          alCancelar={cerrar}
        />
      )}

      {ventana?.tipo === 'editar' && (
        <VentanaCampo
          icono="lapiz"
          titulo="Editar categoría"
          etiqueta="Nombre de la categoría"
          valorInicial={ventana.categoria.nombre}
          alEnviar={(valor) =>
            guardar(
              modificarCategoria({ idCategoria: ventana.categoria.id_categoria, nombreCategoria: valor }),
              'AVI-04',
            )
          }
          alCancelar={cerrar}
        />
      )}

      {ventana?.tipo === 'eliminar' && (
        <VentanaBaja
          titulo="¿Eliminar esta categoría?"
          texto={`Se eliminará «${ventana.categoria.nombre}». Los negocios que la usan pasarán a «Otro».`}
          textoConfirmar="Eliminar"
          ejecutar={() => eliminarCategoria({ idCategoria: ventana.categoria.id_categoria })}
          alTerminar={() => {
            cerrar()
            alAvisar('AVI-02')
            recargar()
          }}
          alCancelar={cerrar}
        />
      )}
    </>
  )
}

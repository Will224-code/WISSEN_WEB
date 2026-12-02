import { useEffect, useState } from 'react'
import Boton from '../../../components/Boton'
import EncabezadoSeccion from '../../../components/estructura/EncabezadoSeccion'
import Icono from '../../../components/Icono'
import Tarjeta from '../../../components/Tarjeta'
import FilaLista from '../../../components/admin/FilaLista'
import Sugerencia from '../../../components/admin/Sugerencia'
import VentanaBaja from '../../../components/admin/VentanaBaja'
import VentanaCampo from '../../../components/admin/VentanaCampo'
import { useCarga } from '../../../lib/useCarga'
import { crearCategoria, eliminarCategoria, listarCategorias, modificarCategoria } from '../../../services/categorias'
import { listarNegocios } from '../../../services/negocios'
import EstadoCarga from '../apoyo/EstadoCarga'

// Categorías con cuántos negocios usan cada una (así lo muestra el boceto)
async function cargarCategorias() {
    const [categorias, negocios] = await Promise.all([listarCategorias(), listarNegocios()])
    if (categorias.error) return { datos: null, error: categorias.error }

    const conteo = {}
    for (const negocio of negocios.datos ?? []) {
        conteo[negocio.id_categoria] = (conteo[negocio.id_categoria] ?? 0) + 1
    }
    return { datos: { categorias: categorias.datos, conteo }, error: null }
}

// Pantalla 32 · sección «Categorías» · listar, crear, modificar y eliminar. «Otro» (es_especial) es la categoría base.
export default function SeccionCategorias({ alAvisar, alContar }) {
    const { datos, error, cargando, recargar } = useCarga(cargarCategorias)
    const categorias = datos?.categorias ?? []
    const conteo = datos?.conteo ?? {}
    // ventana: null | { tipo: 'agregar' } | { tipo: 'editar', categoria } | { tipo: 'eliminar', categoria }
    const [ventana, setVentana] = useState(null)

    useEffect(() => {
        if (datos) alContar(datos.categorias.length)
    }, [datos, alContar])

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
            <EncabezadoSeccion
                titulo="Categorías"
                apoyo={`Hay ${categorias.length} categorías disponibles para los negocios. Puedes agregar, editar o eliminar.`}
                accion={
                    <Boton variante="opciones" onClick={() => setVentana({ tipo: 'agregar' })}>
                        <Icono nombre="mas" /> Agregar categoría
                    </Boton>
                }
            />
            <Sugerencia mensaje="SUG-04" />

            <EstadoCarga cargando={cargando} error={error} alReintentar={recargar}>
                <Tarjeta className="panel-admin__tarjeta">
                    <ul className="panel-admin__lista">
                        {categorias.map((categoria) => {
                            const usan = conteo[categoria.id_categoria] ?? 0
                            return (
                                <FilaLista
                                    key={categoria.id_categoria}
                                    forma="circulo"
                                    icono="etiqueta"
                                    titulo={categoria.nombre}
                                    secundario={`${usan} ${usan === 1 ? 'negocio' : 'negocios'}`}
                                    derecha={
                                        categoria.es_especial ? (
                                            <span className="panel-admin__nota">
                                                <Icono nombre="candado" tamano="chico" /> Categoría base
                                            </span>
                                        ) : (
                                            <>
                                                <Boton variante="contorno" chico onClick={() => setVentana({ tipo: 'editar', categoria })}>
                                                    <Icono nombre="lapiz" /> Editar
                                                </Boton>
                                                <Boton
                                                    variante="contorno-peligro"
                                                    chico
                                                    onClick={() => setVentana({ tipo: 'eliminar', categoria })}
                                                >
                                                    <Icono nombre="basura" /> Eliminar
                                                </Boton>
                                            </>
                                        )
                                    }
                                />
                            )
                        })}
                    </ul>
                </Tarjeta>
            </EstadoCarga>

            {ventana?.tipo === 'agregar' && (
                <VentanaCampo
                    titulo="Agregar categoría"
                    texto="Aparecerá en la lista de categorías al crear o modificar un negocio."
                    etiqueta="Nombre de la categoría"
                    marcador="Ej. Mascotas"
                    textoConfirmar="Aceptar"
                    alEnviar={(valor) => guardar(crearCategoria({ nombreCategoria: valor }), 'AVI-03')}
                    alCancelar={cerrar}
                />
            )}

            {ventana?.tipo === 'editar' && (
                <VentanaCampo
                    titulo="Editar categoría"
                    texto="El nuevo nombre se aplicará también a los negocios que ya usan esta categoría."
                    etiqueta="Nombre de la categoría"
                    marcador="Ej. Mascotas"
                    valorInicial={ventana.categoria.nombre}
                    textoConfirmar="Guardar"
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
                    tipo="categoría"
                    nombre={ventana.categoria.nombre}
                    negociosAfectados={conteo[ventana.categoria.id_categoria] ?? 0}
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

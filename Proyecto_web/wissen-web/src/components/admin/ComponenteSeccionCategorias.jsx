import { useEffect, useState } from 'react'
import ComponenteBotonGeneral from '../formularios/ComponenteBotonGeneral'
import ComponenteEncabezadoSeccion from '../estructura/ComponenteEncabezadoSeccion'
import ComponenteIconoSimbolo from '../comunes/ComponenteIconoSimbolo'
import ComponenteTarjetaBase from '../comunes/ComponenteTarjetaBase'
import ComponenteFilaLista from './ComponenteFilaLista'
import ComponenteMensajeSugerencia from './ComponenteMensajeSugerencia'
import ComponenteVentanaBaja from './ComponenteVentanaBaja'
import ComponenteVentanaCampo from './ComponenteVentanaCampo'
import { useCarga } from '../../hooks/useCarga'
import {
    crearCategoria,
    eliminarCategoria,
    listarCategoriasConConteo,
    modificarCategoria,
} from '../../services/categorias'
import ComponenteZonaEstadoCarga from './ComponenteZonaEstadoCarga'

// Pantalla 32 · sección «Categorías» · listar, crear, modificar y eliminar. «Otro» (es_especial) es la categoría base.
export default function ComponenteSeccionCategorias({ alAvisar, alContar }) {
    const { datos, error, cargando, recargar } = useCarga(listarCategoriasConConteo)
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
            <ComponenteEncabezadoSeccion
                titulo="Categorías"
                apoyo={`Hay ${categorias.length} categorías disponibles para los negocios. Puedes agregar, editar o eliminar.`}
                accion={
                    <ComponenteBotonGeneral variante="opciones" onClick={() => setVentana({ tipo: 'agregar' })}>
                        <ComponenteIconoSimbolo nombre="mas" /> Agregar categoría
                    </ComponenteBotonGeneral>
                }
            />
            <ComponenteMensajeSugerencia mensaje="SUG-04" />

            <ComponenteZonaEstadoCarga cargando={cargando} error={error} alReintentar={recargar}>
                <ComponenteTarjetaBase className="panel-admin__tarjeta">
                    <ul className="panel-admin__lista">
                        {categorias.map((categoria) => {
                            const usan = conteo[categoria.id_categoria] ?? 0
                            return (
                                <ComponenteFilaLista
                                    key={categoria.id_categoria}
                                    forma="circulo"
                                    icono="etiqueta"
                                    titulo={categoria.nombre}
                                    secundario={`${usan} ${usan === 1 ? 'negocio' : 'negocios'}`}
                                    derecha={
                                        categoria.es_especial ? (
                                            <span className="panel-admin__nota">
                                                <ComponenteIconoSimbolo nombre="candado" tamano="chico" /> Categoría
                                                base
                                            </span>
                                        ) : (
                                            <>
                                                <ComponenteBotonGeneral
                                                    variante="contorno"
                                                    chico
                                                    onClick={() => setVentana({ tipo: 'editar', categoria })}
                                                >
                                                    <ComponenteIconoSimbolo nombre="lapiz" /> Editar
                                                </ComponenteBotonGeneral>
                                                <ComponenteBotonGeneral
                                                    variante="contorno-peligro"
                                                    chico
                                                    onClick={() => setVentana({ tipo: 'eliminar', categoria })}
                                                >
                                                    <ComponenteIconoSimbolo nombre="basura" /> Eliminar
                                                </ComponenteBotonGeneral>
                                            </>
                                        )
                                    }
                                />
                            )
                        })}
                    </ul>
                </ComponenteTarjetaBase>
            </ComponenteZonaEstadoCarga>

            {ventana?.tipo === 'agregar' && (
                <ComponenteVentanaCampo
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
                <ComponenteVentanaCampo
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
                <ComponenteVentanaBaja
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

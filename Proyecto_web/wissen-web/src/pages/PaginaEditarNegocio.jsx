import { useCallback, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import ComponenteMensajeAlerta from '../components/ComponenteMensajeAlerta'
import ComponenteBotonGeneral from '../components/ComponenteBotonGeneral'
import ComponenteBloqueRed from '../components/ComponenteBloqueRed'
import ComponenteCampoFormulario from '../components/ComponenteCampoFormulario'
import ComponenteIndicadorCargando from '../components/ComponenteIndicadorCargando'
import ComponenteImagenEditable from '../components/ComponenteImagenEditable'
import ComponenteTarjetaBase from '../components/ComponenteTarjetaBase'
import ComponenteBarraSuperior from '../components/estructura/ComponenteBarraSuperior'
import ComponenteEstructuraPagina from '../components/estructura/ComponenteEstructuraPagina'
import { useAuth } from '../context/useAuth'
import { obtenerMensaje } from '../lib/mensajes'
import { useCarga } from '../lib/useCarga'
import { useFoto } from '../lib/useFoto'
import { useNegocioAbierto } from '../lib/useNegocioAbierto'
import { listarCategorias } from '../services/categorias'
import { modificarNegocio, obtenerNegocio } from '../services/negocios'
import { useErroresFormulario } from '../lib/useErroresFormulario'
import '../styles/paginas/editar-negocio.css'

const REDES = [
    { red: 'facebook', nombre: 'Facebook' },
    { red: 'instagram', nombre: 'Instagram' },
    { red: 'twitter', nombre: 'Twitter' },
]

// Los enlaces que ya tiene cada red; si no tiene ninguno, queda un campo vacío para escribir
function enlacesIniciales(redesGuardadas = []) {
    const resultado = {}
    for (const { red } of REDES) {
        const enlaces = redesGuardadas.filter((redGuardada) => redGuardada.red?.toLowerCase() === red && redGuardada.enlace).map((redGuardada) => redGuardada.enlace)
        resultado[red] = enlaces.length > 0 ? enlaces : ['']
    }
    return resultado
}

// Formulario con los datos ya cargados (así el estado empieza con los valores del negocio)
function FormularioNegocio({ negocio, categorias }) {
    const navegar = useNavigate()
    const { abrirNegocio } = useAuth()
    const foto = useFoto(negocio.foto_negocio)
    const volver = `/mi-negocio/${negocio.id_negocio}/configuracion`

    const [nombre, setNombre] = useState(negocio.nombre ?? '')
    const [telefono, setTelefono] = useState(negocio.telefono ?? '')
    const [idCategoria, setIdCategoria] = useState(String(negocio.id_categoria ?? ''))
    const [descripcion, setDescripcion] = useState(negocio.descripcion ?? '')
    const [redes, setRedes] = useState(() => enlacesIniciales(negocio.red_social_negocio))
    const { mensajeError, marcarError, limpiarErrores, obtenerAriaInvalido } = useErroresFormulario()
    const [enviando, setEnviando] = useState(false)

    function elegirFoto(archivo) {
        marcarError(foto.elegir(archivo))
    }

    async function enviarFormulario(evento) {
        evento.preventDefault()
        limpiarErrores()

        if (!nombre.trim()) return marcarError(obtenerMensaje('FRM-01', { campo: 'Nombre del negocio' }), 'nombre')
        if (!telefono.trim()) return marcarError(obtenerMensaje('FRM-01', { campo: 'Teléfono' }), 'telefono')
        if (!idCategoria) return marcarError(obtenerMensaje('NEG-01'), 'categoria')

        setEnviando(true)
        // Primero la foto (si cambió); si falla, no se guarda nada
        const { url, error: errorFoto } = await foto.guardar('negocio')
        if (errorFoto) {
            setEnviando(false)
            return marcarError(errorFoto)
        }

        // Solo los enlaces escritos; cada uno es una fila de red social
        const redesSociales = REDES.flatMap(({ red }) =>
            redes[red].map((enlace) => enlace.trim()).filter(Boolean).map((enlace) => ({ red, enlace })),
        )

        const { datos, error: errorGuardar } = await modificarNegocio({
            idNegocio: negocio.id_negocio,
            nombreNegocio: nombre.trim(),
            telefonoNegocio: telefono.trim(),
            descripcionNegocio: descripcion.trim() || null,
            idCategoria: Number(idCategoria),
            fotoNegocio: url,
            redesSociales,
        })
        setEnviando(false)
        if (errorGuardar) return marcarError(errorGuardar)

        await foto.limpiarAnterior()
        // La barra del negocio usa el negocio abierto: se actualiza con los datos nuevos
        abrirNegocio(datos)
        navegar(volver)
    }

    const opciones = categorias.map((categoria) => ({ valor: String(categoria.id_categoria), etiqueta: categoria.nombre }))

    return (
        <ComponenteTarjetaBase como="form" className="editar-negocio" onSubmit={enviarFormulario} noValidate>
            <div className="editar-negocio__cabecera">
                <ComponenteImagenEditable
                    para="negocio"
                    foto={foto.mostrada}
                    alElegir={elegirFoto}
                    alQuitar={foto.quitar}
                    deshabilitado={enviando}
                />
                <h1 className="editar-negocio__titulo">Modificar información del negocio</h1>
            </div>

            <div className="rejilla-formulario">
                <div>
                    <ComponenteCampoFormulario
                        etiqueta="Nombre del negocio"
                        value={nombre}
                        onChange={(evento) => setNombre(evento.target.value)}
                        aria-invalid={obtenerAriaInvalido('nombre')}
                    />
                    <ComponenteCampoFormulario
                        etiqueta="Teléfono"
                        inputMode="tel"
                        autoComplete="tel"
                        value={telefono}
                        onChange={(evento) => setTelefono(evento.target.value)}
                        aria-invalid={obtenerAriaInvalido('telefono')}
                    />
                    <ComponenteCampoFormulario
                        etiqueta="Categoría"
                        tipo="lista"
                        opciones={opciones}
                        value={idCategoria}
                        onChange={(evento) => setIdCategoria(evento.target.value)}
                        aria-invalid={obtenerAriaInvalido('categoria')}
                    />
                    <ComponenteCampoFormulario
                        etiqueta="Descripción"
                        tipo="area"
                        value={descripcion}
                        onChange={(evento) => setDescripcion(evento.target.value)}
                    />
                </div>

                <div>
                    <p className="editar-negocio__etiqueta">
                        Redes sociales <span className="editar-negocio__apoyo">(hasta 3 enlaces por red)</span>
                    </p>
                    {REDES.map(({ red, nombre: nombreRed }) => (
                        <ComponenteBloqueRed
                            key={red}
                            nombre={nombreRed}
                            enlaces={redes[red]}
                            alCambiar={(enlaces) => setRedes((previo) => ({ ...previo, [red]: enlaces }))}
                            alLlegarAlMaximo={() => marcarError(obtenerMensaje('NEG-03'))}
                        />
                    ))}
                </div>
            </div>
            <ComponenteMensajeAlerta mensaje={mensajeError} />

            <div className="editar-negocio__acciones">
                <ComponenteBotonGeneral type="submit" variante="confirmar" disabled={enviando}>
                    {enviando ? 'Guardando…' : 'Aceptar'}
                </ComponenteBotonGeneral>
                <ComponenteBotonGeneral variante="contorno-peligro" onClick={() => navegar(volver)} disabled={enviando}>
                    Cancelar
                </ComponenteBotonGeneral>
            </div>
        </ComponenteTarjetaBase>
    )
}

// Pantalla 17 · /mi-negocio/:id/configuracion/editar · vendedor con el negocio abierto
export default function PaginaEditarNegocio() {
    const { id, negocio } = useNegocioAbierto()

    const pedirNegocio = useCallback(() => obtenerNegocio({ idNegocio: id }), [id])
    const datos = useCarga(pedirNegocio)
    const categorias = useCarga(listarCategorias)

    if (!negocio) return null

    const cargando = datos.cargando || categorias.cargando
    const error = datos.error || categorias.error

    return (
        <>
            <ComponenteBarraSuperior variante="negocio" negocio={negocio} activa="configuracion" />
            <ComponenteEstructuraPagina>
                <div className="editar-negocio__zona">
                    {cargando && <ComponenteIndicadorCargando />}
                    {!cargando && error && (
                        <>
                            <ComponenteMensajeAlerta mensaje={error} />
                            <ComponenteBotonGeneral
                                variante="contorno"
                                onClick={() => {
                                    datos.recargar()
                                    categorias.recargar()
                                }}
                            >
                                Reintentar
                            </ComponenteBotonGeneral>
                        </>
                    )}
                    {!cargando && !error && datos.datos && categorias.datos && (
                        <FormularioNegocio negocio={datos.datos} categorias={categorias.datos} />
                    )}
                </div>
            </ComponenteEstructuraPagina>
        </>
    )
}

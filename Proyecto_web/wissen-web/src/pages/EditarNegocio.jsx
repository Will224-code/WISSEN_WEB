import { useCallback, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Alerta from '../components/Alerta'
import Boton from '../components/Boton'
import BloqueRed from '../components/BloqueRed'
import Campo from '../components/Campo'
import Cargando from '../components/Cargando'
import FotoEditable from '../components/FotoEditable'
import Tarjeta from '../components/Tarjeta'
import BarraSuperior from '../components/estructura/BarraSuperior'
import Pagina from '../components/estructura/Pagina'
import { useAuth } from '../context/useAuth'
import { obtenerMensaje } from '../lib/mensajes'
import { useCarga } from '../lib/useCarga'
import { useFoto } from '../lib/useFoto'
import { useNegocioAbierto } from '../lib/useNegocioAbierto'
import { listarCategorias } from '../services/categorias'
import { modificarNegocio, obtenerNegocio } from '../services/negocios'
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
        const enlaces = redesGuardadas.filter((r) => r.red?.toLowerCase() === red && r.enlace).map((r) => r.enlace)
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
    const [error, setError] = useState('')
    const [campoConError, setCampoConError] = useState('')
    const [enviando, setEnviando] = useState(false)

    const marca = (campo) => (campoConError === campo ? 'true' : undefined)

    function fallar(texto, campo = '') {
        setError(texto)
        setCampoConError(campo)
    }

    function elegirFoto(archivo) {
        fallar(foto.elegir(archivo))
    }

    async function alEnviar(evento) {
        evento.preventDefault()
        fallar('')

        if (!nombre.trim()) return fallar(obtenerMensaje('FRM-01', { campo: 'Nombre del negocio' }), 'nombre')
        if (!telefono.trim()) return fallar(obtenerMensaje('FRM-01', { campo: 'Teléfono' }), 'telefono')
        if (!idCategoria) return fallar(obtenerMensaje('NEG-01'), 'categoria')

        setEnviando(true)
        // Primero la foto (si cambió); si falla, no se guarda nada
        const { url, error: errorFoto } = await foto.guardar('negocio')
        if (errorFoto) {
            setEnviando(false)
            return fallar(errorFoto)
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
        if (errorGuardar) return fallar(errorGuardar)

        await foto.limpiarAnterior()
        // La barra del negocio usa el negocio abierto: se actualiza con los datos nuevos
        abrirNegocio(datos)
        navegar(volver)
    }

    const opciones = categorias.map((c) => ({ valor: String(c.id_categoria), etiqueta: c.nombre }))

    return (
        <Tarjeta como="form" className="editar-negocio" onSubmit={alEnviar} noValidate>
            <div className="editar-negocio__cabecera">
                <FotoEditable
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
                    <Campo
                        etiqueta="Nombre del negocio"
                        value={nombre}
                        onChange={(e) => setNombre(e.target.value)}
                        aria-invalid={marca('nombre')}
                    />
                    <Campo
                        etiqueta="Teléfono"
                        inputMode="tel"
                        autoComplete="tel"
                        value={telefono}
                        onChange={(e) => setTelefono(e.target.value)}
                        aria-invalid={marca('telefono')}
                    />
                    <Campo
                        etiqueta="Categoría"
                        tipo="lista"
                        opciones={opciones}
                        value={idCategoria}
                        onChange={(e) => setIdCategoria(e.target.value)}
                        aria-invalid={marca('categoria')}
                    />
                    <Campo
                        etiqueta="Descripción"
                        tipo="area"
                        value={descripcion}
                        onChange={(e) => setDescripcion(e.target.value)}
                    />
                </div>

                <div>
                    <p className="editar-negocio__etiqueta">
                        Redes sociales <span className="editar-negocio__apoyo">(hasta 3 enlaces por red)</span>
                    </p>
                    {REDES.map(({ red, nombre: nombreRed }) => (
                        <BloqueRed
                            key={red}
                            nombre={nombreRed}
                            enlaces={redes[red]}
                            alCambiar={(enlaces) => setRedes((previo) => ({ ...previo, [red]: enlaces }))}
                            alLlegarAlMaximo={() => fallar(obtenerMensaje('NEG-03'))}
                        />
                    ))}
                </div>
            </div>
            <Alerta mensaje={error} />

            <div className="editar-negocio__acciones">
                <Boton type="submit" variante="confirmar" disabled={enviando}>
                    {enviando ? 'Guardando…' : 'Aceptar'}
                </Boton>
                <Boton variante="contorno-peligro" onClick={() => navegar(volver)} disabled={enviando}>
                    Cancelar
                </Boton>
            </div>
        </Tarjeta>
    )
}

// Pantalla 17 · /mi-negocio/:id/configuracion/editar · vendedor con el negocio abierto
export default function EditarNegocio() {
    const { id, negocio } = useNegocioAbierto()

    const pedirNegocio = useCallback(() => obtenerNegocio({ idNegocio: id }), [id])
    const datos = useCarga(pedirNegocio)
    const categorias = useCarga(listarCategorias)

    if (!negocio) return null

    const cargando = datos.cargando || categorias.cargando
    const error = datos.error || categorias.error

    return (
        <>
            <BarraSuperior variante="negocio" negocio={negocio} activa="configuracion" />
            <Pagina>
                <div className="editar-negocio__zona">
                    {cargando && <Cargando />}
                    {!cargando && error && (
                        <>
                            <Alerta mensaje={error} />
                            <Boton
                                variante="contorno"
                                onClick={() => {
                                    datos.recargar()
                                    categorias.recargar()
                                }}
                            >
                                Reintentar
                            </Boton>
                        </>
                    )}
                    {!cargando && !error && datos.datos && categorias.datos && (
                        <FormularioNegocio negocio={datos.datos} categorias={categorias.datos} />
                    )}
                </div>
            </Pagina>
        </>
    )
}

import { useCallback, useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import Alerta from '../components/Alerta'
import Boton from '../components/Boton'
import Campo from '../components/Campo'
import Cargando from '../components/Cargando'
import DatoContacto from '../components/DatoContacto'
import Opcion from '../components/Opcion'
import SelectorImagenes from '../components/SelectorImagenes'
import Tarjeta from '../components/Tarjeta'
import BarraSuperior from '../components/estructura/BarraSuperior'
import Pagina from '../components/estructura/Pagina'
import { obtenerMensaje } from '../lib/mensajes'
import { useNegocioAbierto } from '../lib/useNegocioAbierto'
import { subirImagen } from '../services/imagenes'
import { crearPublicacion, modificarPublicacion, obtenerPublicacion } from '../services/publicaciones'
import NoEncontrada from './NoEncontrada'
import '../styles/paginas/formulario-publicacion.css'

const TIPOS = ['Producto', 'Servicio']

// Pantallas 10 y 15 · crear (/mi-negocio/:id/publicar) y modificar (/mi-negocio/:id/publicacion/:pid/editar)
export default function FormularioPublicacion({ modo = 'crear' }) {
    const editando = modo === 'editar'
    const navegar = useNavigate()
    const { pid } = useParams()
    const { id, negocio } = useNegocioAbierto()

    const [nombre, setNombre] = useState('')
    const [tipo, setTipo] = useState('Producto')
    const [precio, setPrecio] = useState('')
    const [descripcion, setDescripcion] = useState('')
    const [imagenes, setImagenes] = useState([])
    const [error, setError] = useState('')
    const [campoConError, setCampoConError] = useState('')
    const [enviando, setEnviando] = useState(false)

    // Solo al modificar: leer la publicación y rellenar el formulario
    const [cargando, setCargando] = useState(editando)
    const [errorCarga, setErrorCarga] = useState('')
    const [ajena, setAjena] = useState(false)

    // Rellena el formulario con la publicación que se va a modificar
    const rellenar = useCallback(
        ({ datos, error: errorObtener }) => {
            setCargando(false)
            if (errorObtener) return setErrorCarga(errorObtener)
            if (String(datos.id_negocio) !== String(id)) return setAjena(true)
            setNombre(datos.nombre)
            setTipo(datos.tipo)
            setPrecio(String(datos.precio))
            setDescripcion(datos.descripcion)
            const guardadas = [...(datos.imagen_publicacion ?? [])].sort((a, b) => a.orden - b.orden)
            setImagenes(guardadas.map((i) => ({ clave: `g-${i.url_imagen}`, url: i.url_imagen })))
        },
        [id],
    )

    function reintentar() {
        setCargando(true)
        setErrorCarga('')
        obtenerPublicacion({ idPublicacion: pid }).then(rellenar)
    }

    useEffect(() => {
        if (!editando || !negocio) return undefined
        let activo = true
        obtenerPublicacion({ idPublicacion: pid }).then((resultado) => {
            if (activo) rellenar(resultado)
        })
        return () => {
            activo = false
        }
    }, [editando, negocio, pid, rellenar])

    if (!negocio) return null
    if (ajena) return <NoEncontrada codigo="SIS-04" />

    const volver = () => navegar(`/mi-negocio/${id}`)

    function fallar(texto, campo) {
        setError(texto)
        setCampoConError(campo)
    }

    async function alEnviar(evento) {
        evento.preventDefault()
        setError('')
        setCampoConError('')

        // PUB-02: algo vacío (se marca el primer campo que falta)
        const precioNumero = Number(precio)
        if (!nombre.trim()) return fallar(obtenerMensaje('PUB-02'), 'nombre')
        if (precio === '' || Number.isNaN(precioNumero) || precioNumero < 0) return fallar(obtenerMensaje('PUB-02'), 'precio')
        if (!descripcion.trim()) return fallar(obtenerMensaje('PUB-02'), 'descripcion')
        if (imagenes.length === 0) return fallar(obtenerMensaje('PUB-02'), 'imagenes')
        if (imagenes.length > 10) return fallar(obtenerMensaje('PUB-01'), 'imagenes')

        setEnviando(true)

        // Se suben solo las imágenes nuevas, en orden; si una falla se detiene todo
        const urls = []
        for (const imagen of imagenes) {
            if (!imagen.archivo) {
                urls.push(imagen.url)
                continue
            }
            const { datos: url, error: errorSubir } = await subirImagen({ archivo: imagen.archivo, destino: 'producto' })
            if (errorSubir) {
                setEnviando(false)
                return fallar(errorSubir, 'imagenes')
            }
            urls.push(url)
        }

        const campos = {
            nombrePublicacion: nombre.trim(),
            tipoPublicacion: tipo,
            descripcionPublicacion: descripcion.trim(),
            precioPublicacion: precioNumero,
            urlsImagenes: urls,
        }
        const { error: errorGuardar } = editando
            ? await modificarPublicacion({ idPublicacion: pid, ...campos })
            : await crearPublicacion({ idNegocio: id, ...campos })
        setEnviando(false)

        if (errorGuardar) return fallar(errorGuardar, '')
        navegar(`/mi-negocio/${id}`)
    }

    const marca = (campo) => (campoConError === campo ? 'true' : undefined)

    return (
        <>
            <BarraSuperior variante="negocio" negocio={negocio} />
            <Pagina>
                <Tarjeta como="form" className="formulario-publicacion" onSubmit={alEnviar} noValidate>
                    {cargando && <Cargando />}
                    <h1 className="formulario-publicacion__titulo">
                        {editando ? 'Modificar publicación' : 'Agregar publicación'}
                    </h1>

                    {errorCarga ? (
                        <div className="formulario-publicacion__error">
                            <Alerta mensaje={errorCarga} />
                            <Boton onClick={reintentar}>Reintentar</Boton>
                        </div>
                    ) : (
                        <div className="rejilla-formulario">
                            <SelectorImagenes
                                imagenes={imagenes}
                                alCambiar={setImagenes}
                                alError={(texto) => fallar(texto, texto ? 'imagenes' : '')}
                                invalido={campoConError === 'imagenes'}
                            />

                            <div>
                                <Campo
                                    etiqueta="Nombre"
                                    placeholder="Nombre del producto o servicio"
                                    value={nombre}
                                    onChange={(e) => setNombre(e.target.value)}
                                    aria-invalid={marca('nombre')}
                                />
                                <Campo
                                    etiqueta="Precio"
                                    tipo="numero"
                                    placeholder="0"
                                    min="0"
                                    step="0.01"
                                    inputMode="decimal"
                                    value={precio}
                                    onChange={(e) => setPrecio(e.target.value)}
                                    aria-invalid={marca('precio')}
                                />
                                <p className="formulario-publicacion__etiqueta" id="etiqueta-tipo">
                                    Tipo
                                </p>
                                <div className="formulario-publicacion__tipos" role="radiogroup" aria-labelledby="etiqueta-tipo">
                                    {TIPOS.map((t) => (
                                        <Opcion key={t} nombre="tipo-publicacion" valor={t} marcada={tipo === t} alCambiar={setTipo}>
                                            {t}
                                        </Opcion>
                                    ))}
                                </div>
                                <DatoContacto icono="telefono" nota="El contacto se toma del teléfono del negocio" valor={negocio.telefono} />
                                <Campo
                                    etiqueta="Descripción"
                                    tipo="area"
                                    placeholder="Describe tu producto o servicio"
                                    value={descripcion}
                                    onChange={(e) => setDescripcion(e.target.value)}
                                    aria-invalid={marca('descripcion')}
                                />
                                <Alerta mensaje={error} />
                                <div className="formulario-publicacion__acciones">
                                    <Boton type="submit" variante="confirmar" disabled={enviando || cargando}>
                                        {enviando ? 'Guardando…' : 'Aceptar'}
                                    </Boton>
                                    <Boton variante="contorno" onClick={volver} disabled={enviando}>
                                        Cancelar
                                    </Boton>
                                </div>
                            </div>
                        </div>
                    )}
                </Tarjeta>
            </Pagina>
        </>
    )
}

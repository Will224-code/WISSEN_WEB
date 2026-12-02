import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Alerta from '../Alerta'
import Boton from '../Boton'
import Campo from '../Campo'
import DatoContacto from '../DatoContacto'
import Opcion from '../Opcion'
import SelectorImagenes from '../SelectorImagenes'
import Tarjeta from '../Tarjeta'
import { obtenerMensaje } from '../../lib/mensajes'
import { useErroresFormulario } from '../../lib/useErroresFormulario'
import { subirImagenesNuevas } from '../../services/imagenes'
import {
    crearPublicacion,
    maximoImagenes,
    modificarPublicacion,
    tiposPublicacion,
} from '../../services/publicaciones'
import '../../styles/paginas/formulario-publicacion.css'

// Revisa los campos en el orden del formulario y devuelve el primero con problema
// ({ campo, codigoMensaje }), o null si todo esta bien (PUB-02: falta algo, PUB-01: demasiadas imagenes).
function buscarCampoInvalido({ nombre, precio, descripcion, imagenes }) {
    const precioNumero = Number(precio)
    if (!nombre.trim()) return { campo: 'nombre', codigoMensaje: 'PUB-02' }
    if (precio === '' || Number.isNaN(precioNumero) || precioNumero < 0) return { campo: 'precio', codigoMensaje: 'PUB-02' }
    if (!descripcion.trim()) return { campo: 'descripcion', codigoMensaje: 'PUB-02' }
    if (imagenes.length === 0) return { campo: 'imagenes', codigoMensaje: 'PUB-02' }
    if (imagenes.length > maximoImagenes) return { campo: 'imagenes', codigoMensaje: 'PUB-01' }
    return null
}

// Convierte las imagenes guardadas de una publicacion en la lista que usa el selector
function crearImagenesIniciales(publicacion) {
    const imagenesGuardadas = [...(publicacion?.imagen_publicacion ?? [])].sort((a, b) => a.orden - b.orden)
    return imagenesGuardadas.map((imagen) => ({ clave: `g-${imagen.url_imagen}`, url: imagen.url_imagen }))
}

// Formulario para crear o modificar una publicacion del negocio abierto.
// negocio: negocio abierto (de ahi sale el telefono de contacto)
// publicacionInicial: publicacion que se modifica, o null para crear una nueva
export default function FormularioPublicacionNegocio({ negocio, publicacionInicial = null }) {
    const editando = Boolean(publicacionInicial)
    const idNegocio = negocio.id_negocio
    const navegar = useNavigate()
    const { mensajeError, campoConError, marcarError, limpiarErrores, obtenerAriaInvalido } = useErroresFormulario()

    const [nombre, setNombre] = useState(publicacionInicial?.nombre ?? '')
    const [tipo, setTipo] = useState(publicacionInicial?.tipo ?? tiposPublicacion[0])
    const [precio, setPrecio] = useState(editando ? String(publicacionInicial.precio) : '')
    const [descripcion, setDescripcion] = useState(publicacionInicial?.descripcion ?? '')
    const [imagenes, setImagenes] = useState(() => crearImagenesIniciales(publicacionInicial))
    const [enviando, setEnviando] = useState(false)

    const volverAlPanel = () => navegar(`/mi-negocio/${idNegocio}`)

    async function enviarFormulario(evento) {
        evento.preventDefault()
        limpiarErrores()

        const campoInvalido = buscarCampoInvalido({ nombre, precio, descripcion, imagenes })
        if (campoInvalido) {
            marcarError(obtenerMensaje(campoInvalido.codigoMensaje), campoInvalido.campo)
            return
        }

        setEnviando(true)

        // Se suben solo las imagenes nuevas, en orden; si una falla se detiene todo
        const { datos: listaUrlsImagenes, error: errorSubirImagenes } = await subirImagenesNuevas({
            imagenes,
            destino: 'producto',
        })
        if (errorSubirImagenes) {
            setEnviando(false)
            marcarError(errorSubirImagenes, 'imagenes')
            return
        }

        const camposPublicacion = {
            nombrePublicacion: nombre.trim(),
            tipoPublicacion: tipo,
            descripcionPublicacion: descripcion.trim(),
            precioPublicacion: Number(precio),
            urlsImagenes: listaUrlsImagenes,
        }
        const { error: errorGuardarPublicacion } = editando
            ? await modificarPublicacion({ idPublicacion: publicacionInicial.id_publicacion, ...camposPublicacion })
            : await crearPublicacion({ idNegocio, ...camposPublicacion })
        setEnviando(false)

        if (errorGuardarPublicacion) {
            marcarError(errorGuardarPublicacion)
            return
        }
        volverAlPanel()
    }

    return (
        <Tarjeta como="form" className="formulario-publicacion" onSubmit={enviarFormulario} noValidate>
            <h1 className="formulario-publicacion__titulo">
                {editando ? 'Modificar publicación' : 'Agregar publicación'}
            </h1>

            <div className="rejilla-formulario">
                <SelectorImagenes
                    imagenes={imagenes}
                    alCambiar={setImagenes}
                    alError={(textoError) => marcarError(textoError, textoError ? 'imagenes' : '')}
                    invalido={campoConError === 'imagenes'}
                />

                <div>
                    <Campo
                        etiqueta="Nombre"
                        placeholder="Nombre del producto o servicio"
                        value={nombre}
                        onChange={(evento) => setNombre(evento.target.value)}
                        aria-invalid={obtenerAriaInvalido('nombre')}
                    />
                    <Campo
                        etiqueta="Precio"
                        tipo="numero"
                        placeholder="0"
                        min="0"
                        step="0.01"
                        inputMode="decimal"
                        value={precio}
                        onChange={(evento) => setPrecio(evento.target.value)}
                        aria-invalid={obtenerAriaInvalido('precio')}
                    />
                    <p className="formulario-publicacion__etiqueta" id="etiqueta-tipo">
                        Tipo
                    </p>
                    <div className="formulario-publicacion__tipos" role="radiogroup" aria-labelledby="etiqueta-tipo">
                        {tiposPublicacion.map((tipoPublicacion) => (
                            <Opcion
                                key={tipoPublicacion}
                                nombre="tipo-publicacion"
                                valor={tipoPublicacion}
                                marcada={tipo === tipoPublicacion}
                                alCambiar={setTipo}
                            >
                                {tipoPublicacion}
                            </Opcion>
                        ))}
                    </div>
                    <DatoContacto icono="telefono" nota="El contacto se toma del teléfono del negocio" valor={negocio.telefono} />
                    <Campo
                        etiqueta="Descripción"
                        tipo="area"
                        placeholder="Describe tu producto o servicio"
                        value={descripcion}
                        onChange={(evento) => setDescripcion(evento.target.value)}
                        aria-invalid={obtenerAriaInvalido('descripcion')}
                    />
                    <Alerta mensaje={mensajeError} />
                    <div className="formulario-publicacion__acciones">
                        <Boton type="submit" variante="confirmar" disabled={enviando}>
                            {enviando ? 'Guardando…' : 'Aceptar'}
                        </Boton>
                        <Boton variante="contorno" onClick={volverAlPanel} disabled={enviando}>
                            Cancelar
                        </Boton>
                    </div>
                </div>
            </div>
        </Tarjeta>
    )
}

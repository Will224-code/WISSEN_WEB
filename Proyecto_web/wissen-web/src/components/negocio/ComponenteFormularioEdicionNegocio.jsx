import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import ComponenteBotonGeneral from '../formularios/ComponenteBotonGeneral'
import ComponenteCampoFormulario from '../formularios/ComponenteCampoFormulario'
import ComponenteImagenEditable from '../formularios/ComponenteImagenEditable'
import ComponenteMensajeAlerta from '../comunes/ComponenteMensajeAlerta'
import ComponenteTarjetaBase from '../comunes/ComponenteTarjetaBase'
import { useAuth } from '../../context/useAuth'
import { obtenerMensaje } from '../../lib/mensajes'
import {
    armarRedesSociales,
    crearEnlacesIniciales,
    esEnlaceSeguro,
    redesDisponibles,
} from '../../lib/formularios/redes'
import { useErroresFormulario } from '../../hooks/useErroresFormulario'
import { useFoto } from '../../hooks/useFoto'
import { modificarNegocio } from '../../services/negocios'
import ComponenteIconoSimbolo from '../comunes/ComponenteIconoSimbolo'
import '../../styles/paginas/negocio/editar-negocio.css'
import '../../styles/componentes/negocio/redes.css'

// Grupo de hasta 3 enlaces de una red social. alLlegarAlMaximo avisa NEG-03 al querer agregar otro.
function ComponenteBloqueRed({ nombre, enlaces, alCambiar, alLlegarAlMaximo, maximo = 3 }) {
    function cambiarEnlace(posicion, valor) {
        alCambiar(enlaces.map((enlace, posicionEnlace) => (posicionEnlace === posicion ? valor : enlace)))
    }

    function agregar() {
        if (enlaces.length >= maximo) {
            alLlegarAlMaximo?.()
            return
        }
        alCambiar([...enlaces, ''])
    }

    return (
        <div className="bloque-red">
            <div className="bloque-red__cabecera">
                <b>{nombre}</b>
                <span className="bloque-red__cuenta">
                    {enlaces.length} / {maximo} enlaces
                </span>
            </div>
            <div className="bloque-red__enlaces">
                {enlaces.map((enlace, posicion) => (
                    <ComponenteCampoFormulario
                        key={posicion}
                        aria-label={`Enlace ${posicion + 1} de ${nombre}`}
                        placeholder={`https://enlace-de-${nombre.toLowerCase()}`}
                        value={enlace}
                        onChange={(evento) => cambiarEnlace(posicion, evento.target.value)}
                    />
                ))}
            </div>
            <ComponenteBotonGeneral variante="texto" onClick={agregar}>
                <ComponenteIconoSimbolo nombre="mas" tamano="chico" /> Agregar otro enlace
            </ComponenteBotonGeneral>
        </div>
    )
}

// Formulario para modificar el negocio abierto, recibe los datos ya cargados.
export default function ComponenteFormularioEdicionNegocio({ negocio, listaCategorias }) {
    const navegar = useNavigate()
    const { abrirNegocio } = useAuth()
    const foto = useFoto(negocio.foto_negocio)
    const rutaConfiguracion = `/mi-negocio/${negocio.id_negocio}/configuracion`

    const [nombre, setNombre] = useState(negocio.nombre ?? '')
    const [telefono, setTelefono] = useState(negocio.telefono ?? '')
    const [idCategoria, setIdCategoria] = useState(String(negocio.id_categoria ?? ''))
    const [descripcion, setDescripcion] = useState(negocio.descripcion ?? '')
    const [enlacesPorRed, setEnlacesPorRed] = useState(() => crearEnlacesIniciales(negocio.red_social_negocio))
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

        const redesSociales = armarRedesSociales(enlacesPorRed)
        if (redesSociales.some(({ enlace }) => !esEnlaceSeguro(enlace))) {
            return marcarError(obtenerMensaje('NEG-04'), 'redes')
        }

        setEnviando(true)
        // Primero la foto (si cambió), si falla no se guarda nada
        const { url: urlFoto, error: errorFoto } = await foto.guardar('negocio')
        if (errorFoto) {
            setEnviando(false)
            return marcarError(errorFoto)
        }

        const { datos: negocioModificado, error: errorModificarNegocio } = await modificarNegocio({
            idNegocio: negocio.id_negocio,
            nombreNegocio: nombre.trim(),
            telefonoNegocio: telefono.trim(),
            descripcionNegocio: descripcion.trim() || null,
            idCategoria: Number(idCategoria),
            fotoNegocio: urlFoto,
            redesSociales,
        })
        setEnviando(false)
        if (errorModificarNegocio) return marcarError(errorModificarNegocio)

        await foto.limpiarAnterior()
        // La barra usa el negocio abierto, se actualiza con los datos nuevos
        abrirNegocio(negocioModificado)
        navegar(rutaConfiguracion)
    }

    const opcionesCategorias = listaCategorias.map((categoria) => ({
        valor: String(categoria.id_categoria),
        etiqueta: categoria.nombre,
    }))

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
                        opciones={opcionesCategorias}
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
                    {redesDisponibles.map(({ red, nombre: nombreRed }) => (
                        <ComponenteBloqueRed
                            key={red}
                            nombre={nombreRed}
                            enlaces={enlacesPorRed[red]}
                            alCambiar={(enlaces) => setEnlacesPorRed((previo) => ({ ...previo, [red]: enlaces }))}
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
                <ComponenteBotonGeneral
                    variante="contorno-peligro"
                    onClick={() => navegar(rutaConfiguracion)}
                    disabled={enviando}
                >
                    Cancelar
                </ComponenteBotonGeneral>
            </div>
        </ComponenteTarjetaBase>
    )
}

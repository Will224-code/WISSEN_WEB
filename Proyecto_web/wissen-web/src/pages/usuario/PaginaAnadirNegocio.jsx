import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import ComponenteMensajeAlerta from '../../components/comunes/ComponenteMensajeAlerta'
import ComponenteBotonGeneral from '../../components/formularios/ComponenteBotonGeneral'
import ComponenteCampoFormulario from '../../components/formularios/ComponenteCampoFormulario'
import ComponenteIndicadorCargando from '../../components/comunes/ComponenteIndicadorCargando'
import ComponenteEstructuraPagina from '../../components/estructura/ComponenteEstructuraPagina'
import ComponenteTarjetaBase from '../../components/comunes/ComponenteTarjetaBase'
import { obtenerMensaje } from '../../lib/mensajes'
import { useCarga } from '../../hooks/useCarga'
import { listarCategorias } from '../../services/categorias'
import { crearNegocio } from '../../services/negocios'
import { useErroresFormulario } from '../../hooks/useErroresFormulario'
import '../../styles/paginas/usuario/anadir-negocio.css'

// Pantalla 6 · /negocio/nuevo · usuario con sesión
export default function PaginaAnadirNegocio() {
    const navegar = useNavigate()
    const { datos: categorias, error: errorCategorias, cargando } = useCarga(listarCategorias)

    const [nombre, setNombre] = useState('')
    const [telefono, setTelefono] = useState('')
    const [idCategoria, setIdCategoria] = useState('')
    const [contrasena, setContrasena] = useState('')
    const { mensajeError, marcarError, limpiarErrores, obtenerAriaInvalido } = useErroresFormulario()
    const [enviando, setEnviando] = useState(false)

    async function enviarFormulario(evento) {
        evento.preventDefault()
        limpiarErrores()

        // FRM-01: el primer campo obligatorio vacío, en el orden del formulario
        if (!nombre.trim()) return marcarError(obtenerMensaje('FRM-01', { campo: 'Nombre del negocio' }), 'nombre')
        if (!telefono.trim()) return marcarError(obtenerMensaje('FRM-01', { campo: 'Teléfono' }), 'telefono')
        if (!contrasena) return marcarError(obtenerMensaje('FRM-01', { campo: 'Contraseña' }), 'contrasena')
        if (!idCategoria) return marcarError(obtenerMensaje('NEG-01'), 'categoria')

        setEnviando(true)
        const { error: errorCrear } = await crearNegocio({
            nombreNegocio: nombre,
            telefonoNegocio: telefono,
            descripcionNegocio: null,
            idCategoria: Number(idCategoria),
            fotoNegocio: null,
            contrasenaNegocio: contrasena,
        })
        setEnviando(false)

        if (errorCrear) return marcarError(errorCrear, '')
        navegar('/perfil')
    }

    const opciones = (categorias ?? []).map((categoria) => ({
        valor: String(categoria.id_categoria),
        etiqueta: categoria.nombre,
    }))

    return (
        <>
            <ComponenteEstructuraPagina>
                <div className="anadir-negocio">
                    <ComponenteTarjetaBase
                        como="form"
                        className="anadir-negocio__tarjeta"
                        onSubmit={enviarFormulario}
                        noValidate
                    >
                        {cargando && <ComponenteIndicadorCargando />}
                        <h1 className="anadir-negocio__titulo">Añadir negocio</h1>
                        <ComponenteCampoFormulario
                            etiqueta="Nombre del negocio"
                            placeholder="Nombre de tu negocio"
                            value={nombre}
                            onChange={(evento) => setNombre(evento.target.value)}
                            aria-invalid={obtenerAriaInvalido('nombre')}
                        />
                        <ComponenteCampoFormulario
                            etiqueta="Teléfono"
                            placeholder="+52 000 000 0000"
                            inputMode="tel"
                            autoComplete="tel"
                            value={telefono}
                            onChange={(evento) => setTelefono(evento.target.value)}
                            aria-invalid={obtenerAriaInvalido('telefono')}
                        />
                        <ComponenteCampoFormulario
                            etiqueta="Contraseña"
                            tipo="contrasena"
                            placeholder="••••••••"
                            autoComplete="new-password"
                            value={contrasena}
                            onChange={(evento) => setContrasena(evento.target.value)}
                            aria-invalid={obtenerAriaInvalido('contrasena')}
                        />
                        <ComponenteCampoFormulario
                            etiqueta="Categoría"
                            tipo="lista"
                            marcador="Elige una categoría"
                            opciones={opciones}
                            value={idCategoria}
                            onChange={(evento) => setIdCategoria(evento.target.value)}
                            disabled={Boolean(errorCategorias)}
                            aria-invalid={obtenerAriaInvalido('categoria')}
                        />
                        <ComponenteMensajeAlerta mensaje={errorCategorias || mensajeError} />

                        <div className="anadir-negocio__acciones">
                            <ComponenteBotonGeneral
                                type="submit"
                                disabled={enviando || cargando || Boolean(errorCategorias)}
                            >
                                {enviando ? 'Guardando…' : 'Añadir negocio'}
                            </ComponenteBotonGeneral>
                            <ComponenteBotonGeneral variante="contorno-peligro" onClick={() => navegar('/perfil')}>
                                Cancelar
                            </ComponenteBotonGeneral>
                        </div>
                    </ComponenteTarjetaBase>
                </div>
            </ComponenteEstructuraPagina>
        </>
    )
}

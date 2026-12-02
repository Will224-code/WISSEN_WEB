import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Alerta from '../components/Alerta'
import Boton from '../components/Boton'
import Campo from '../components/Campo'
import Cargando from '../components/Cargando'
import Pagina from '../components/estructura/Pagina'
import Tarjeta from '../components/Tarjeta'
import { obtenerMensaje } from '../lib/mensajes'
import { useCarga } from '../lib/useCarga'
import { listarCategorias } from '../services/categorias'
import { crearNegocio } from '../services/negocios'
import { useErroresFormulario } from '../lib/useErroresFormulario'
import '../styles/paginas/anadir-negocio.css'

// Pantalla 6 · /negocio/nuevo · usuario con sesión
export default function AnadirNegocio() {
    const navegar = useNavigate()
    const { datos: categorias, error: errorCategorias, cargando } = useCarga(listarCategorias)

    const [nombre, setNombre] = useState('')
    const [telefono, setTelefono] = useState('')
    const [idCategoria, setIdCategoria] = useState('')
    const [contrasena, setContrasena] = useState('')
    const { mensajeError, marcarError, limpiarErrores, obtenerAriaInvalido } = useErroresFormulario()
    const [enviando, setEnviando] = useState(false)

    async function alEnviar(evento) {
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

    const opciones = (categorias ?? []).map((c) => ({ valor: String(c.id_categoria), etiqueta: c.nombre }))

    return (
        <>
            <Pagina>
                <div className="anadir-negocio">
                    <Tarjeta como="form" className="anadir-negocio__tarjeta" onSubmit={alEnviar} noValidate>
                        {cargando && <Cargando />}
                        <h1 className="anadir-negocio__titulo">Añadir negocio</h1>
                        <Campo
                            etiqueta="Nombre del negocio"
                            placeholder="Nombre de tu negocio"
                            value={nombre}
                            onChange={(e) => setNombre(e.target.value)}
                            aria-invalid={obtenerAriaInvalido('nombre')}
                        />
                        <Campo
                            etiqueta="Teléfono"
                            placeholder="+52 000 000 0000"
                            inputMode="tel"
                            autoComplete="tel"
                            value={telefono}
                            onChange={(e) => setTelefono(e.target.value)}
                            aria-invalid={obtenerAriaInvalido('telefono')}
                        />
                        <Campo
                            etiqueta="Contraseña"
                            tipo="contrasena"
                            placeholder="••••••••"
                            autoComplete="new-password"
                            value={contrasena}
                            onChange={(e) => setContrasena(e.target.value)}
                            aria-invalid={obtenerAriaInvalido('contrasena')}
                        />
                        <Campo
                            etiqueta="Categoría"
                            tipo="lista"
                            marcador="Elige una categoría"
                            opciones={opciones}
                            value={idCategoria}
                            onChange={(e) => setIdCategoria(e.target.value)}
                            disabled={Boolean(errorCategorias)}
                            aria-invalid={obtenerAriaInvalido('categoria')}
                        />
                        <Alerta mensaje={errorCategorias || mensajeError} />

                        <div className="anadir-negocio__acciones">
                            <Boton type="submit" disabled={enviando || cargando || Boolean(errorCategorias)}>
                                {enviando ? 'Guardando…' : 'Añadir negocio'}
                            </Boton>
                            <Boton variante="contorno-peligro" onClick={() => navegar('/perfil')}>
                                Cancelar
                            </Boton>
                        </div>
                    </Tarjeta>
                </div>
            </Pagina>
        </>
    )
}

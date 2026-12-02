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
import '../styles/paginas/anadir-negocio.css'

// Pantalla 6 · /negocio/nuevo · usuario con sesión
export default function AnadirNegocio() {
    const navegar = useNavigate()
    const { datos: categorias, error: errorCategorias, cargando } = useCarga(listarCategorias)

    const [nombre, setNombre] = useState('')
    const [telefono, setTelefono] = useState('')
    const [idCategoria, setIdCategoria] = useState('')
    const [contrasena, setContrasena] = useState('')
    const [error, setError] = useState('')
    const [campoConError, setCampoConError] = useState('')
    const [enviando, setEnviando] = useState(false)

    function fallar(texto, campo) {
        setError(texto)
        setCampoConError(campo)
    }

    async function alEnviar(evento) {
        evento.preventDefault()
        setError('')
        setCampoConError('')

        // FRM-01: el primer campo obligatorio vacío, en el orden del formulario
        if (!nombre.trim()) return fallar(obtenerMensaje('FRM-01', { campo: 'Nombre del negocio' }), 'nombre')
        if (!telefono.trim()) return fallar(obtenerMensaje('FRM-01', { campo: 'Teléfono' }), 'telefono')
        if (!contrasena) return fallar(obtenerMensaje('FRM-01', { campo: 'Contraseña' }), 'contrasena')
        if (!idCategoria) return fallar(obtenerMensaje('NEG-01'), 'categoria')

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

        if (errorCrear) return fallar(errorCrear, '')
        navegar('/perfil')
    }

    const opciones = (categorias ?? []).map((c) => ({ valor: String(c.id_categoria), etiqueta: c.nombre }))
    const marca = (campo) => (campoConError === campo ? 'true' : undefined)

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
                            aria-invalid={marca('nombre')}
                        />
                        <Campo
                            etiqueta="Teléfono"
                            placeholder="+52 000 000 0000"
                            inputMode="tel"
                            autoComplete="tel"
                            value={telefono}
                            onChange={(e) => setTelefono(e.target.value)}
                            aria-invalid={marca('telefono')}
                        />
                        <Campo
                            etiqueta="Contraseña"
                            tipo="contrasena"
                            placeholder="••••••••"
                            autoComplete="new-password"
                            value={contrasena}
                            onChange={(e) => setContrasena(e.target.value)}
                            aria-invalid={marca('contrasena')}
                        />
                        <Campo
                            etiqueta="Categoría"
                            tipo="lista"
                            marcador="Elige una categoría"
                            opciones={opciones}
                            value={idCategoria}
                            onChange={(e) => setIdCategoria(e.target.value)}
                            disabled={Boolean(errorCategorias)}
                            aria-invalid={marca('categoria')}
                        />
                        <Alerta mensaje={errorCategorias || error} />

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

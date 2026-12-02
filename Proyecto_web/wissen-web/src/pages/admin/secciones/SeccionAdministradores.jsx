import { useEffect, useState } from 'react'
import Boton from '../../../components/Boton'
import EncabezadoSeccion from '../../../components/estructura/EncabezadoSeccion'
import Etiqueta from '../../../components/Etiqueta'
import Icono from '../../../components/Icono'
import Tarjeta from '../../../components/Tarjeta'
import FilaLista from '../../../components/admin/FilaLista'
import Sugerencia from '../../../components/admin/Sugerencia'
import VentanaBaja from '../../../components/admin/VentanaBaja'
import VentanaCampo from '../../../components/admin/VentanaCampo'
import { matriculaAdministradorMaestro } from '../../../lib/constantes'
import { obtenerNombreCompleto } from '../../../lib/nombres'
import { useCarga } from '../../../lib/useCarga'
import { agregarAdministrador, darBajaAdministrador, listarAdministradores } from '../../../services/administracion'
import EstadoCarga from '../apoyo/EstadoCarga'

// Pantalla 33 · sección «Administradores» · listar, agregar por matrícula y dar de baja.
// El maestro no se puede dar de baja («Protegido»); los demás son «Hijo».
export default function SeccionAdministradores({ alAvisar, alContar }) {
    const { datos: administradores, error, cargando, recargar } = useCarga(listarAdministradores)
    // ventana: null | { tipo: 'agregar' } | { tipo: 'baja', administrador }
    const [ventana, setVentana] = useState(null)

    useEffect(() => {
        if (administradores) alContar(administradores.length)
    }, [administradores, alContar])

    async function agregar(matricula) {
        const { datos, error: errorAgregar } = await agregarAdministrador({ matricula })
        if (errorAgregar) return { error: errorAgregar }
        setVentana(null)
        // Si no se pudo leer el nombre, el aviso usa la matrícula
        alAvisar('AVI-05', { nombre: datos?.nombre ?? matricula.trim() })
        recargar()
        return { error: null }
    }

    return (
        <>
            <EncabezadoSeccion
                titulo="Administradores"
                apoyo="Cuentas con acceso a este panel."
                accion={
                    <Boton variante="opciones" onClick={() => setVentana({ tipo: 'agregar' })}>
                        <Icono nombre="mas" /> Agregar administrador
                    </Boton>
                }
            />
            <Sugerencia mensaje="SUG-05" />

            <EstadoCarga cargando={cargando} error={error} alReintentar={recargar}>
                <Tarjeta className="panel-admin__tarjeta">
                    <ul className="panel-admin__lista">
                        {(administradores ?? []).map((admin) => {
                            const esMaestro = admin.matricula === matriculaAdministradorMaestro
                            return (
                                <FilaLista
                                    key={admin.id_usuario}
                                    forma="avatar"
                                    foto={admin.foto_perfil}
                                    titulo={
                                        <>
                                            {obtenerNombreCompleto(admin)}{' '}
                                            <Etiqueta variante="rol" morado={!esMaestro}>
                                                {esMaestro ? 'Maestro' : 'Hijo'}
                                            </Etiqueta>
                                        </>
                                    }
                                    secundario={`Matrícula ${admin.matricula}`}
                                    derecha={
                                        esMaestro ? (
                                            <span className="panel-admin__nota">
                                                <Icono nombre="candado" tamano="chico" /> Protegido
                                            </span>
                                        ) : undefined
                                    }
                                    opciones={
                                        esMaestro
                                            ? undefined
                                            : [
                                                    {
                                                        etiqueta: 'Eliminar administrador',
                                                        icono: 'basura',
                                                        peligro: true,
                                                        alPulsar: () => setVentana({ tipo: 'baja', administrador: admin }),
                                                    },
                                                ]
                                    }
                                />
                            )
                        })}
                    </ul>
                </Tarjeta>
            </EstadoCarga>

            {ventana?.tipo === 'agregar' && (
                <VentanaCampo
                    titulo="Agregar administrador"
                    texto="Escribe la matrícula de un usuario ya registrado. Recibirá el rol de administrador hijo."
                    etiqueta="Matrícula del usuario"
                    marcador="00000000"
                    textoConfirmar="Aceptar"
                    alEnviar={agregar}
                    alCancelar={() => setVentana(null)}
                />
            )}

            {ventana?.tipo === 'baja' && (
                <VentanaBaja
                    tipo="administrador"
                    nombre={obtenerNombreCompleto(ventana.administrador)}
                    ejecutar={() => darBajaAdministrador({ idUsuario: ventana.administrador.id_usuario })}
                    alTerminar={() => {
                        setVentana(null)
                        alAvisar('AVI-02')
                        recargar()
                    }}
                    alCancelar={() => setVentana(null)}
                />
            )}
        </>
    )
}

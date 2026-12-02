import { useEffect, useState } from 'react'
import ComponenteBotonGeneral from '../formularios/ComponenteBotonGeneral'
import ComponenteEncabezadoSeccion from '../estructura/ComponenteEncabezadoSeccion'
import ComponenteEtiquetaTexto from '../comunes/ComponenteEtiquetaTexto'
import ComponenteIconoSimbolo from '../comunes/ComponenteIconoSimbolo'
import ComponenteTarjetaBase from '../comunes/ComponenteTarjetaBase'
import ComponenteFilaLista from './ComponenteFilaLista'
import ComponenteMensajeSugerencia from './ComponenteMensajeSugerencia'
import ComponenteVentanaBaja from './ComponenteVentanaBaja'
import ComponenteVentanaCampo from './ComponenteVentanaCampo'
import { matriculaAdministradorMaestro } from '../../lib/constantes'
import { obtenerNombreCompleto } from '../../lib/nombres'
import { useCarga } from '../../hooks/useCarga'
import { agregarAdministrador, darBajaAdministrador, listarAdministradores } from '../../services/administracion'
import ComponenteZonaEstadoCarga from './ComponenteZonaEstadoCarga'

// Pantalla 33 · sección «Administradores» · listar, agregar por matrícula y dar de baja.
// El maestro no se puede dar de baja («Protegido»); los demás son «Hijo».
export default function ComponenteSeccionAdministradores({ alAvisar, alContar }) {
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
            <ComponenteEncabezadoSeccion
                titulo="Administradores"
                apoyo="Cuentas con acceso a este panel."
                accion={
                    <ComponenteBotonGeneral variante="opciones" onClick={() => setVentana({ tipo: 'agregar' })}>
                        <ComponenteIconoSimbolo nombre="mas" /> Agregar administrador
                    </ComponenteBotonGeneral>
                }
            />
            <ComponenteMensajeSugerencia mensaje="SUG-05" />

            <ComponenteZonaEstadoCarga cargando={cargando} error={error} alReintentar={recargar}>
                <ComponenteTarjetaBase className="panel-admin__tarjeta">
                    <ul className="panel-admin__lista">
                        {(administradores ?? []).map((admin) => {
                            const esMaestro = admin.matricula === matriculaAdministradorMaestro
                            return (
                                <ComponenteFilaLista
                                    key={admin.id_usuario}
                                    forma="avatar"
                                    foto={admin.foto_perfil}
                                    titulo={
                                        <>
                                            {obtenerNombreCompleto(admin)}{' '}
                                            <ComponenteEtiquetaTexto variante="rol" morado={!esMaestro}>
                                                {esMaestro ? 'Maestro' : 'Hijo'}
                                            </ComponenteEtiquetaTexto>
                                        </>
                                    }
                                    secundario={`Matrícula ${admin.matricula}`}
                                    derecha={
                                        esMaestro ? (
                                            <span className="panel-admin__nota">
                                                <ComponenteIconoSimbolo nombre="candado" tamano="chico" /> Protegido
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
                                                      alPulsar: () =>
                                                          setVentana({ tipo: 'baja', administrador: admin }),
                                                  },
                                              ]
                                    }
                                />
                            )
                        })}
                    </ul>
                </ComponenteTarjetaBase>
            </ComponenteZonaEstadoCarga>

            {ventana?.tipo === 'agregar' && (
                <ComponenteVentanaCampo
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
                <ComponenteVentanaBaja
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

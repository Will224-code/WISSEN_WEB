import { useRef, useState } from 'react'
import Avatar from './Avatar'
import Boton from './Boton'
import FotoNegocio from './FotoNegocio'
import Icono from './Icono'
import MenuOpciones from './MenuOpciones'
import Ventana from './Ventana'
import VentanaCamara from './VentanaCamara'
import '../styles/piezas/foto-editable.css'

const TIPOS_ACEPTADOS = 'image/jpeg,image/png,image/webp'

// Foto con insignia de cámara que abre el menú de foto (pantallas 17 y 24):
// Ver foto (ventana 25) · Tomar foto (ventana 26) · Subir foto · Quitar foto.
// foto: URL actual (o vista previa) · para: 'usuario' | 'negocio' (cambia el dibujo y el título)
// alElegir(archivo): se elige o se toma una foto nueva · alQuitar(): se quita la foto
// Esta pieza no sube nada: quien la usa decide cuándo guardar.
export default function FotoEditable({ foto, para = 'usuario', alElegir, alQuitar, deshabilitado = false }) {
    const entrada = useRef(null)
    const [ventana, setVentana] = useState(null) // null | 'ver' | 'camara'

    const imagen =
        para === 'negocio' ? (
            <FotoNegocio foto={foto || undefined} tamano="normal" />
        ) : (
            <Avatar foto={foto || undefined} tamano="grande" />
        )

    const opciones = [
        { etiqueta: 'Ver foto', icono: 'ver', alPulsar: () => setVentana('ver') },
        { etiqueta: 'Tomar foto', icono: 'camara', alPulsar: () => setVentana('camara') },
        { etiqueta: 'Subir foto', icono: 'subir', alPulsar: () => entrada.current?.click() },
        { etiqueta: 'Quitar foto', icono: 'basura', peligro: true, alPulsar: () => alQuitar?.() },
    ]

    function alElegirArchivo(evento) {
        const archivo = evento.target.files?.[0]
        // Se limpia para poder elegir otra vez el mismo archivo
        evento.target.value = ''
        if (archivo) alElegir?.(archivo)
    }

    const tituloVer = para === 'negocio' ? 'Foto de perfil del negocio' : 'Foto de perfil'

    return (
        <div className="foto-editable">
            {deshabilitado ? (
                imagen
            ) : (
                <MenuOpciones
                    etiqueta="Cambiar foto"
                    opciones={opciones}
                    disparador={
                        <span className="foto-editable__disparador">
                            {imagen}
                            <span className="foto-editable__insignia">
                                <Icono nombre="camara" tamano="chico" />
                            </span>
                        </span>
                    }
                />
            )}
            <input
                ref={entrada}
                type="file"
                accept={TIPOS_ACEPTADOS}
                hidden
                onChange={alElegirArchivo}
            />

            {ventana === 'ver' && (
                <Ventana
                    titulo={tituloVer}
                    alCerrar={() => setVentana(null)}
                    contenido={
                        <div className="ventana__foto">
                            {foto ? <img src={foto} alt="" /> : <Icono nombre={para === 'negocio' ? 'tienda' : 'usuario'} tamano="grande" />}
                        </div>
                    }
                >
                    <Boton variante="contorno" ancho onClick={() => setVentana(null)}>
                        Cerrar
                    </Boton>
                </Ventana>
            )}

            {ventana === 'camara' && (
                <VentanaCamara
                    alUsar={(archivo) => {
                        setVentana(null)
                        alElegir?.(archivo)
                    }}
                    alCancelar={() => setVentana(null)}
                />
            )}
        </div>
    )
}

import { useRef, useState } from 'react'
import ComponenteImagenAvatar from '../comunes/ComponenteImagenAvatar'
import ComponenteBotonGeneral from './ComponenteBotonGeneral'
import ComponenteImagenNegocio from '../negocio/ComponenteImagenNegocio'
import ComponenteIconoSimbolo from '../comunes/ComponenteIconoSimbolo'
import ComponenteMenuOpciones from '../comunes/ComponenteMenuOpciones'
import ComponenteVentanaBase from '../ventanas/ComponenteVentanaBase'
import ComponenteVentanaCamara from '../ventanas/ComponenteVentanaCamara'
import '../../styles/componentes/formularios/selector-imagenes.css'

const TIPOS_ACEPTADOS = 'image/jpeg,image/png,image/webp'

// Foto con insignia de cámara que abre el menú de foto (pantallas 17 y 24):
// Ver foto (ventana 25) · Tomar foto (ventana 26) · Subir foto · Quitar foto.
// foto: URL actual (o vista previa) · para: 'usuario' | 'negocio' (cambia el dibujo y el título)
// alElegir(archivo): se elige o se toma una foto nueva · alQuitar(): se quita la foto
// Esta pieza no sube nada: quien la usa decide cuándo guardar.
export default function ComponenteImagenEditable({
    foto,
    para = 'usuario',
    alElegir,
    alQuitar,
    deshabilitado = false,
}) {
    const entrada = useRef(null)
    const [ventana, setVentana] = useState(null) // null | 'ver' | 'camara'

    const imagen =
        para === 'negocio' ? (
            <ComponenteImagenNegocio foto={foto || undefined} tamano="normal" />
        ) : (
            <ComponenteImagenAvatar foto={foto || undefined} tamano="grande" />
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
                <ComponenteMenuOpciones
                    etiqueta="Cambiar foto"
                    opciones={opciones}
                    disparador={
                        <span className="foto-editable__disparador">
                            {imagen}
                            <span className="foto-editable__insignia">
                                <ComponenteIconoSimbolo nombre="camara" tamano="chico" />
                            </span>
                        </span>
                    }
                />
            )}
            <input ref={entrada} type="file" accept={TIPOS_ACEPTADOS} hidden onChange={alElegirArchivo} />

            {ventana === 'ver' && (
                <ComponenteVentanaBase
                    titulo={tituloVer}
                    alCerrar={() => setVentana(null)}
                    contenido={
                        <div className="ventana__foto">
                            {foto ? (
                                <img src={foto} alt="" />
                            ) : (
                                <ComponenteIconoSimbolo
                                    nombre={para === 'negocio' ? 'tienda' : 'usuario'}
                                    tamano="grande"
                                />
                            )}
                        </div>
                    }
                >
                    <ComponenteBotonGeneral variante="contorno" ancho onClick={() => setVentana(null)}>
                        Cerrar
                    </ComponenteBotonGeneral>
                </ComponenteVentanaBase>
            )}

            {ventana === 'camara' && (
                <ComponenteVentanaCamara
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

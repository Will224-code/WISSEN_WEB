import { useEffect, useRef, useState } from 'react'
import { obtenerMensaje } from '../../lib/mensajes'
import ComponenteMensajeAlerta from '../comunes/ComponenteMensajeAlerta'
import ComponenteBotonGeneral from '../formularios/ComponenteBotonGeneral'
import ComponenteIconoSimbolo from '../comunes/ComponenteIconoSimbolo'
import ComponenteVentanaBase from './ComponenteVentanaBase'
import '../../styles/componentes/ventanas/ventana-camara.css'

// Ventana 26 «Tomar foto»: muestra la cámara, toma una foto cuadrada y la entrega como archivo.
// alUsar(archivo): se llama con la foto elegida · alCancelar: cierra la ventana
// Si no se puede usar la cámara (permiso negado o sin cámara) muestra FOT-01.
export default function ComponenteVentanaCamara({ alUsar, alCancelar }) {
    const video = useRef(null)
    const flujo = useRef(null)
    const [errorCamara, setError] = useState('')
    // Sin soporte de cámara en el navegador: se avisa desde el primer dibujo
    const sinCamara = !navigator.mediaDevices?.getUserMedia
    const error = errorCamara || (sinCamara ? obtenerMensaje('FOT-01') : '')
    const [foto, setFoto] = useState(null) // { archivo, vista }

    // Abre la cámara al entrar y la apaga al salir
    useEffect(() => {
        let activo = true
        if (sinCamara) return undefined
        navigator.mediaDevices
            .getUserMedia({ video: true })
            .then((camara) => {
                if (!activo) {
                    camara.getTracks().forEach((pista) => pista.stop())
                    return
                }
                flujo.current = camara
                if (video.current) video.current.srcObject = camara
            })
            .catch(() => {
                if (activo) setError(obtenerMensaje('FOT-01'))
            })

        return () => {
            activo = false
            flujo.current?.getTracks().forEach((pista) => pista.stop())
            flujo.current = null
        }
    }, [sinCamara])

    // Si el video se vuelve a mostrar (al repetir), se le vuelve a conectar la cámara
    useEffect(() => {
        if (!foto && video.current && flujo.current) video.current.srcObject = flujo.current
    }, [foto])

    // Fotografía cuadrada: se recorta el centro del video
    function tomar() {
        const elemento = video.current
        if (!elemento || !elemento.videoWidth) {
            setError(obtenerMensaje('FOT-01'))
            return
        }
        const lado = Math.min(elemento.videoWidth, elemento.videoHeight)
        const lienzo = document.createElement('canvas')
        lienzo.width = lienzo.height = lado
        lienzo
            .getContext('2d')
            .drawImage(
                elemento,
                (elemento.videoWidth - lado) / 2,
                (elemento.videoHeight - lado) / 2,
                lado,
                lado,
                0,
                0,
                lado,
                lado,
            )
        lienzo.toBlob(
            (blob) => {
                if (!blob) {
                    setError(obtenerMensaje('FOT-01'))
                    return
                }
                setFoto({
                    archivo: new File([blob], 'foto.jpg', { type: 'image/jpeg' }),
                    vista: URL.createObjectURL(blob),
                })
            },
            'image/jpeg',
            0.9,
        )
    }

    function repetir() {
        if (foto) URL.revokeObjectURL(foto.vista)
        setFoto(null)
    }

    const zona = (
        <div className="ventana-camara__zona">
            <div className="ventana-camara__marco">
                {foto ? (
                    <img className="ventana-camara__foto" src={foto.vista} alt="Foto tomada" />
                ) : (
                    <>
                        <video ref={video} className="ventana-camara__video" autoPlay playsInline muted />
                        <span className="ventana-camara__guia" aria-hidden="true" />
                    </>
                )}
            </div>
            <ComponenteMensajeAlerta mensaje={error} />
        </div>
    )

    return (
        <ComponenteVentanaBase variante="camara" titulo="Tomar foto" contenido={zona} alCerrar={alCancelar}>
            {foto ? (
                <>
                    <ComponenteBotonGeneral onClick={() => alUsar(foto.archivo)}>Usar foto</ComponenteBotonGeneral>
                    <ComponenteBotonGeneral variante="contorno" onClick={repetir}>
                        Repetir
                    </ComponenteBotonGeneral>
                </>
            ) : (
                <>
                    <ComponenteBotonGeneral onClick={tomar} disabled={Boolean(error)}>
                        <ComponenteIconoSimbolo nombre="camara" /> Tomar foto
                    </ComponenteBotonGeneral>
                    <ComponenteBotonGeneral variante="contorno-peligro" onClick={alCancelar}>
                        Cancelar
                    </ComponenteBotonGeneral>
                </>
            )}
        </ComponenteVentanaBase>
    )
}

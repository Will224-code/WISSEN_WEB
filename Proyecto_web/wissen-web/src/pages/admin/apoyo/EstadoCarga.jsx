import Alerta from '../../../components/Alerta'
import Boton from '../../../components/Boton'
import Cargando from '../../../components/Cargando'

// Zona de una lista del panel: muestra «Cargando», el error con «Reintentar» o el contenido.
export default function EstadoCarga({ cargando, error, alReintentar, children }) {
    return (
        <div className="panel-admin__zona">
            {cargando && <Cargando />}
            {!cargando && error && (
                <>
                    <Alerta mensaje={error} />
                    <div className="panel-admin__mas">
                        <Boton variante="contorno" onClick={alReintentar}>
                            Reintentar
                        </Boton>
                    </div>
                </>
            )}
            {!cargando && !error && children}
        </div>
    )
}

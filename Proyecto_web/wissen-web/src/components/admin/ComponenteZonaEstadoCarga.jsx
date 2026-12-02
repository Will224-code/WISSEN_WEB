import ComponenteMensajeAlerta from '../comunes/ComponenteMensajeAlerta'
import ComponenteBotonGeneral from '../formularios/ComponenteBotonGeneral'
import ComponenteIndicadorCargando from '../comunes/ComponenteIndicadorCargando'

// Zona de una lista del panel: muestra «Cargando», el error con «Reintentar» o el contenido.
export default function ComponenteZonaEstadoCarga({ cargando, error, alReintentar, children }) {
    return (
        <div className="panel-admin__zona">
            {cargando && <ComponenteIndicadorCargando />}
            {!cargando && error && (
                <>
                    <ComponenteMensajeAlerta mensaje={error} />
                    <div className="panel-admin__mas">
                        <ComponenteBotonGeneral variante="contorno" onClick={alReintentar}>
                            Reintentar
                        </ComponenteBotonGeneral>
                    </div>
                </>
            )}
            {!cargando && !error && children}
        </div>
    )
}

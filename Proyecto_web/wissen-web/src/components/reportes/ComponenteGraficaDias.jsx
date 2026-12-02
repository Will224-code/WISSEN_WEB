import '../../styles/componentes/reportes/grafica-dias.css'

// Barras por día del mes: azul las vistas y verde los clics.
// dias = [{ dia, vistas, clics }] (ver completarDiasDelMes).
export default function ComponenteGraficaDias({ dias = [] }) {
    const maximo = Math.max(1, ...dias.map((dia) => Math.max(dia.vistas, dia.clics)))
    const altura = (valor) => `${Math.round((valor / maximo) * 100)}%`

    return (
        <div className="grafica-dias">
            <div className="grafica-dias__barras">
                {dias.map((dia) => (
                    <div
                        key={dia.dia}
                        className="grafica-dias__dia"
                        title={`Día ${dia.dia}: ${dia.vistas} vistas, ${dia.clics} clics`}
                    >
                        <i
                            className="grafica-dias__barra grafica-dias__barra--vistas"
                            style={{ height: altura(dia.vistas) }}
                        />
                        <i
                            className="grafica-dias__barra grafica-dias__barra--clics"
                            style={{ height: altura(dia.clics) }}
                        />
                    </div>
                ))}
            </div>

            <div className="grafica-dias__extremos">
                <span>Día 1</span>
                <span>Día {dias.length}</span>
            </div>

            <div className="grafica-dias__leyenda">
                <span>
                    <b className="grafica-dias__color grafica-dias__color--vistas" />
                    Vistas
                </span>
                <span>
                    <b className="grafica-dias__color grafica-dias__color--clics" />
                    Clics en WhatsApp
                </span>
            </div>
        </div>
    )
}

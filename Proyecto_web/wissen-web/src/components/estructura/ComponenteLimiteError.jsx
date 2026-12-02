import { Component } from 'react'
import ComponenteBotonGeneral from '../formularios/ComponenteBotonGeneral'
import ComponenteMensajeAlerta from '../comunes/ComponenteMensajeAlerta'
import ComponenteEstructuraPagina from './ComponenteEstructuraPagina'
import { obtenerMensaje } from '../../lib/mensajes'

// Atrapa los errores al dibujar cualquier pantalla y muestra un aviso en lugar de dejar la página en blanco.
// React solo permite hacerlo con una clase.
// children: la aplicación completa
export default class ComponenteLimiteError extends Component {
    state = { huboError: false }

    static getDerivedStateFromError() {
        return { huboError: true }
    }

    recargarPagina = () => {
        window.location.reload()
    }

    render() {
        if (!this.state.huboError) return this.props.children

        return (
            <ComponenteEstructuraPagina>
                <ComponenteMensajeAlerta mensaje={obtenerMensaje('SIS-06')} />
                <ComponenteBotonGeneral onClick={this.recargarPagina}>Recargar la página</ComponenteBotonGeneral>
            </ComponenteEstructuraPagina>
        )
    }
}

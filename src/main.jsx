import { createRoot } from 'react-dom/client'
import '@fontsource/mukta-vaani/latin-400.css'
import '@fontsource/mukta-vaani/latin-600.css'
import '@fontsource-variable/bitcount-prop-single'
import './styles.css'
import App from './App.jsx'
import { Provider } from './state.jsx'

createRoot(document.getElementById('root')).render(
  <Provider>
    <App />
  </Provider>,
)

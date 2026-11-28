import { createRoot } from 'react-dom/client';
import './index.css'
import '@awesome.me/webawesome/dist/styles/webawesome.css';
import '@awesome.me/webawesome/dist/components/button/button.js';
import '@awesome.me/webawesome/dist/styles/themes/awesome.css';
import '@awesome.me/webawesome/dist/styles/color/palettes/default.css';
import '@awesome.me/webawesome/dist/components/avatar/avatar.js';
import WaButton from '@awesome.me/webawesome/dist/react/button/index.js';
import '@awesome.me/webawesome/dist/components/divider/divider.js';
import '../node_modules/allo-font/allo-friendly.css'

import { BrowserRouter } from 'react-router-dom'

import App from './App'
import {AuthProvider} from './components/AuthContext'

import { init } from '@plausible-analytics/tracker'

init({
  domain: 'fishlist.fenna.net',
  autoCapturePageviews: true,
  captureOnLocalhost: true,
  endpoint: 'https://plausible.fenna.net/api/event'
});



createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <AuthProvider>
       <App />
    </AuthProvider>
  </BrowserRouter>
);
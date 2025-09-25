// Arquivo: src/main.jsx (VERSÃO ATUALIZADA)
import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App.jsx'
import './styles/global.css'
import './styles/animations.css'
// Initialize test data in development mode
import './utils/testDataInit.js'

ReactDOM.createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <App />
  </BrowserRouter>,
)
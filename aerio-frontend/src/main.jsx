import React from 'react'
import ReactDOM from 'react-dom/client'
import { Provider } from 'react-redux'
import { store } from './store/store'
import { AuthProvider } from "react-oauth2-code-pkce"
import { authConfig } from "./authConfig.js"

import './index.css'
import './App.css'

import App from './App'
import { ToastProvider } from './context/ToastContext'

const root = ReactDOM.createRoot(document.getElementById('root'))
root.render(
    <React.StrictMode>
        <AuthProvider authConfig={authConfig}>
            <Provider store={store}>
                <ToastProvider>
                    <App />
                </ToastProvider>
            </Provider>
        </AuthProvider>
    </React.StrictMode>
)

import React from 'react'
import { createRoot } from 'react-dom/client'
import './style.css'

function App() {
  return (
    <iframe
      src={`${import.meta.env.BASE_URL}gus-app.html`}
      title="GUS ESPORTS"
      style={{
        width: '100%',
        height: '100vh',
        border: 'none',
        display: 'block'
      }}
    />
  )
}

createRoot(document.getElementById('root')).render(<App />)

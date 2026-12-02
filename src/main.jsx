import React from 'react'
import { createRoot } from 'react-dom/client'
import './style.css'

function App() {
  return (
    <div className="app">
      <h1>GUS ESPORTS</h1>
      <p>Welcome to the official tournament platform</p>
      <h2>Upcoming Tournaments</h2>
      <p> tournaments will appear here.</p>
    </div>
  )
}

createRoot(document.getElementById('root')).render(<App />)

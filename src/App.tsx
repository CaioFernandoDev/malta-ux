import { useState } from 'react'

export default function App() {
  const [pos, setPos] = useState({ top: 50, left: 50 })

  const flee = () => {
    setPos({
      top: 10 + Math.random() * 80,
      left: 10 + Math.random() * 80,
    })
  }

  return (
    <main>
      <h1>Malta UX</h1>
      <p>Bem-vindo ao pior site do concurso. Clique no botão para continuar.</p>
      <button
        style={{ top: `${pos.top}%`, left: `${pos.left}%` }}
        onMouseEnter={flee}
        onClick={() => alert('Como você conseguiu?')}
      >
        Continuar
      </button>
    </main>
  )
}

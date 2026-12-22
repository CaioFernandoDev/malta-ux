import { useState } from 'react'

const CORES = ['#ffd84a', '#ff2e88', '#35f2c8', '#fff', '#ff7a1a']

export default function Confete() {
  const [pedacos] = useState(() =>
    Array.from({ length: 60 }, (_, i) => ({
      left: `${Math.random() * 100}%`,
      background: CORES[i % CORES.length],
      animationDelay: `${Math.random() * 0.8}s`,
      animationDuration: `${2 + Math.random() * 2}s`,
    })),
  )
  return (
    <div className="confete" aria-hidden="true">
      {pedacos.map((estilo, i) => (
        <i key={i} style={estilo} />
      ))}
    </div>
  )
}

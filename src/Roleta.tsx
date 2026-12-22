import { CASAS } from './game.ts'

const GRAUS = 360 / CASAS.length
const LAMPADAS = 24

/** Pontos do cubic-bezier do giro. O som usa os mesmos para os tiques baterem com as casas. */
export const CURVA = [0.12, 0.7, 0.1, 1] as const

const ponto = (raio: number, graus: number) => {
  const radianos = ((graus - 90) * Math.PI) / 180
  return [raio * Math.cos(radianos), raio * Math.sin(radianos)] as const
}

const fatia = (() => {
  const [x1, y1] = ponto(88, -GRAUS / 2)
  const [x2, y2] = ponto(88, GRAUS / 2)
  return `M0 0L${x1} ${y1}A88 88 0 0 1 ${x2} ${y2}Z`
})()

/** Próxima rotação que deixa a casa sob o ponteiro, sempre girando para a frente. */
export function rotacaoPara(casa: string, atual: number, voltas: number) {
  const destino = (360 - CASAS.indexOf(casa) * GRAUS) % 360
  const falta = (((destino - atual) % 360) + 360) % 360
  return atual + voltas * 360 + falta
}

interface Props {
  rotacao: number
  duracao: number
  /** Casa sob o ponteiro, destacada quando a roda está parada. */
  destaque: { casa: string; acertou: boolean } | null
  /** Formulário enviado ao clicar no miolo. */
  formulario: string
  travada: boolean
}

export default function Roleta({ rotacao, duracao, destaque, formulario, travada }: Props) {
  return (
    <div id="roleta" className="roleta">
      <svg viewBox="-104 -112 208 220" role="img" aria-label="Roleta com 26 letras e 10 números">
        <circle r="100" className="roleta-aro" />
        {Array.from({ length: LAMPADAS }, (_, i) => {
          const [x, y] = ponto(94, (i * 360) / LAMPADAS)
          return <circle key={i} cx={x} cy={y} r="2.6" className="lampada" />
        })}
        <g
          className="roleta-roda"
          style={{
            transform: `rotate(${rotacao}deg)`,
            transition: `transform ${duracao}ms cubic-bezier(${CURVA})`,
          }}
        >
          {CASAS.map((casa, i) => {
            const marcada = destaque?.casa === casa
            const resultado = marcada ? (destaque.acertou ? 'acertou' : 'errou') : ''
            return (
              <g key={casa} transform={`rotate(${i * GRAUS})`} className={`casa ${resultado}`}>
                <path d={fatia} />
                <text y="-74">{casa}</text>
              </g>
            )
          })}
        </g>
        <path d="M-8 -110L8 -110L0 -84Z" className="ponteiro" />
      </svg>
      <button className="miolo" form={formulario} disabled={travada} aria-label="Girar a roleta">
        M$
      </button>
    </div>
  )
}

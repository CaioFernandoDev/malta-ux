import { useEffect, useState } from 'react'
import { calcularImposto, formatarDinheiro, type Bem } from './game.ts'
import Janela from './Janela.tsx'

const OFERTA_INICIAL = 0.2
const DURACAO_AVALIACAO = 10_000
const INTERVALO = 100

interface Props {
  bem: Bem
  aoAssinar: (bruto: number) => void
  aoFechar: () => void
}

export default function Banco({ bem, aoAssinar, aoFechar }: Props) {
  const [fracao, setFracao] = useState(OFERTA_INICIAL)
  const [assinado, setAssinado] = useState<number | null>(null)

  useEffect(() => {
    if (assinado !== null) return
    const passo = ((1 - OFERTA_INICIAL) * INTERVALO) / DURACAO_AVALIACAO
    const relogio = setInterval(() => setFracao((atual) => Math.min(1, atual + passo)), INTERVALO)
    return () => clearInterval(relogio)
  }, [assinado])

  const oferta = Math.round(bem.valor * fracao)

  if (assinado !== null) {
    const imposto = calcularImposto(assinado)
    return (
      <Janela classe="banco-janela" titulo="Empréstimo aprovado!" aoFechar={aoFechar}>
        <p className="bem levado">{bem.emoji}</p>
        <dl className="contrato">
          <dt>Penhora: {bem.nome}</dt>
          <dd>{formatarDinheiro(assinado)}</dd>
          <dt>Imposto (27%)</dt>
          <dd className="perda">− {formatarDinheiro(imposto)}</dd>
          <dt>Cai na sua conta</dt>
          <dd>
            <strong>{formatarDinheiro(assinado - imposto)}</strong>
          </dd>
        </dl>
        <p className="carimbo">Imposto do governo</p>
        <button className="ouro" onClick={aoFechar}>
          Mas ninguém me avisou
        </button>
      </Janela>
    )
  }

  return (
    <Janela classe="banco-janela" titulo="Banco Amigo do Peito" aoFechar={aoFechar}>
      <p>
        Que pena ver você assim. A gente empresta! Só precisamos d{bem.posse}{' '}
        <strong>{bem.nome}</strong>.
      </p>
      <p className="bem">{bem.emoji}</p>
      <p className="avaliacao">
        {fracao < 1 ? `${bem.avaliacao}, a oferta pode melhorar...` : 'Oferta final. Não insista.'}
      </p>
      <p className="oferta">{formatarDinheiro(oferta)}*</p>
      <div className="botoes">
        <button
          className="ouro"
          onClick={() => {
            setAssinado(oferta)
            aoAssinar(oferta)
          }}
        >
          Entregar {bem.nome}
        </button>
        <button className="discreto" onClick={aoFechar}>
          Tenho dignidade
        </button>
      </div>
      <p className="miuda">*Valor bruto.</p>
    </Janela>
  )
}

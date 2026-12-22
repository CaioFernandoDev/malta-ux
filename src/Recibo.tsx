import {
  chanceTotal,
  formatarChance,
  formatarDinheiro,
  formatarNumero,
  TAMANHO,
  type Emprestimo,
  type Rodada,
} from './game.ts'
import Janela from './Janela.tsx'

const COMBINACOES_MEGA_SENA = 50_063_860

interface Props {
  placa: string
  rodadas: Rodada[]
  emprestimos: Emprestimo[]
  aoRecomecar: () => void
}

export default function Recibo({ placa, rodadas, emprestimos, aoRecomecar }: Props) {
  const venceu = placa.length === TAMANHO
  const perdido = rodadas.reduce((soma, r) => soma + (r.venceu ? 0 : r.aposta), 0)
  const turbo = rodadas.reduce((soma, r) => soma + r.turbo, 0)
  const imposto = emprestimos.reduce((soma, e) => soma + e.imposto, 0)
  const vezesMegaSena = 1 / chanceTotal(TAMANHO, 0) / COMBINACOES_MEGA_SENA

  return (
    <Janela
      classe="recibo"
      titulo={venceu ? 'Placa cadastrada!' : 'Você faliu!'}
      aoFechar={aoRecomecar}
    >
      <p>
        {venceu
          ? `Parabéns, você digitou ${placa}. Num campo de texto normal, levaria 3 segundos.`
          : placa
            ? `Você conseguiu digitar "${placa}". Faltou pouco. Faltou dinheiro também.`
            : 'Você não conseguiu digitar nenhuma letra. Nem uma.'}
      </p>
      <dl className="contrato">
        <dt>Giros</dt>
        <dd>{rodadas.length}</dd>
        <dt>Dinheiro perdido</dt>
        <dd className="perda">{formatarDinheiro(perdido)}</dd>
        {turbo > 0 && (
          <>
            <dt>Turbo (não mudou nada)</dt>
            <dd className="perda">{formatarDinheiro(turbo)}</dd>
          </>
        )}
        <dt>Bens entregues</dt>
        <dd>{emprestimos.map((e) => e.bem.emoji).join(' ') || 'nenhum'}</dd>
        <dt>Imposto pago</dt>
        <dd className="perda">{formatarDinheiro(imposto)}</dd>
      </dl>
      <div className="extrato" tabIndex={0} role="region" aria-label="Extrato dos giros">
        <table>
          <thead>
            <tr>
              <th>Tentou</th>
              <th>Aposta</th>
              <th>Chance real</th>
              <th>Deu</th>
            </tr>
          </thead>
          <tbody>
            {rodadas.map((rodada, i) => (
              <tr key={i}>
                <td>{rodada.caracteres}</td>
                <td>{formatarDinheiro(rodada.aposta)}</td>
                <td>{formatarChance(rodada.chance)}</td>
                <td>{rodada.venceu ? '✅' : '❌'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p>
        Digitar a placa inteira de uma vez tem chance de {formatarChance(chanceTotal(TAMANHO, 0))}. É{' '}
        {formatarNumero(vezesMegaSena)} vezes mais difícil que ganhar na Mega-Sena com um jogo
        simples.
      </p>
      {venceu && <p className="renavam">Agora vamos pro RENAVAM?</p>}
      <button className="ouro" onClick={aoRecomecar}>
        {venceu ? 'Cadastrar outro veículo' : 'Recomeçar do zero'}
      </button>
    </Janela>
  )
}

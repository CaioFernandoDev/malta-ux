import {
  APOSTA_MAX,
  APOSTA_MIN,
  CASAS,
  chanceTotal,
  formatarChance,
  formatarDinheiro,
  PRECO_TURBO,
  TAMANHO,
} from './game.ts'
import Janela from './Janela.tsx'

const APOSTAS = [APOSTA_MIN, 100, 250, APOSTA_MAX]
const QUANTIDADES = [1, 2, 3, 4, 5, 6, TAMANHO]

export default function Termos({ aoFechar }: { aoFechar: () => void }) {
  return (
    <Janela classe="termos" titulo="Termos que você já aceitou" aoFechar={aoFechar}>
      <h3>1. Da sorte</h3>
      <table>
        <thead>
          <tr>
            <th>Aposta em 1 caractere</th>
            <th>Chance real</th>
          </tr>
        </thead>
        <tbody>
          {APOSTAS.map((aposta) => (
            <tr key={aposta}>
              <td>{formatarDinheiro(aposta)}</td>
              <td>{formatarChance(chanceTotal(1, aposta))}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p>
        Sim, a aposta máxima é um cara ou coroa. E a mínima é pior que uma roleta honesta, que daria{' '}
        {formatarChance(1 / CASAS.length)}.
      </p>
      <h3>2. Da pressa</h3>
      <p>A aposta é dividida entre os caracteres, e todos precisam sair.</p>
      <table>
        <thead>
          <tr>
            <th>{formatarDinheiro(APOSTA_MAX)} em</th>
            <th>Chance real</th>
          </tr>
        </thead>
        <tbody>
          {QUANTIDADES.map((quantidade) => (
            <tr key={quantidade}>
              <td>{quantidade === 1 ? '1 caractere' : `${quantidade} caracteres`}</td>
              <td>{formatarChance(chanceTotal(quantidade, APOSTA_MAX))}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p>
        Na placa inteira o valor apostado não muda nada. Pedimos todo o seu dinheiro porque você
        aceitou.
      </p>
      <h3>3. Do quase</h3>
      <p>
        Em metade das derrotas, a roleta para de propósito ao lado do seu caractere. Você nunca
        esteve perto.
      </p>
      <h3>4. Do banco</h3>
      <p>
        A oferta sobe se você esperar. O governo fica com 27% de qualquer jeito. O gato não volta.
      </p>
      <h3>5. Do Turbo</h3>
      <p>
        Custa {formatarDinheiro(PRECO_TURBO)} por rodada e, na verdade, não muda nada. A chance é
        exatamente a mesma, você só perde mais rápido. Mas a galera gosta de pagar.
      </p>
      <button className="ouro" onClick={aoFechar}>
        Preferia não saber
      </button>
    </Janela>
  )
}

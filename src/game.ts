export const SALDO_INICIAL = 1000
export const APOSTA_MIN = 25
export const APOSTA_MAX = 500
export const IMPOSTO = 0.27
/** Cobrado por rodada. Só acelera a animação, não mexe na chance. */
export const PRECO_TURBO = 5
export const MASCARA = 'LLLNLNN'
export const TAMANHO = MASCARA.length

/** Ordem das 36 casas na roleta, embaralhada para letras e números se misturarem. */
export const CASAS = [...'K7QA3XM0GT5BZ1RHV8DNE4YLP9CSJ2WFU6IO']

/** Aposta por caractere que daria 100% de chance. O teto da aposta impede chegar lá. */
const APOSTA_CERTEIRA = 1000

/** Fração das derrotas em que a roleta para de propósito ao lado da casa desejada. */
const QUASE = 0.5

export interface Bem {
  nome: string
  /** Encaixa depois de "d" ou "pel": "do seu gato", "pela sua moto". */
  posse: 'o seu' | 'a sua'
  emoji: string
  valor: number
  avaliacao: string
}

export const BENS: Bem[] = [
  { nome: 'gato', posse: 'o seu', emoji: '🐈', valor: 300, avaliacao: 'O gerente está contando os bigodes' },
  { nome: 'cachorro', posse: 'o seu', emoji: '🐕', valor: 500, avaliacao: 'O gerente está jogando a bolinha' },
  { nome: 'moto', posse: 'a sua', emoji: '🏍️', valor: 900, avaliacao: 'O gerente foi dar uma voltinha' },
  { nome: 'casa', posse: 'a sua', emoji: '🏠', valor: 1600, avaliacao: 'O gerente está medindo a sua sala' },
]

export interface Sorteio {
  alvo: string
  caiu: string
}

export interface Rodada {
  caracteres: string
  aposta: number
  chance: number
  turbo: number
  venceu: boolean
}

export interface Emprestimo {
  bem: Bem
  bruto: number
  imposto: number
}

export const calcularImposto = (bruto: number) => Math.round(bruto * IMPOSTO)

/** Quanto o Turbo custa na rodada: nada se estiver desligado ou se faltar saldo para a aposta mínima. */
export const custoTurbo = (ligado: boolean, saldo: number) =>
  ligado && saldo >= APOSTA_MIN + PRECO_TURBO ? PRECO_TURBO : 0

export function limitesAposta(quantidade: number, saldo: number) {
  if (quantidade === TAMANHO) return { min: saldo, max: saldo }
  const n = Math.max(1, quantidade)
  return { min: APOSTA_MIN * n, max: Math.min(saldo, APOSTA_MAX * n) }
}

/** Chance de um único giro. A aposta é dividida entre os caracteres; a placa inteira é loteria pura. */
export function chancePorGiro(quantidade: number, aposta: number) {
  if (quantidade === TAMANHO) return 1 / CASAS.length
  return Math.min(aposta / quantidade, APOSTA_MAX) / APOSTA_CERTEIRA
}

export const chanceTotal = (quantidade: number, aposta: number) =>
  chancePorGiro(quantidade, aposta) ** quantidade

export const casaVizinha = (casa: string, passo: 1 | -1) =>
  CASAS[(CASAS.indexOf(casa) + passo + CASAS.length) % CASAS.length]

export const foiQuase = ({ alvo, caiu }: Sorteio) =>
  caiu === casaVizinha(alvo, 1) || caiu === casaVizinha(alvo, -1)

function casaErrada(alvo: string) {
  const vizinhas = [casaVizinha(alvo, 1), casaVizinha(alvo, -1)]
  const opcoes =
    Math.random() < QUASE
      ? vizinhas
      : CASAS.filter((casa) => casa !== alvo && !vizinhas.includes(casa))
  return opcoes[Math.floor(Math.random() * opcoes.length)]
}

/** Um giro por caractere, parando no primeiro erro. Só vence quem acertar todos. */
export function sortear(caracteres: string, aposta: number): Sorteio[] {
  const chance = chancePorGiro(caracteres.length, aposta)
  const giros: Sorteio[] = []
  for (const alvo of caracteres) {
    const acertou = Math.random() < chance
    giros.push({ alvo, caiu: acertou ? alvo : casaErrada(alvo) })
    if (!acertou) break
  }
  return giros
}

export const posicaoPedeLetra = (posicao: number) => MASCARA[posicao] === 'L'

/** Mantém o maior começo válido do texto para a máscara, a partir da posição informada. */
export function filtrarCaracteres(texto: string, inicio: number) {
  const limpo = texto.toUpperCase().replace(/[^A-Z0-9]/g, '')
  let aceitos = ''
  for (const caractere of limpo) {
    const posicao = inicio + aceitos.length
    if (posicao >= TAMANHO) break
    if (/[A-Z]/.test(caractere) !== posicaoPedeLetra(posicao)) {
      return { aceitos, posicaoRecusada: posicao }
    }
    aceitos += caractere
  }
  return { aceitos, posicaoRecusada: null }
}

const inteiro = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 0 })
const percentual = new Intl.NumberFormat('pt-BR', { style: 'percent', maximumFractionDigits: 2 })

export const formatarNumero = (valor: number) => inteiro.format(valor)
export const formatarDinheiro = (valor: number) => `M$ ${inteiro.format(valor)}`
export const formatarChance = (chance: number) =>
  chance >= 0.0001 ? percentual.format(chance) : `1 em ${inteiro.format(1 / chance)}`

import { useEffect, useRef, useState, type FormEvent } from 'react'
import Banco from './Banco.tsx'
import Confete from './Confete.tsx'
import {
  APOSTA_MAX,
  APOSTA_MIN,
  BENS,
  calcularImposto,
  chanceTotal,
  custoTurbo,
  filtrarCaracteres,
  foiQuase,
  formatarChance,
  formatarDinheiro,
  limitesAposta,
  posicaoPedeLetra,
  PRECO_TURBO,
  SALDO_INICIAL,
  sortear,
  TAMANHO,
  type Bem,
  type Emprestimo,
  type Rodada,
} from './game.ts'
import Recibo from './Recibo.tsx'
import Roleta, { rotacaoPara } from './Roleta.tsx'
import {
  silenciar,
  tocarAcerto,
  tocarDerrota,
  tocarEmprestimo,
  tocarGiro,
  tocarVitoria,
} from './som.ts'
import Termos from './Termos.tsx'
import { criarTutorial } from './tutorial.ts'

interface Jogo {
  saldo: number
  placa: string
  rodadas: Rodada[]
  emprestimos: Emprestimo[]
}

const JOGO_NOVO: Jogo = { saldo: SALDO_INICIAL, placa: '', rodadas: [], emprestimos: [] }

const FRASES_DE_SORTE = [
  'Hoje é seu dia! 🍀',
  'Tá sentindo? É a sorte! ✨',
  'Sorte ALTÍSSIMA! 🔥',
  'IMPOSSÍVEL PERDER! 🚀',
]

const GANHADORES = [
  'Caio acabou de ganhar a letra Q!',
  'Wash conquistou o número 7 e chorou!',
  'Conilho está a 6 caracteres de cadastrar o Celta!',
  'Denian apostou o cachorro e NÃO se arrepende!',
  'Bruna já tem 2 letras! Inveja?',
  'Natane girou tanto que a roleta pediu desculpas!',
  'Erick apostou tudo no K. Saiu 7!',
  'Icaro entregou a moto e voltou a pé!',
  'Yan completou a placa! Era a do vizinho!',
]

const MENSAGEM_INICIAL = 'Digite, aposte e gire. Todo mundo ganha!*'

const esperar = (ms: number) => new Promise((resolver) => setTimeout(resolver, ms))
const movimentoReduzido = () => matchMedia('(prefers-reduced-motion: reduce)').matches

export default function App() {
  const [jogo, setJogo] = useState(JOGO_NOVO)
  const [caracteres, setCaracteres] = useState('')
  const [apostaDigitada, setApostaDigitada] = useState('100')
  const [turboLigado, setTurboLigado] = useState(false)
  const [mensagem, setMensagem] = useState(MENSAGEM_INICIAL)
  const [girando, setGirando] = useState(false)
  const [roda, setRoda] = useState({ rotacao: 0, duracao: 0 })
  const [destaque, setDestaque] = useState<{ casa: string; acertou: boolean } | null>(null)
  const [bemNoBanco, setBemNoBanco] = useState<Bem | null>(null)
  const [termosAbertos, setTermosAbertos] = useState(false)
  const [mudo, setMudo] = useState(false)
  const tutorial = useRef<ReturnType<typeof criarTutorial> | null>(null)

  useEffect(() => {
    const instancia = criarTutorial()
    tutorial.current = instancia
    instancia.drive()
    return () => instancia.destroy()
  }, [])

  const { saldo, placa, rodadas, emprestimos } = jogo
  const faltam = TAMANHO - placa.length
  const quantidade = caracteres.length
  const placaInteira = quantidade === TAMANHO
  const turbo = custoTurbo(turboLigado, saldo)
  const disponivel = saldo - turbo
  const limites = limitesAposta(quantidade, disponivel)
  const aposta = placaInteira ? disponivel : Number(apostaDigitada)

  const proximoBem = BENS[emprestimos.length]
  const quebrado = saldo < APOSTA_MIN
  const acabou = !girando && !bemNoBanco && (faltam === 0 || (quebrado && !proximoBem))
  const travado = girando || quebrado || acabou

  const erroAposta = (() => {
    if (quebrado) return 'Sem saldo. O banco está sorrindo para você.'
    if (limites.min > disponivel) return `Você não tem dinheiro para ${quantidade} caracteres de uma vez.`
    if (!Number.isInteger(aposta) || aposta < limites.min)
      return `Aposta mínima: ${formatarDinheiro(limites.min)}. Não seja pão-duro.`
    if (aposta > limites.max) return `Aposta máxima: ${formatarDinheiro(limites.max)}. Calma.`
    return null
  })()

  const ousadia = placaInteira ? 1 : aposta / (APOSTA_MAX * Math.max(1, quantidade))
  const frase = FRASES_DE_SORTE[Math.min(3, Math.max(0, Math.floor(ousadia * 4)))]

  const caberNoSaldo = (sobra: number) => {
    if (Number(apostaDigitada) > sobra && sobra >= APOSTA_MIN) setApostaDigitada(String(sobra))
  }

  const alternarTurbo = (ligar: boolean) => {
    setTurboLigado(ligar)
    caberNoSaldo(saldo - custoTurbo(ligar, saldo))
  }

  const digitar = (texto: string) => {
    const { aceitos, posicaoRecusada } = filtrarCaracteres(texto, placa.length)
    setCaracteres(aceitos)
    if (posicaoRecusada !== null) {
      const tipo = posicaoPedeLetra(posicaoRecusada) ? 'letra' : 'número'
      setMensagem(`A posição ${posicaoRecusada + 1} só aceita ${tipo}. Está na lei.`)
    }
  }

  const girar = async (evento: FormEvent) => {
    evento.preventDefault()
    if (girando || acabou) return
    // The wheel's hub stays clickable when the bet isn't ready, so it has to say what is missing.
    if (erroAposta || quantidade === 0) {
      setMensagem(erroAposta ?? 'Calma! Digite um caractere antes de girar.')
      return
    }

    const reduzido = movimentoReduzido()
    const duracao = (reduzido ? 400 : 4000) * (turbo ? 0.75 : 1)
    const giros = sortear(caracteres, aposta)
    let { rotacao } = roda

    setGirando(true)
    document
      .getElementById('roleta')
      ?.scrollIntoView({ block: 'nearest', behavior: reduzido ? 'auto' : 'smooth' })

    for (const [i, { alvo, caiu }] of giros.entries()) {
      setDestaque(null)
      setMensagem(
        quantidade === 1 ? `Vem, ${alvo}!` : `Vem, ${alvo}! (${i + 1} de ${quantidade})`,
      )
      const anterior = rotacao
      rotacao = rotacaoPara(caiu, anterior, reduzido ? 0 : 6)
      setRoda({ rotacao, duracao })
      tocarGiro(rotacao - anterior, duracao)
      await esperar(duracao + 100)
      const acertou = caiu === alvo
      setDestaque({ casa: caiu, acertou })
      if (acertou) tocarAcerto()
      else tocarDerrota()
      await esperar(900)
    }

    const ultimo = giros[giros.length - 1]
    const venceu = ultimo.alvo === ultimo.caiu
    const chance = chanceTotal(quantidade, aposta)
    const novoSaldo = venceu ? disponivel : disponivel - aposta
    const completou = venceu && quantidade === faltam

    setJogo((atual) => ({
      ...atual,
      saldo: novoSaldo,
      placa: venceu ? atual.placa + caracteres : atual.placa,
      rodadas: [...atual.rodadas, { caracteres, aposta, chance, turbo, venceu }],
    }))

    if (venceu) {
      setMensagem(`SAIU ${caracteres}! A aposta voltou. Bora para o próximo!`)
      setCaracteres('')
      if (completou) tocarVitoria()
    } else {
      const lamento = foiQuase(ultimo)
        ? `QUASE! Saiu ${ultimo.caiu}, do ladinho do ${ultimo.alvo}.`
        : `Saiu ${ultimo.caiu}.`
      setMensagem(`${lamento} Sua chance era de ${formatarChance(chance)}.`)
    }
    caberNoSaldo(novoSaldo - custoTurbo(turboLigado, novoSaldo))
    // Leaves the last result on screen for a moment before the receipt covers it.
    if (completou || (novoSaldo < APOSTA_MIN && !proximoBem)) await esperar(1800)
    setGirando(false)
  }

  const assinar = (bem: Bem, bruto: number) => {
    const imposto = calcularImposto(bruto)
    tocarEmprestimo()
    setJogo((atual) => ({
      ...atual,
      saldo: atual.saldo + bruto - imposto,
      emprestimos: [...atual.emprestimos, { bem, bruto, imposto }],
    }))
    setMensagem(`O banco agradece pel${bem.posse} ${bem.emoji}. Agora vai!`)
  }

  const alternarSom = () => {
    silenciar(!mudo)
    setMudo(!mudo)
  }

  const recomecar = () => {
    setJogo(JOGO_NOVO)
    setCaracteres('')
    setApostaDigitada('100')
    setTurboLigado(false)
    setDestaque(null)
    setMensagem(MENSAGEM_INICIAL)
  }

  const ultimaRodada = rodadas[rodadas.length - 1]

  return (
    <>
      <header className="letreiro">
        <h1>Roleta não aprovada</h1>
        <p>A roleta que growth queria</p>
      </header>

      <div className="ganhadores" aria-hidden="true">
        <p>{GANHADORES.join(' ★ ')}</p>
      </div>

      <main>
        <section className="mesa">
          <Roleta
            {...roda}
            destaque={destaque}
            formulario="formulario-aposta"
            travada={girando || acabou}
          />
          <p className="mensagem" role="status">
            {mensagem}
          </p>
          <button className="ver-termos" disabled={girando} onClick={() => setTermosAbertos(true)}>
            📜 *Termos e chances reais <span>(ninguém lê)</span>
          </button>
        </section>

        <section className="painel">
          <div className="topo">
            <p id="saldo" className="saldo">
              Saldo <strong>{formatarDinheiro(saldo)}</strong>
            </p>
            <button
              className="redondo"
              aria-label={mudo ? 'Ligar o som' : 'Desligar o som'}
              onClick={alternarSom}
            >
              {mudo ? '🔇' : '🔊'}
            </button>
            <button
              className="redondo"
              aria-label="Rever tutorial"
              disabled={girando}
              onClick={() => tutorial.current?.drive()}
            >
              ?
            </button>
          </div>

          <div
            id="placa"
            className="placa"
            role="img"
            aria-label={`Placa: ${placa || 'vazia'}. Faltam ${faltam} caracteres.`}
          >
            <div className="placa-faixa">Brasil</div>
            <div className="placa-casas">
              {Array.from({ length: TAMANHO }, (_, i) => {
                const tentativa = caracteres[i - placa.length]
                const estado =
                  i < placa.length ? 'ganha' : tentativa ? 'tentativa' : i === placa.length ? 'atual' : ''
                return (
                  <span key={i} className={estado}>
                    {placa[i] ?? tentativa ?? (posicaoPedeLetra(i) ? 'A' : '0')}
                  </span>
                )
              })}
            </div>
          </div>

          <form id="formulario-aposta" noValidate onSubmit={girar}>
            <label id="campo-caracteres" className="campo">
              <span>
                {faltam > 1 ? `Próximo caractere (ou até ${faltam} de uma vez)` : 'Último caractere!'}
              </span>
              <input
                value={caracteres}
                onChange={(e) => digitar(e.target.value)}
                placeholder={posicaoPedeLetra(placa.length) ? 'uma letra' : 'um número'}
                autoComplete="off"
                autoCapitalize="characters"
                spellCheck={false}
                disabled={travado}
              />
            </label>

            <div id="campo-aposta" className="campo">
              <label htmlFor="aposta">
                {placaInteira ? 'Placa inteira? Então é TUDO.' : 'Sua aposta'}
              </label>
              <input
                id="aposta"
                type="number"
                step="1"
                value={placaInteira ? disponivel : apostaDigitada}
                onChange={(e) => setApostaDigitada(e.target.value)}
                readOnly={placaInteira}
                disabled={travado}
                aria-describedby="sorte"
              />
              <div className="fichas">
                <button
                  type="button"
                  className="discreto"
                  disabled={travado || placaInteira}
                  onClick={() => setApostaDigitada(String(Math.min(limites.min, disponivel)))}
                >
                  mínimo
                </button>
                <button
                  type="button"
                  className="ouro maximo"
                  disabled={travado || placaInteira}
                  onClick={() => setApostaDigitada(String(limites.max))}
                >
                  MÁXIMO!!!
                </button>
              </div>
              <p id="sorte" className={erroAposta ? 'sorte erro' : 'sorte'}>
                {erroAposta ?? frase}
              </p>
            </div>

            <label className="turbo">
              <input
                type="checkbox"
                checked={turbo > 0}
                onChange={(e) => alternarTurbo(e.target.checked)}
                disabled={travado || custoTurbo(true, saldo) === 0}
              />
              <span>
                <strong>⚡ Turbo*</strong> A roleta gira mais rápido!
              </span>
              <span className="turbo-preco">+ {formatarDinheiro(PRECO_TURBO)}</span>
            </label>

            <button
              className="ouro girar"
              disabled={travado || erroAposta !== null || quantidade === 0}
            >
              {girando ? 'Girando...' : placaInteira ? 'Apostar tudo!' : 'Girar!'}
            </button>
          </form>

          <aside id="banco" className={quebrado && proximoBem && !girando ? 'banco aberto' : 'banco'}>
            <div>
              <h2>🏦 Banco Amigo do Peito</h2>
              <p>
                {quebrado
                  ? 'A gente sabia que você viria.'
                  : 'Empréstimo só para quem não tem mais nada.'}
              </p>
            </div>
            <button
              className="ouro"
              disabled={!quebrado || !proximoBem || girando}
              onClick={() => setBemNoBanco(proximoBem)}
            >
              Pedir ajuda
            </button>
          </aside>
        </section>
      </main>

      <footer>
        <p>Dinheiro de mentira, vergonha de verdade. Nenhum valor real é apostado aqui.</p>
      </footer>

      {ultimaRodada?.venceu && <Confete key={rodadas.length} />}
      {termosAbertos && <Termos aoFechar={() => setTermosAbertos(false)} />}
      {bemNoBanco && (
        <Banco
          bem={bemNoBanco}
          aoAssinar={(bruto) => assinar(bemNoBanco, bruto)}
          aoFechar={() => setBemNoBanco(null)}
        />
      )}
      {acabou && (
        <Recibo
          placa={placa}
          rodadas={rodadas}
          emprestimos={emprestimos}
          aoRecomecar={recomecar}
        />
      )}
    </>
  )
}

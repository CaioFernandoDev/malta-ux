import { CASAS } from './game.ts'
import { CURVA } from './Roleta.tsx'

// Everything is synthesized with Web Audio, so there are no files to download or license.

const VOLUME_MUSICA = 0.28
/** Abaixo disso os tiques viram um zumbido no começo do giro. */
const INTERVALO_TIQUE = 0.045

const COLCHEIA = 60 / 126 / 2
const COLCHEIAS_POR_COMPASSO = 8
/** Clave da bossa nova, em colcheias, a cada dois compassos. */
const BATIDA = [
  [0, 3, 6],
  [2, 5],
]

interface Compasso {
  acorde: number[]
  /** Fundamental e quinta. */
  baixo: [number, number]
  /** Pares de colcheia e nota. */
  melodia: [number, number][]
}

/** Notas em números MIDI: 60 é o dó central. */
const COMPASSOS: Compasso[] = [
  { acorde: [53, 57, 60, 64], baixo: [38, 45], melodia: [[0, 69], [2, 72], [3, 76], [6, 74]] },
  { acorde: [53, 57, 59, 64], baixo: [43, 38], melodia: [[1, 71], [3, 69]] },
  { acorde: [52, 55, 59, 62], baixo: [36, 43], melodia: [[0, 67], [3, 71], [5, 74]] },
  { acorde: [55, 61, 65], baixo: [45, 40], melodia: [[0, 73], [4, 70]] },
  { acorde: [53, 57, 60, 64], baixo: [38, 45], melodia: [[0, 69], [2, 72], [3, 77], [6, 76]] },
  { acorde: [53, 57, 59, 64], baixo: [43, 38], melodia: [[1, 74], [3, 71], [5, 69]] },
  { acorde: [52, 57, 62, 67], baixo: [36, 43], melodia: [[0, 67], [3, 76]] },
  { acorde: [55, 61, 65], baixo: [45, 40], melodia: [[4, 73]] },
  { acorde: [52, 57, 60, 67], baixo: [41, 36], melodia: [[0, 72], [3, 76], [6, 79]] },
  { acorde: [53, 56, 60, 62], baixo: [41, 36], melodia: [[0, 80], [3, 77], [6, 74]] },
  { acorde: [50, 55, 59, 64], baixo: [40, 47], melodia: [[0, 79], [3, 76], [6, 71]] },
  { acorde: [55, 61, 65], baixo: [45, 40], melodia: [[0, 73], [3, 76]] },
  { acorde: [53, 57, 60, 64], baixo: [38, 45], melodia: [[0, 77], [3, 74], [6, 69]] },
  { acorde: [53, 57, 59, 64], baixo: [43, 38], melodia: [[0, 71], [3, 74], [5, 76]] },
  { acorde: [52, 57, 62, 67], baixo: [36, 43], melodia: [[0, 72]] },
  { acorde: [55, 61, 65], baixo: [45, 40], melodia: [] },
]

const frequencia = (midi: number) => 440 * 2 ** ((midi - 69) / 12)

interface Toque {
  em: number
  dura: number
  volume: number
}

/** Ataque rápido e queda até o silêncio. Com `sustenta`, segura o volume e só cai no fim. */
function envelope(saida: AudioNode, { em, dura, volume }: Toque, sustenta = false) {
  const ganho = new GainNode(saida.context, { gain: 0 })
  ganho.gain.setValueAtTime(0, em)
  ganho.gain.linearRampToValueAtTime(volume, em + Math.min(0.02, dura / 10))
  if (sustenta) ganho.gain.setValueAtTime(volume, em + dura * 0.75)
  ganho.gain.exponentialRampToValueAtTime(volume / 1000, em + dura)
  ganho.connect(saida)
  return ganho
}

interface Nota extends Toque {
  midi: number
  onda?: OscillatorType
  sustenta?: boolean
}

function nota(saida: AudioNode, { midi, onda = 'sine', sustenta, ...toque }: Nota) {
  const oscilador = new OscillatorNode(saida.context, { type: onda, frequency: frequencia(midi) })
  oscilador.connect(envelope(saida, toque, sustenta))
  oscilador.start(toque.em)
  oscilador.stop(toque.em + toque.dura)
  return oscilador
}

/** Fundamental mais um harmônico agudo: serve de vibrafone, sino e moeda. */
function sino(saida: AudioNode, midi: number, { em, dura, volume }: Toque) {
  nota(saida, { midi, em, dura, volume })
  nota(saida, { midi: midi + 24, em, dura: dura / 3, volume: volume / 4 })
}

let ruidoBranco: AudioBuffer | null = null

function criarRuido() {
  const buffer = new AudioBuffer({ length: 44_100, sampleRate: 44_100 })
  buffer.getChannelData(0).forEach((_, i, canal) => (canal[i] = Math.random() * 2 - 1))
  return buffer
}

interface Chiado extends Toque {
  filtro: BiquadFilterType
  corte: number
}

function chiado(saida: AudioNode, { filtro, corte, ...toque }: Chiado) {
  ruidoBranco ??= criarRuido()
  const fonte = new AudioBufferSourceNode(saida.context, { buffer: ruidoBranco })
  fonte
    .connect(new BiquadFilterNode(saida.context, { type: filtro, frequency: corte }))
    .connect(envelope(saida, toque))
  fonte.start(toque.em)
  fonte.stop(toque.em + toque.dura)
}

/** Renderiza a bossa uma vez só, num buffer que se repete sem emenda. */
async function gravarMusica(taxa: number) {
  const duracao = COMPASSOS.length * COLCHEIAS_POR_COMPASSO * COLCHEIA
  const amostras = Math.round(duracao * taxa)
  const estudio = new OfflineAudioContext(1, amostras + 2 * taxa, taxa)
  const saida = estudio.destination

  COMPASSOS.forEach(({ acorde, baixo: [fundamental, quinta], melodia }, i) => {
    const em = (colcheia: number) => (i * COLCHEIAS_POR_COMPASSO + colcheia) * COLCHEIA

    for (const [colcheia, midi] of [[0, fundamental], [3, quinta], [4, quinta], [7, fundamental]])
      nota(saida, { midi, em: em(colcheia), dura: 0.6, volume: 0.3, onda: 'triangle' })
    for (const colcheia of BATIDA[i % 2])
      for (const midi of acorde)
        nota(saida, { midi, em: em(colcheia), dura: 0.7, volume: 0.09, onda: 'triangle' })
    for (const [colcheia, midi] of melodia)
      sino(saida, midi, { em: em(colcheia), dura: 1.4, volume: 0.2 })
    for (let c = 0; c < COLCHEIAS_POR_COMPASSO; c++)
      chiado(saida, { em: em(c), dura: 0.06, volume: c % 2 ? 0.08 : 0.04, filtro: 'highpass', corte: 7000 })
  })

  const gravacao = await estudio.startRendering()
  // Notes still ringing at the end are folded into the start, otherwise the loop point clicks.
  const canal = gravacao.getChannelData(0)
  for (let i = amostras; i < canal.length; i++) canal[i - amostras] += canal[i]
  return { gravacao, duracao: amostras / taxa }
}

interface Mesa {
  contexto: AudioContext
  geral: GainNode
  musica: GainNode
}

let mesa: Mesa | null = null
let mudo = false

function montarMesa(): Mesa {
  const contexto = new AudioContext()
  const geral = new GainNode(contexto, { gain: mudo ? 0 : 1 })
  const musica = new GainNode(contexto, { gain: VOLUME_MUSICA })
  musica.connect(geral).connect(contexto.destination)

  void gravarMusica(contexto.sampleRate).then(({ gravacao, duracao }) => {
    const fonte = new AudioBufferSourceNode(contexto, { buffer: gravacao, loop: true, loopEnd: duracao })
    fonte.connect(musica)
    fonte.start()
  })
  return { contexto, geral, musica }
}

function ajustarVolume() {
  if (!mesa) return
  const volume = mudo || document.hidden ? 0 : 1
  mesa.geral.gain.setTargetAtTime(volume, mesa.contexto.currentTime, 0.02)
}

/** Os navegadores só liberam áudio depois de um gesto, então a música começa no primeiro clique. */
export function prepararSom() {
  const acordar = () => {
    mesa ??= montarMesa()
    // iOS interrupts the context when the app goes to the background, so every gesture checks it.
    if (mesa.contexto.state !== 'running') void mesa.contexto.resume()
  }
  // Capturing on window, because the tutorial stops its own clicks from propagating.
  window.addEventListener('click', acordar, { capture: true })
  window.addEventListener('keydown', acordar, { capture: true })
  document.addEventListener('visibilitychange', ajustarVolume)
}

export function silenciar(valor: boolean) {
  mudo = valor
  ajustarVolume()
}

function abaixarMusica({ musica, contexto }: Mesa, segundos: number) {
  const agora = contexto.currentTime
  musica.gain.cancelScheduledValues(agora)
  musica.gain.setTargetAtTime(VOLUME_MUSICA / 5, agora, 0.05)
  musica.gain.setTargetAtTime(VOLUME_MUSICA, agora + segundos, 0.4)
}

const bezier = (p1: number, p2: number, t: number) =>
  3 * (1 - t) ** 2 * t * p1 + 3 * (1 - t) * t ** 2 * p2 + t ** 3

/** Um tique por casa que passa no ponteiro, no ritmo da animação. */
export function tocarGiro(graus: number, duracao: number) {
  if (!mesa) return
  const { contexto, geral } = mesa
  const agora = contexto.currentTime
  const casas = (graus / 360) * CASAS.length
  const [x1, y1, x2, y2] = CURVA
  const passos = 2000
  let ultimaCasa = 0
  let ultimoTique = -Infinity

  for (let i = 0; i <= passos; i++) {
    const instante = (bezier(x1, x2, i / passos) * duracao) / 1000
    const casa = Math.round(bezier(y1, y2, i / passos) * casas)
    if (casa === ultimaCasa || instante - ultimoTique < INTERVALO_TIQUE) continue
    const em = agora + instante
    chiado(geral, { em, dura: 0.03, volume: 0.5, filtro: 'bandpass', corte: 2400 })
    nota(geral, { midi: 86, em, dura: 0.03, volume: 0.12, onda: 'triangle' })
    ultimaCasa = casa
    ultimoTique = instante
  }
}

/** Caractere conquistado: três sininhos subindo. */
export function tocarAcerto() {
  if (!mesa) return
  const agora = mesa.contexto.currentTime
  for (const [i, midi] of [79, 84, 88].entries())
    sino(mesa.geral, midi, { em: agora + i * 0.09, dura: 0.7, volume: 0.22 })
}

/** Aposta perdida: o trombone triste. */
export function tocarDerrota() {
  if (!mesa) return
  const { contexto, geral } = mesa
  const agora = contexto.currentTime
  abaixarMusica(mesa, 1.8)

  const surdina = new BiquadFilterNode(contexto, { type: 'lowpass', frequency: 1100, Q: 4 })
  surdina.connect(geral)
  const trombone = { volume: 0.22, onda: 'sawtooth', sustenta: true } as const
  for (const [i, midi] of [62, 61, 60].entries())
    nota(surdina, { ...trombone, midi, em: agora + i * 0.28, dura: 0.26 })

  const em = agora + 0.84
  const dura = 1.1
  const lamento = nota(surdina, { ...trombone, midi: 59, em, dura })
  lamento.frequency.setValueAtTime(frequencia(59), em + dura / 2)
  lamento.frequency.linearRampToValueAtTime(frequencia(57), em + dura)
  const vibrato = new OscillatorNode(contexto, { frequency: 6 })
  vibrato.connect(new GainNode(contexto, { gain: 45 })).connect(lamento.detune)
  vibrato.start(em)
  vibrato.stop(em + dura)
}

function moedas(saida: AudioNode, em: number, quantidade: number, espalhadas: number) {
  const notas = [84, 86, 88, 91, 93, 96]
  for (let i = 0; i < quantidade; i++) {
    sino(saida, notas[Math.floor(Math.random() * notas.length)], {
      em: em + ((i + Math.random()) / quantidade) * espalhadas,
      dura: 0.3,
      volume: 0.09,
    })
  }
}

/** Empréstimo: a caixa registradora abre, as moedas caem e o carimbo do imposto bate. */
export function tocarEmprestimo() {
  if (!mesa) return
  const { geral, contexto } = mesa
  const agora = contexto.currentTime
  abaixarMusica(mesa, 1.6)

  chiado(geral, { em: agora, dura: 0.06, volume: 0.5, filtro: 'highpass', corte: 3000 })
  chiado(geral, { em: agora + 0.09, dura: 0.09, volume: 0.5, filtro: 'bandpass', corte: 1500 })
  sino(geral, 88, { em: agora + 0.18, dura: 0.9, volume: 0.25 })
  sino(geral, 95, { em: agora + 0.18, dura: 0.9, volume: 0.18 })
  moedas(geral, agora + 0.35, 7, 0.55)

  // Lands together with the stamp animation (.carimbo): 0.7s delay plus 0.35s of movement.
  const carimbo = agora + 1.05
  nota(geral, { midi: 38, em: carimbo, dura: 0.3, volume: 0.7, onda: 'triangle' })
  chiado(geral, { em: carimbo, dura: 0.12, volume: 0.7, filtro: 'lowpass', corte: 700 })
}

/** Placa completa: fanfarra e chuva de moedas. */
export function tocarVitoria() {
  if (!mesa) return
  const { geral, contexto } = mesa
  const agora = contexto.currentTime
  abaixarMusica(mesa, 4)

  const metais = new BiquadFilterNode(contexto, { type: 'lowpass', frequency: 2600 })
  metais.connect(geral)
  const acordes = [
    { em: 0, dura: 0.24, notas: [60, 65, 69, 72] },
    { em: 0.26, dura: 0.24, notas: [62, 67, 71, 74] },
    { em: 0.52, dura: 0.14, notas: [64, 67, 72, 76] },
    { em: 0.7, dura: 1.8, notas: [60, 67, 72, 76, 79] },
  ]
  for (const { em, dura, notas } of acordes)
    for (const midi of notas)
      nota(metais, { midi, em: agora + em, dura, volume: 0.09, onda: 'sawtooth', sustenta: true })
  moedas(geral, agora + 0.7, 45, 3)
}

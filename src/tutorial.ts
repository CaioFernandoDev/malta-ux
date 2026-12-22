import { driver } from 'driver.js'
import 'driver.js/dist/driver.css'

export function criarTutorial() {
  return driver({
    overlayClickBehavior: 'none',
    disableActiveInteraction: true,
    showProgress: true,
    showButtons: ['next', 'previous', 'close'],
    closeBtnLabel: 'Fechar tutorial',
    progressText: 'Passo {{current}} de {{total}} (ou mais)',
    nextBtnText: 'Tá, e aí?',
    prevBtnText: 'Não entendi',
    doneBtnText: 'Li e aceito os termos*',
    popoverClass: 'tutorial',
    overlayColor: '#020a24',
    steps: [
      {
        popover: {
          title: '🎰 Bem-vindo à Roleta não aprovada!',
          description: 'Para cadastrar sua placa, basta digitar. Simples, né?',
        },
      },
      {
        element: '#placa',
        popover: {
          title: 'Sua placa',
          description:
            'São só 7 caracteres, no padrão Mercosul. Cada um deles precisa ser <b>conquistado</b>.',
        },
      },
      {
        element: '#campo-caracteres',
        popover: {
          title: 'Escolha o caractere',
          description:
            'Digite o próximo caractere da placa. Está com pressa? Arrisque vários de uma vez! Só que <b>todos</b> precisam sair, então fica um pouquinho mais difícil.',
        },
      },
      {
        element: '#campo-aposta',
        popover: {
          title: 'Faça sua aposta',
          description: 'Quanto maior a aposta, maior a sorte. Quanta sorte? Bastante.',
        },
      },
      {
        element: '#roleta',
        popover: {
          title: 'Gire a roleta',
          description:
            'São 26 letras e 10 números. Acertou: você avança e a aposta volta. Errou: você tenta o mesmo caractere de novo, só que sem a aposta.',
        },
      },
      {
        element: '#saldo',
        popover: {
          title: 'Seu saldo',
          description: 'Você começa com 1.000 dinheiros. Mais que suficiente.',
        },
      },
      {
        element: '#banco',
        popover: {
          title: 'Banco Amigo do Peito',
          description: 'Acabou o dinheiro? A gente ajuda. Só pedimos uma garantiazinha.',
        },
      },
      {
        element: '#placa',
        popover: {
          title: 'Para os corajosos',
          description:
            'Dá para tentar a <b>placa inteira</b> de uma vez! É bem mais difícil e você precisa apostar <b>tudo</b> o que tem. Mas imagina se sai?',
        },
      },
    ],
  })
}

import { useEffect, useRef, type ReactNode } from 'react'

interface Props {
  classe?: string
  titulo: string
  aoFechar: () => void
  children: ReactNode
}

export default function Janela({ classe = '', titulo, aoFechar, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null)
  const tituloRef = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    const dialogo = ref.current!
    dialogo.showModal()
    // Without this the browser focuses the first button and scrolls long dialogs to the end.
    tituloRef.current!.focus()
    return () => dialogo.close()
  }, [])

  return (
    <dialog
      ref={ref}
      className={`janela ${classe}`}
      aria-label={titulo}
      // StrictMode closes and reopens the dialog on mount; the late event finds it open again.
      onClose={(evento) => !evento.currentTarget.open && aoFechar()}
    >
      <h2 ref={tituloRef} tabIndex={-1}>
        {titulo}
      </h2>
      {children}
    </dialog>
  )
}

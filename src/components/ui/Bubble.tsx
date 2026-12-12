import type {ReactNode} from 'react'

interface BubbleProps{
    title: string
    children: ReactNode
}

export function Bubble({title,children}: BubbleProps){
    return (
        <section className="liquid-bubble">
            <span className="lg-layer lg-shadow" aria-hidden="true"/>
            <span className="lg-layer lg-backdrop" aria-hidden="true"/>
            <span className="lg-layer lg-tint" aria-hidden="true" />
            <div className="lg-layer lg-content p-5">
                <h3 className="font-display mb-3 text-lg font-semibold text-ink">{title}</h3>
                {children}
            </div>
            </section>
    )
}
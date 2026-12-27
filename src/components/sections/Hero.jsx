import { useState, useEffect } from 'react'
import { SLIDES, IMG } from '../../data/content'
import LeadForm from '../ui/LeadForm'

export default function Hero() {
    const [slide, setSlide] = useState(0)
    let slideInterval = null

    useEffect(() => {
        slideInterval = setInterval(() => setSlide(v => (v + 1) % SLIDES.length), 6000)
        return () => clearInterval(slideInterval)
    }, [])

    const setSlideHandler = i => {
        setSlide(i)
        clearInterval(slideInterval)
    }

    const s = SLIDES[slide]

    return (
        <section
            className="hero"
            style={{ backgroundImage: `linear-gradient(90deg,rgba(10,10,12,.85),rgba(10,10,12,.35)),url(${IMG.hero})` }}
        >
            <div className="wrap hero-grid">
                <div className="hero-text" key={slide}>
                    <span className="badge">{s.tag}</span>
                    <h1>{s.title}</h1>
                    <p>{s.text}</p>
                    <div className="price">
                        <s>{s.old}</s>
                        <b>{s.price}</b>
                    </div>
                </div>
                <div className="hero-form">
                    <LeadForm
                        defaultService={s.title}
                        title="Записаться на приём"
                        subtitle="Оставьте заявку — мы перезвоним и подберём удобное время."
                    />
                </div>
            </div>
            <div className="wrap">
                <div className="dots hero-dots">
                    {SLIDES.map((_, i) => (
                        <button
                            key={i}
                            className={i === slide ? 'on' : ''}
                            onClick={() => setSlideHandler(i)}
                            aria-label={`Акция ${i + 1}`}
                        />
                    ))}
                </div>
            </div>
        </section>
    )
}

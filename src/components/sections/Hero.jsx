'use client'

import { useState, useEffect } from 'react'
import { useSite } from '../SiteContentProvider'
import LeadForm from '../ui/LeadForm'

const FALLBACK_SLIDE = { tag: '', title: '', text: '', old: '', price: '' }

export default function Hero() {
    const site = useSite()
    const hero = site.hero || {}
    const slides = hero.slides?.length ? hero.slides : [FALLBACK_SLIDE]
    const [slide, setSlide] = useState(0)

    useEffect(() => {
        if (slides.length < 2) return
        const timer = setInterval(() => setSlide((v) => (v + 1) % slides.length), 6000)
        return () => clearInterval(timer)
    }, [slides.length])

    useEffect(() => {
        if (slide >= slides.length) setSlide(0)
    }, [slide, slides.length])

    const s = slides[slide] || FALLBACK_SLIDE

    return (
        <section
            className="hero"
            style={{
                backgroundImage: `linear-gradient(90deg,rgba(10,10,12,.85),rgba(10,10,12,.35)),url(${hero.image || ''})`,
            }}
        >
            <div className="wrap hero-grid">
                <div className="hero-text" key={slide}>
                    {s.tag && <span className="badge">{s.tag}</span>}
                    <h1>{s.title}</h1>
                    {s.text && <p>{s.text}</p>}
                    {(s.old || s.price) && (
                        <div className="price">
                            <s>{s.old}</s>
                            <b>{s.price}</b>
                        </div>
                    )}
                </div>
                <div className="hero-form">
                    <LeadForm
                        defaultService={s.title}
                        title={hero.formTitle || 'Записаться на приём'}
                        subtitle={
                            hero.formSubtitle ||
                            'Оставьте заявку — мы перезвоним и подберём удобное время.'
                        }
                    />
                </div>
            </div>
            {slides.length > 1 && (
                <div className="wrap">
                    <div className="dots hero-dots">
                        {slides.map((_, i) => (
                            <button
                                key={i}
                                className={i === slide ? 'on' : ''}
                                onClick={() => setSlide(i)}
                                aria-label={`Акция ${i + 1}`}
                            />
                        ))}
                    </div>
                </div>
            )}
        </section>
    )
}

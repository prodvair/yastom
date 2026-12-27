'use client'

import { useEffect, useRef, useState } from 'react'
import { useSite } from '../SiteContentProvider'
import { maskPhone } from '../../utils/maskPhone'

export default function LeadForm({ defaultService, docktorName, onDone, title, subtitle }) {
    const site = useSite()
    const apiUrl = site.runtime?.apiUrl || ''
    const services = site.services?.items || []
    const docs = site.docs || []

    const [name, setName] = useState('')
    const [phone, setPhone] = useState('')
    const [service, setService] = useState(defaultService ?? '')
    const [agree, setAgree] = useState(false)
    const [ads, setAds] = useState(false)
    const [sent, setSent] = useState(false)
    const [err, setErr] = useState('')
    const [loading, setLoading] = useState(false)
    const [website, setWebsite] = useState('') // honeypot: боты заполняют, люди не видят
    const timer = useRef(null)

    useEffect(() => {
        setService(defaultService ?? '')
    }, [defaultService])

    useEffect(() => () => clearTimeout(timer.current), [])

    const submit = async (e) => {
        e.preventDefault()
        if (name.trim().length < 2) return setErr('Укажите имя')
        if (phone.replace(/\D/g, '').length < 11) return setErr('Введите телефон полностью')
        if (!agree) return setErr('Подтвердите согласие с политикой')
        setErr('')
        setLoading(true)
        try {
            const res = await fetch(`${apiUrl}/api/lead`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name: name.trim(),
                    docktorName,
                    phone,
                    service,
                    ads,
                    agree,
                    website,
                    source: title,
                }),
            })
            const data = await res.json().catch(() => ({}))
            if (!res.ok || !data.ok) throw new Error(data.error || 'Не удалось отправить заявку. Попробуйте позже.')
            setSent(true)
            timer.current = setTimeout(() => backToForm(), 3000)
            onDone?.()
        } catch (error) {
            setErr(
                error instanceof TypeError
                    ? 'Нет связи с сервером. Проверьте интернет или позвоните нам.'
                    : error.message
            )
        } finally {
            setLoading(false)
        }
    }

    const backToForm = () => {
        setSent(false)
        clearTimeout(timer.current)
        clearForm()
    }

    const clearForm = () => {
        setName('')
        setPhone('')
        setService('')
        setAgree(false)
        setAds(false)
    }

    if (sent) {
        return (
            <div className="form-ok">
                <h3>{name}, спасибо за обращение!</h3>
                <p>Мы перезвоним в ближайшее время и подберём удобное время приёма.</p>
                <button className="btn gold-bg" onClick={backToForm}>
                    Готово
                </button>
            </div>
        )
    }

    const privacyDoc = docs[0]
    const consentDoc = docs[1] || docs[0]

    return (
        <form onSubmit={submit} noValidate>
            <h3>{title}</h3>
            <p className="sub">{subtitle}</p>
            <input placeholder="Ваше имя" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
            <input
                placeholder="+7 (___) ___-__-__"
                inputMode="tel"
                value={phone}
                onChange={(e) => setPhone(maskPhone(e.target.value))}
                autoComplete="tel"
            />
            {!defaultService && (
                <select value={service} onChange={(e) => setService(e.target.value)}>
                    <option value="">Выберите услугу</option>
                    {services.map(({ title: serviceTitle }, i) => (
                        <option key={`${serviceTitle}-${i}`}>{serviceTitle}</option>
                    ))}
                </select>
            )}
            <label className="chk">
                <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} />
                <div className="checkbox"></div>
                <span>
                    Я принимаю{' '}
                    {privacyDoc && (
                        <a href={privacyDoc.url} target="_blank" rel="noreferrer" className="gold">
                            политику конфиденциальности
                        </a>
                    )}
                    {privacyDoc && consentDoc && ' и '}
                    {consentDoc && (
                        <a href={consentDoc.url} target="_blank" rel="noreferrer" className="gold">
                            политику обработки персональных данных
                        </a>
                    )}
                    .
                </span>
            </label>
            <label className="chk">
                <input type="checkbox" checked={ads} onChange={(e) => setAds(e.target.checked)} />
                <div className="checkbox"></div>
                <span>Я соглашаюсь принимать рекламные рассылки.</span>
            </label>
            <input
                className="hp"
                name="website"
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
            />
            {err && (
                <p className="err" role="alert">
                    {err}
                </p>
            )}
            <button className="btn gold-bg" type="submit" disabled={loading}>
                {loading ? 'Отправка…' : 'Отправить заявку'}
            </button>
        </form>
    )
}

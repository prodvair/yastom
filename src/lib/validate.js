// Проверка данных заявки на сервере (на клиенте проверка только для удобства).
export function validateLead(body = {}) {
    const name = String(body.name ?? '').trim()
    const docktorName = String(body.docktorName ?? '').trim()
    const phone = String(body.phone ?? '').trim()
    const service = String(body.service ?? '').trim().slice(0, 100)
    const source = String(body.source ?? '').trim().slice(0, 100)
    const digits = phone.replace(/\D/g, '')

    if (name.length < 2 || name.length > 100) return { error: 'Укажите имя' }
    if (digits.length !== 11 || !/^[+\d\s()\-]{11,25}$/.test(phone)) return { error: 'Введите телефон полностью' }
    if (body.agree !== true) return { error: 'Подтвердите согласие с политикой' }

    return { value: { name, docktorName, phone, service, source, ads: body.ads === true } }
}

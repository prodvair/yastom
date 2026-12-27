'use client'

import SliderModal from '../ui/SliderModal'
import { useSite } from '../SiteContentProvider'

export default function DoctorModal({ start, onClose, onBook }) {
    const site = useSite()
    const doctors = site.doctors?.items || []

    if (!doctors.length) return null

    return (
        <SliderModal
            title="Наши врачи"
            items={doctors}
            start={Math.min(start || 0, doctors.length - 1)}
            onClose={onClose}
            render={(d) => (
                <div className="m-doc">
                    <img src={d.photo} alt={d.name} />
                    <div>
                        <h4>{d.name}</h4>
                        <p className="role">{d.role}</p>
                        <p>
                            <b>{d.exp}</b>
                        </p>
                        <button className="btn dark-bg" onClick={() => onBook(d.name)}>
                            Записаться на приём
                        </button>
                    </div>
                </div>
            )}
        />
    )
}

'use client'

import Modal from '../ui/Modal'
import LeadForm from '../ui/LeadForm'

export default function CallModal({ onClose, docktorName }) {
    return (
        <Modal title="Записаться на приём" onClose={onClose}>
            <div className="m-form">
                <LeadForm
                    title="Записаться на приём"
                    subtitle="Оставьте заявку — мы перезвоним и подберём удобное время."
                    docktorName={docktorName}
                />
            </div>
        </Modal>
    )
}

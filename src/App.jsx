'use client'

import { useState, useCallback } from 'react'
import Header from './components/layout/Header'
import Footer from './components/layout/Footer'
import Hero from './components/sections/Hero'
import Services from './components/sections/Services'
import Doctors from './components/sections/Doctors'
import Gallery from './components/sections/Gallery'
import Prices from './components/sections/Prices'
import Address from './components/sections/Address'
import Company from './components/sections/Company'
// import Licenses from "./components/sections/Licenses";
import CallModal from './components/modals/CallModal'
import DoctorModal from './components/modals/DoctorModal'
import LicenseModal from './components/modals/LicenseModal'
import GalleryModal from './components/modals/GalleryModal'

export default function App() {
    const [modal, setModal] = useState(null) // { type: "call" | "doctor" | "license", index? }
    const close = useCallback(() => setModal(null), [])
    const book = useCallback(name => setModal({ type: 'call', props: { docktorName: name } }), [])

    return (
        <div id="top" lang="ru">
            <Header onBook={book} />
            <main>
                <Hero />
                <Services onBook={book} />
                <Doctors onBook={book} onOpenDoctor={index => setModal({ type: 'doctor', index })} />
                <Gallery onOpen={index => setModal({ type: 'gallery', index })} />

                <Prices />
                <Address />
                {/* <Licenses onOpen={(index) => setModal({ type: "license", index })} /> */}
                <Company />
            </main>
            <Footer />

            {modal?.type === 'call' && <CallModal {...modal.props} onClose={close} />}
            {modal?.type === 'doctor' && (
                <DoctorModal {...modal.props} start={modal.index} onClose={close} onBook={book} />
            )}
            {modal?.type === 'gallery' && <GalleryModal start={modal.index} onClose={close} />}
            {modal?.type === 'license' && <LicenseModal {...modal.props} start={modal.index} onClose={close} />}
        </div>
    )
}

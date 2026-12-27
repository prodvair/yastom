'use client'

import { createContext, useContext } from 'react'

const SiteContentContext = createContext(null)

export default function SiteContentProvider({ content, runtime = {}, children }) {
    return (
        <SiteContentContext.Provider value={{ ...content, runtime }}>
            {children}
        </SiteContentContext.Provider>
    )
}

export function useSite() {
    const value = useContext(SiteContentContext)
    if (!value) throw new Error('useSite must be used inside SiteContentProvider')
    return value
}

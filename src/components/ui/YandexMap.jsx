'use client'

import { useEffect, useRef, useState } from 'react'
import { loadYandexMaps } from '../../utils/loadYandexMaps'
import { useSite } from '../SiteContentProvider'

export default function YandexMap() {
    const site = useSite()
    const clinic = site.clinic || {}
    const apiKey = site.runtime?.yandexMapsKey || ''
    const lat = Number(clinic.coords?.[0])
    const lon = Number(clinic.coords?.[1])
    const zoom = Number(clinic.zoom) || 16
    const coordsValid = Number.isFinite(lat) && Number.isFinite(lon)
    const coords = [lat, lon]

    const ref = useRef(null)
    const [status, setStatus] = useState('loading') // loading | ready | nokey | error

    useEffect(() => {
        if (!apiKey) {
            setStatus('nokey')
            return
        }
        if (!coordsValid) {
            setStatus('error')
            return
        }

        let map = null
        let cancelled = false

        loadYandexMaps(apiKey)
            .then(async (ymaps3) => {
                const { YMap, YMapDefaultSchemeLayer, YMapDefaultFeaturesLayer, YMapMarker, YMapControls } = ymaps3
                const { YMapZoomControl } = await ymaps3.import('@yandex/ymaps3-controls@0.0.1')
                if (cancelled || !ref.current) return

                // На телефонах оставляем только жест двумя пальцами, чтобы карта не перехватывала скролл страницы.
                const touch = window.matchMedia('(pointer: coarse)').matches

                map = new YMap(ref.current, {
                    location: { center: coords, zoom },
                    theme: 'dark',
                    behaviors: touch ? ['pinchZoom'] : ['drag', 'pinchZoom', 'dblClick'],
                })
                map.addChild(
                    new YMapDefaultSchemeLayer({
                        theme: 'dark',
                        costomization: [
                            {
                                tags: {
                                    any: ['transit'],
                                },
                                elements: ['label.icon', 'label.text'],
                                stylers: {
                                    visibility: 'off',
                                },
                            },
                            {
                                tags: {
                                    any: ['outdoor', 'park', 'cemetery', 'medical'],
                                },
                                elements: 'label',
                                stylers: {
                                    visibility: 'off',
                                },
                            },
                            {
                                tags: {
                                    any: 'poi',
                                    none: ['outdoor', 'park', 'cemetery', 'medical'],
                                },
                                stylers: {
                                    visibility: 'off',
                                },
                            },
                            {
                                tags: {
                                    any: 'road',
                                },
                                types: 'point',
                                stylers: {
                                    visibility: 'off',
                                },
                            },
                            {
                                tags: {
                                    any: ['food_and_drink', 'shopping', 'commercial_services'],
                                },
                                stylers: {
                                    visibility: 'off',
                                },
                            },
                            {
                                tags: {
                                    any: ['traffic_light'],
                                },
                                stylers: {
                                    visibility: 'off',
                                },
                            },
                            {
                                tags: {
                                    any: ['entrance'],
                                },
                                stylers: {
                                    visibility: 'off',
                                },
                            },
                            {
                                tags: {
                                    any: ['road'],
                                    none: ['road_1', 'road_2', 'road_3', 'road_4', 'road_5', 'road_6', 'road_7'],
                                },
                                elements: 'label.icon',
                                stylers: {
                                    visibility: 'off',
                                },
                            },
                        ],
                    })
                )
                map.addChild(new YMapDefaultFeaturesLayer({}))

                const pin = document.createElement('div')
                pin.className = 'ymap-pin'
                pin.innerHTML =
                    '<span class="ymap-pin__dot"></span><span class="ymap-pin__label">ЯР Стоматология</span>'
                map.addChild(new YMapMarker({ coordinates: coords }, pin))

                map.addChild(new YMapControls({ position: 'right' }).addChild(new YMapZoomControl({})))
                setStatus('ready')
            })
            .catch(() => !cancelled && setStatus('error'))

        return () => {
            cancelled = true
            if (map) map.destroy()
        }
    }, [apiKey, coordsValid, lat, lon, zoom])

    return (
        <div className="map-box">
            <div ref={ref} className="ymap" />
            {status !== 'ready' && (
                <div className="ymap-fallback">
                    {status === 'loading' && <p>Загрузка карты…</p>}
                    {status === 'nokey' && <p>Укажите ключ Яндекс.Карт в .env (YANDEX_MAPS_KEY)</p>}
                    {status === 'error' && <p>Не удалось загрузить карту</p>}
                    {status !== 'loading' && clinic.routeUrl && (
                        <a className="btn outline-w sm" href={clinic.routeUrl} target="_blank" rel="noreferrer">
                            Открыть в Яндекс Картах
                        </a>
                    )}
                </div>
            )}
        </div>
    )
}

import Script from 'next/script'
import { getContent } from '@/lib/storage'
import SiteContentProvider from '@/components/SiteContentProvider'
import App from '@/App'

export const dynamic = 'force-dynamic'

export async function generateMetadata() {
    const content = await getContent()
    return {
        title: content.meta?.title || 'ЯР Стоматология',
        description: content.meta?.description || '',
    }
}

export default async function HomePage() {
    const content = await getContent()

    const runtime = {
        yandexMapsKey:
            process.env.YANDEX_MAPS_KEY ||
            process.env.NEXT_PUBLIC_YANDEX_MAPS_KEY ||
            process.env.VITE_YANDEX_MAPS_KEY ||
            '',
        apiUrl: process.env.API_URL || process.env.NEXT_PUBLIC_API_URL || process.env.VITE_API_URL || '',
    }

    const metrikaId = process.env.YANDEX_METRIKA_ID ?? '114218654'
    const showMetrika = metrikaId && metrikaId !== '0'
    const ymCode = showMetrika
        ? `(function(m,e,t,r,i,k,a){m[i]=m[i]||function(){(m[i].a=m[i].a||[]).push(arguments)};m[i].l=1*new Date();for(var j=0;j<document.scripts.length;j++){if(document.scripts[j].src===r){return;}}k=e.createElement(t),a=e.getElementsByTagName(t)[0],k.async=1,k.src=r,a.parentNode.insertBefore(k,a)})(window,document,'script','https://mc.yandex.ru/metrika/tag.js?id=${metrikaId}','ym');ym(${JSON.stringify(
              metrikaId
          )},'init',{ssr:true,webvisor:true,clickmap:true,ecommerce:'dataLayer',referrer:document.referrer,url:location.href,accurateTrackBounce:true,trackLinks:true});`
        : ''

    return (
        <>
            <SiteContentProvider content={content} runtime={runtime}>
                <App />
            </SiteContentProvider>
            {showMetrika && (
                <>
                    <Script id="yandex-metrika" strategy="afterInteractive" dangerouslySetInnerHTML={{ __html: ymCode }} />
                    <noscript>
                        <div>
                            <img
                                src={`https://mc.yandex.ru/watch/${metrikaId}`}
                                style={{ position: 'absolute', left: '-9999px' }}
                                alt=""
                            />
                        </div>
                    </noscript>
                </>
            )}
        </>
    )
}

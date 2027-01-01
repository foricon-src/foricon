// middleware.js
import { NextResponse } from 'next/server';

const allowedLanguages = [
    'en', 'vi', 'fr', 'it', 'ko', 'ja', 'de', 'nl', 'da', 'pt', 'es', 'ru'
]

const countryToLang = {
    VN: 'vi', FR: 'fr', IT: 'it', KR: 'ko',
    JP: 'ja', DE: 'de', NL: 'nl', DK: 'da',
    PT: 'pt', ES: 'es', RU: 'ru',
}

export async function middleware(req) {
    let { pathname } = req.nextUrl;
    let segments = pathname.split('/');

    if (allowedLanguages.includes(segments[1])) {
        let headers = new Headers(req.headers);
        headers.set('f-lang', segments[1]);
        headers.set('f-pathname', segments.slice(2).join('/'));
        return NextResponse.next({ request: { headers }});
    }
    
    let mappedLang = countryToLang[req.headers.get('x-vercel-ip-country')];
    let lang = allowedLanguages.includes(mappedLang) ? mappedLang : 'en';

    let url = req.nextUrl.clone();
    url.pathname = `/${lang}${pathname}`;
    
    let res = NextResponse.redirect(url);
    res.headers.set('f-lang', lang);
    res.headers.set('f-pathname', pathname.slice(1));
    return res;
}
export const config = {
    matcher: [ '/((?!api|_next/static|_next/image|favicon.ico|.*\\..*).*)' ],
}
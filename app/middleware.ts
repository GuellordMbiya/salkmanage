// import { NextResponse } from 'next/server'
// import type { NextRequest } from 'next/server'

// export function middleware(request: NextRequest) {
//   const token = request.cookies.get('access_token')?.value
//   const { pathname } = request.nextUrl

//   // Pages publiques
//   const publicPaths = ['/login', '/forgot-password', '/reset-password']
//   const isPublicPath = publicPaths.some(path => pathname.startsWith(path))

//   // Si l'utilisateur n'est pas connecté et essaie d'accéder à une page protégée
//   if (!token && !isPublicPath) {
//     const loginUrl = new URL('/login', request.url)
//     loginUrl.searchParams.set('redirect', pathname)
//     return NextResponse.redirect(loginUrl)
//   }

//   // Si l'utilisateur est connecté et essaie d'accéder à une page de connexion
//   if (token && isPublicPath) {
//     return NextResponse.redirect(new URL('/dashboard', request.url))
//   }

//   return NextResponse.next()
// }

// export const config = {
//   matcher: [
//     /*
//      * Match all request paths except for the ones starting with:
//      * - api (API routes)
//      * - _next/static (static files)
//      * - _next/image (image optimization files)
//      * - favicon.ico (favicon file)
//      * - public folder
//      */
//     '/((?!api|_next/static|_next/image|favicon.ico|public).*)',
//   ],
// }
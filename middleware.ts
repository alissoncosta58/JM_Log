import { NextRequest, NextResponse } from 'next/server';

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Protege apenas a rota admin
  if (pathname.startsWith('/admin')) {
    const authHeader = req.headers.get('authorization');

    if (authHeader) {
      try {
        const authValue = authHeader.split(' ')[1];
        // atob é mais seguro no Edge Runtime que Buffer
        const decoded = atob(authValue);
        const [user, pass] = decoded.split(':');

        const adminUser = process.env.ADMIN_USER;
        const adminPass = process.env.ADMIN_PASS;

        if (user === adminUser && pass === adminPass) {
          return NextResponse.next();
        }
      } catch (e) {
        console.error('Erro no decode do auth:', e);
      }
    }

    // Se falhar ou não tiver header, solicita login
    return new NextResponse('Autenticação necessária.', {
      status: 401,
      headers: {
        'WWW-Authenticate': 'Basic realm="Acesso Restrito JM Log"',
      },
    });
  }

  return NextResponse.next();
}

export const config = {
  matcher: '/admin/:path*',
};

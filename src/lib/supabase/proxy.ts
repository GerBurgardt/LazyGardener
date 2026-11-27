import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

type CookieToSet = { name: string; value: string; options: CookieOptions };

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet: CookieToSet[]) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          supabaseResponse = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  // Importante: no poner código entre createServerClient y getClaims.
  const { data } = await supabase.auth.getClaims();
  const hayUsuario = !!data?.claims;
  const ruta = request.nextUrl.pathname;
  const enLogin = ruta.startsWith("/login");

  if (hayUsuario === enLogin) {
    // sin sesión y fuera de /login → a /login; con sesión y en /login → al panel
    const url = request.nextUrl.clone();
    url.pathname = enLogin ? "/" : "/login";
    const redireccion = NextResponse.redirect(url);
    supabaseResponse.cookies.getAll().forEach((c) => redireccion.cookies.set(c));
    for (const h of ["cache-control", "expires", "pragma"]) {
      const valor = supabaseResponse.headers.get(h);
      if (valor) redireccion.headers.set(h, valor);
    }
    return redireccion;
  }

  return supabaseResponse;
}
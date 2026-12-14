// Inicia una sesión SENCE para una clase sincrónica.
//
// GET /api/sence/iniciar?courseId=X&lessonId=Y
//
// Crea el registro en sence_sessions, luego devuelve un HTML con formulario
// auto-submit que redirige al portal SENCE (ClaveÚnica).
// El RetornoURL está configurado en SENCE por curso; no se pasa como parámetro.

import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { buildIniciarForm, buildAutoSubmitHtml, isPending } from '@/lib/sence/client';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const courseId = searchParams.get('courseId');
  const lessonId = searchParams.get('lessonId');

  if (!courseId || !lessonId) {
    return NextResponse.json({ error: 'courseId y lessonId son requeridos' }, { status: 400 });
  }

  // Use SSR client so auth.getUser() reads the session from cookies (works on GET redirects)
  const cookieStore = cookies();
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) { return cookieStore.get(name)?.value },
      },
    }
  );

  const { data: { user }, error: authError } = await supabase.auth.getUser();

  if (authError || !user) {
    const origin = request.nextUrl.origin;
    return NextResponse.redirect(`${origin}/auth/login`);
  }

  // Obtener cod_sence del curso
  const { data: course, error: courseError } = await supabase
    .from('courses')
    .select('id, title, cod_sence, linea_capacitacion')
    .eq('id', courseId)
    .single();

  if (courseError || !course) {
    return NextResponse.json({ error: 'Curso no encontrado' }, { status: 404 });
  }

  if (!course.cod_sence) {
    return NextResponse.json(
      { error: 'Este curso no tiene código SENCE configurado' },
      { status: 422 }
    );
  }

  // Generar ID de sesión único (CodigoCurso) — min 7 chars, SENCE lo devolverá como IdSesionAlumno
  const idSesionAlumno = crypto.randomUUID();
  // Token CSRF: evita que un tercero active la sesión SENCE de otro usuario
  // enviando un IdSesionAlumno ajeno al endpoint /retorno.
  const csrfToken = crypto.randomUUID();

  // Crear registro en sence_sessions
  const { error: insertError } = await supabase.from('sence_sessions').insert({
    id_sesion_alumno: idSesionAlumno,
    user_id:          user.id,
    course_id:        courseId,
    lesson_id:        lessonId,
    cod_sence:        course.cod_sence,
    status:           'initiated',
    csrf_token:       csrfToken,
  });

  if (insertError) {
    console.error('[sence/iniciar] Error creando sesión:', insertError);
    return NextResponse.json({ error: 'Error interno al crear sesión' }, { status: 500 });
  }

  const origin = request.nextUrl.origin;

  // Si las credenciales SENCE aún son placeholder, simular retorno directo (modo dev)
  if (isPending()) {
    const devRetorno = `${origin}/api/sence/retorno?IdSesionAlumno=${idSesionAlumno}&IdSesionSence=DEV_SIMULADO&RunAlumno=00000000-0&FechaHora=${encodeURIComponent(new Date().toISOString())}&ZonaHoraria=America%2FSantiago&csrf_token=${csrfToken}&dev=1`;
    return NextResponse.redirect(devRetorno);
  }

  // Construir formulario auto-submit hacia SENCE
  // El csrf_token se incrusta en la UrlRetoma para que SENCE lo devuelva en el retorno.
  const { url, fields } = buildIniciarForm({
    codSence:    course.cod_sence,
    codigoCurso: idSesionAlumno,
    csrfToken:   csrfToken,
    returnUrl:   `${origin}/api/sence/retorno`,
  });

  const html = buildAutoSubmitHtml(url, fields);

  return new NextResponse(html, {
    status: 200,
    headers: { 'Content-Type': 'text/html; charset=utf-8' },
  });
}

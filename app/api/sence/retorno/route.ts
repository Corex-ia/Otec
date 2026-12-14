// Recibe el retorno de SENCE después de que el alumno autentica con ClaveÚnica.
//
// GET /api/sence/retorno
//   Params que envía SENCE:
//     IdSesionAlumno  — nuestro CodigoCurso (UUID)
//     IdSesionSence   — ID de sesión generado por SENCE (guardar para CerrarSesion)
//     RunAlumno       — RUT validado por SENCE (formato xxxxxxxx-x)
//     FechaHora       — timestamp de inicio (yyyy-mm-dd hh:mm:ss)
//     ZonaHoraria     — timezone
//
// Al procesar, redirige al alumno de vuelta a la clase.

import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;

  const idSesionAlumno = searchParams.get('IdSesionAlumno');
  const idSesionSence  = searchParams.get('IdSesionSence');
  const runAlumno      = searchParams.get('RunAlumno');
  const fechaHora      = searchParams.get('FechaHora');
  const zonaHoraria    = searchParams.get('ZonaHoraria');
  const errorCode      = searchParams.get('CodError') ?? searchParams.get('Codigo');
  // Token CSRF generado en /api/sence/iniciar e incrustado en la UrlRetoma.
  // Previene que un tercero active la sesión SENCE de otro usuario enviando
  // un IdSesionAlumno ajeno (fraude normativo / suplantación de asistencia).
  const csrfToken      = searchParams.get('csrf_token');

  if (!idSesionAlumno) {
    return NextResponse.redirect(`${origin}/aula-virtual?sence_error=missing_session`);
  }

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );

  // Buscar sesión por IdSesionAlumno
  const { data: session, error: fetchError } = await supabase
    .from('sence_sessions')
    .select('*')
    .eq('id_sesion_alumno', idSesionAlumno)
    .single();

  if (fetchError || !session) {
    console.error('[sence/retorno] Sesión no encontrada:', idSesionAlumno);
    return NextResponse.redirect(`${origin}/aula-virtual?sence_error=session_not_found`);
  }

  // Validación CSRF: el token recibido debe coincidir con el guardado al iniciar.
  // Si la sesión tiene csrf_token registrado y el recibido no coincide → 403.
  // (Sesiones legacy sin csrf_token en DB se permiten para retrocompatibilidad.)
  if (session.csrf_token && session.csrf_token !== csrfToken) {
    console.error('[sence/retorno] CSRF token inválido para sesión:', idSesionAlumno);
    return new NextResponse('Forbidden: invalid CSRF token', { status: 403 });
  }

  // Si SENCE devolvió error
  if (errorCode && !idSesionSence) {
    await supabase
      .from('sence_sessions')
      .update({ status: 'error', error_code: errorCode })
      .eq('id_sesion_alumno', idSesionAlumno);

    return NextResponse.redirect(
      `${origin}/aula-virtual/cursos/${session.course_id}?sence_error=${errorCode}`
    );
  }

  // Actualizar sesión con datos de SENCE
  await supabase
    .from('sence_sessions')
    .update({
      id_sesion_sence:   idSesionSence,
      run_alumno:        runAlumno,
      fecha_hora_inicio: fechaHora ? new Date(fechaHora).toISOString() : new Date().toISOString(),
      zona_horaria:      zonaHoraria,
      status:            'active',
    })
    .eq('id_sesion_alumno', idSesionAlumno);

  // Redirigir al curso con la sesión activa para que auto-ingrese a la clase
  const retornoUrl = new URL(`${origin}/aula-virtual/cursos/${session.course_id}`);
  retornoUrl.searchParams.set('sence_session', session.id);
  retornoUrl.searchParams.set('lesson_id', session.lesson_id);

  return NextResponse.redirect(retornoUrl.toString());
}

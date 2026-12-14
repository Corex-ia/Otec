-- Agrega columna csrf_token a sence_sessions para prevenir fraude normativo.
-- El token se genera en /api/sence/iniciar y se valida en /api/sence/retorno,
-- impidiendo que un tercero active la sesión SENCE de otro usuario enviando
-- un IdSesionAlumno ajeno al endpoint GET público.
ALTER TABLE sence_sessions ADD COLUMN IF NOT EXISTS csrf_token TEXT;

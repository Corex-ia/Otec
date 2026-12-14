CREATE TABLE IF NOT EXISTS contact_requests (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  nombre TEXT NOT NULL,
  empresa TEXT,
  telefono TEXT,
  email TEXT NOT NULL,
  modalidad TEXT,
  mensaje TEXT,
  tipo TEXT DEFAULT 'contacto',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Permitir inserts sin autenticación (formulario público)
ALTER TABLE contact_requests ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can insert contact requests"
  ON contact_requests
  FOR INSERT
  WITH CHECK (true);

-- CORUM — Aviso con cuestionario (diciembre 2026). Correr en el SQL Editor. Se puede repetir.
-- El aviso puede vincular un cuestionario: el cantante ve "Responder cuestionario".
ALTER TABLE public.avisos ADD COLUMN IF NOT EXISTS cuestionario_id uuid REFERENCES public.cuestionarios(id) ON DELETE SET NULL;
CREATE INDEX IF NOT EXISTS avisos_cuestionario_idx ON public.avisos (cuestionario_id);
NOTIFY pgrst, 'reload schema';

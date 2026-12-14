-- CORUM — Aparato de cada registro de notificaciones (diciembre 2026). Correr en el SQL Editor. Se puede repetir.
-- La app anota qué aparato es (iPhone, Android, Windows…) y cuándo se abrió por última vez;
-- el historial de notificaciones muestra el resultado por aparato.
ALTER TABLE public.push_suscripciones ADD COLUMN IF NOT EXISTS dispositivo text;
ALTER TABLE public.push_suscripciones ADD COLUMN IF NOT EXISTS visto_en timestamptz;
ALTER TABLE public.notificaciones_destinos ADD COLUMN IF NOT EXISTS detalle jsonb;
NOTIFY pgrst, 'reload schema';

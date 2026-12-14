-- ═══════════════════════════════════════════════════════════════════
-- CORUM — Historial de notificaciones (diciembre 2026)
-- Ejecutar en: supabase.com → tu proyecto → SQL Editor. Se puede repetir sin problema.
-- Después, actualizar la función enviar-notificaciones (supabase/functions/enviar-notificaciones/index.ts).
--
-- La función anota cada envío: a quiénes, a cuántos dispositivos, cuántos fallaron
-- o estaban vencidos. Cuando alguien toca la notificación, la app marca "la abrió".
-- Solo directores y admins del coro ven el historial. Se conserva 12 meses.
-- ═══════════════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS public.notificaciones_envios (
  id              uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  coro_id         uuid,                      -- null en proyectos de un solo coro
  creado_en       timestamptz NOT NULL DEFAULT now(),
  titulo          text        NOT NULL,
  cuerpo          text,
  url             text,
  perfil_destino  uuid,                      -- si fue para una sola persona (ej. reporte de temporada)
  origen          text,                      -- app, ejercicio…
  personas        integer     NOT NULL DEFAULT 0,
  dispositivos    integer     NOT NULL DEFAULT 0,
  enviadas        integer     NOT NULL DEFAULT 0,
  fallidas        integer     NOT NULL DEFAULT 0,
  vencidas        integer     NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS notificaciones_envios_coro_idx ON public.notificaciones_envios (coro_id, creado_en DESC);

-- Una fila por persona y envío
CREATE TABLE IF NOT EXISTS public.notificaciones_destinos (
  envio_id      uuid        NOT NULL REFERENCES public.notificaciones_envios (id) ON DELETE CASCADE,
  perfil_id     uuid        NOT NULL,
  dispositivos  integer     NOT NULL DEFAULT 0,
  enviadas      integer     NOT NULL DEFAULT 0,
  fallidas      integer     NOT NULL DEFAULT 0,
  vencidas      integer     NOT NULL DEFAULT 0,
  abierta_en    timestamptz,
  PRIMARY KEY (envio_id, perfil_id)
);

ALTER TABLE public.notificaciones_envios   ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notificaciones_destinos ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.notificaciones_envios, public.notificaciones_destinos FROM anon;
GRANT SELECT ON public.notificaciones_envios, public.notificaciones_destinos TO authenticated;
GRANT ALL ON public.notificaciones_envios, public.notificaciones_destinos TO service_role;

-- Lectura: solo directores y admins del coro (escribe la función, con service_role)
DROP POLICY IF EXISTS notificaciones_envios_select ON public.notificaciones_envios;
CREATE POLICY notificaciones_envios_select ON public.notificaciones_envios FOR SELECT TO authenticated
USING (public.soy_director_de(coro_id));

DROP POLICY IF EXISTS notificaciones_destinos_select ON public.notificaciones_destinos;
CREATE POLICY notificaciones_destinos_select ON public.notificaciones_destinos FOR SELECT TO authenticated
USING (EXISTS (SELECT 1 FROM public.notificaciones_envios e WHERE e.id = envio_id AND public.soy_director_de(e.coro_id)));

-- "La abrió": cada persona marca solo lo suyo
CREATE OR REPLACE FUNCTION public.marcar_notificacion_abierta(p_envio uuid)
RETURNS void
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  UPDATE public.notificaciones_destinos
     SET abierta_en = now()
   WHERE envio_id = p_envio AND perfil_id = auth.uid() AND abierta_en IS NULL;
$$;
REVOKE ALL ON FUNCTION public.marcar_notificacion_abierta(uuid) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.marcar_notificacion_abierta(uuid) TO authenticated;

-- Limpieza: se borra lo de más de 12 meses (si el proyecto tiene pg_cron)
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_extension WHERE extname = 'pg_cron') THEN
    PERFORM cron.schedule('limpiar-historial-notificaciones', '30 4 1 * *',
      $c$ DELETE FROM public.notificaciones_envios WHERE creado_en < now() - interval '12 months' $c$);
  END IF;
END $$;

NOTIFY pgrst, 'reload schema';

-- ═══════════════════════════════════════════════════════════════════
-- CORUM — Estado de la app: normal, receso o mantenimiento (diciembre 2026)
-- Varios coros por base (Producción 1 y coral-voces-02). Se puede repetir.
--
-- Una fila por coro. La cambia la dirección en Admin → Estado de la app.
-- Durante el receso no se crean los ensayos automáticos de la semana
-- (los que ya estaban creados se ocultan desde la app al pasar a receso).
-- ═══════════════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS public.estado_app (
  coro_id                uuid        PRIMARY KEY REFERENCES public.coros (id) ON DELETE CASCADE,
  modo                   text        NOT NULL DEFAULT 'normal' CHECK (modo IN ('normal', 'receso', 'mantenimiento')),
  titulo_receso          text,
  mensaje_receso         text,
  mensaje_mantenimiento  text,
  regreso                date,                       -- el receso termina solo ese día
  desde                  date,                       -- cuándo empezó el receso (para el desafío)
  secciones              text[]      NOT NULL DEFAULT ARRAY['entrenamiento'],
  desafio_dias           integer     CHECK (desafio_dias IS NULL OR desafio_dias BETWEEN 1 AND 90),
  actualizado_en         timestamptz NOT NULL DEFAULT now(),
  actualizado_por        uuid
);

ALTER TABLE public.estado_app ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.estado_app FROM anon;
GRANT SELECT, INSERT, UPDATE ON public.estado_app TO authenticated;
GRANT ALL ON public.estado_app TO service_role;

-- La ve cualquiera con perfil en ese coro (también pendientes: así ven el mantenimiento)
DROP POLICY IF EXISTS estado_app_select ON public.estado_app;
CREATE POLICY estado_app_select ON public.estado_app FOR SELECT TO authenticated
USING (EXISTS (SELECT 1 FROM public.perfiles p WHERE p.id = auth.uid() AND p.coro_id = estado_app.coro_id));

-- La cambian solo admin y director de ese coro
DROP POLICY IF EXISTS estado_app_insert ON public.estado_app;
CREATE POLICY estado_app_insert ON public.estado_app FOR INSERT TO authenticated
WITH CHECK (public.soy_director_de(coro_id));

DROP POLICY IF EXISTS estado_app_update ON public.estado_app;
CREATE POLICY estado_app_update ON public.estado_app FOR UPDATE TO authenticated
USING (public.soy_director_de(coro_id)) WITH CHECK (public.soy_director_de(coro_id));

-- En receso no se crean ensayos automáticos (los que van antes de la fecha de regreso)
CREATE OR REPLACE FUNCTION public.eventos_frenar_en_receso()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NEW.automatico AND EXISTS (
    SELECT 1 FROM public.estado_app e
    WHERE e.coro_id = NEW.coro_id AND e.modo = 'receso'
      AND (e.regreso IS NULL OR (NEW.fecha_inicio AT TIME ZONE 'America/Argentina/Buenos_Aires')::date < e.regreso)
  ) THEN
    RETURN NULL;   -- no se guarda
  END IF;
  RETURN NEW;
END $$;

DROP TRIGGER IF EXISTS eventos_frenar_en_receso ON public.eventos;
CREATE TRIGGER eventos_frenar_en_receso BEFORE INSERT ON public.eventos
  FOR EACH ROW EXECUTE FUNCTION public.eventos_frenar_en_receso();

NOTIFY pgrst, 'reload schema';

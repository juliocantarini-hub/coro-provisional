-- ═══════════════════════════════════════════════════════════════════
-- CORUM — Cuestionarios (diciembre 2026)
-- Ejecutar en: supabase.com → tu proyecto → SQL Editor (una vez por proyecto).
-- Se puede ejecutar más de una vez sin problema.
--
-- Un cuestionario tiene varias preguntas (texto libre, escala 1 a 5, una opción,
-- varias opciones, obras del repertorio, sí/no). NO es anónimo.
-- Cada cantante guarda sus respuestas (puede dejarlas a medias y seguir después)
-- y ve solo las suyas. Directores y admins del coro ven todas.
-- ═══════════════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS public.cuestionarios (
  id             uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  coro_id        uuid        NOT NULL,
  titulo         text        NOT NULL,
  descripcion    text,
  mensaje_final  text,
  estado         text        NOT NULL DEFAULT 'borrador' CHECK (estado IN ('borrador', 'abierto', 'cerrado')),
  creado_en      timestamptz NOT NULL DEFAULT now(),
  publicado_en   timestamptz
);
CREATE INDEX IF NOT EXISTS cuestionarios_coro_idx ON public.cuestionarios (coro_id);

-- La versión propia del Balance de cada coro (queda siempre en borrador: no la ve ningún cantante)
ALTER TABLE public.cuestionarios ADD COLUMN IF NOT EXISTS es_plantilla boolean NOT NULL DEFAULT false;

CREATE TABLE IF NOT EXISTS public.cuestionario_preguntas (
  id               uuid    PRIMARY KEY DEFAULT gen_random_uuid(),
  cuestionario_id  uuid    NOT NULL REFERENCES public.cuestionarios (id) ON DELETE CASCADE,
  orden            integer NOT NULL DEFAULT 0,
  tipo             text    NOT NULL CHECK (tipo IN ('texto', 'escala', 'opcion', 'multiple', 'obras', 'sino')),
  texto            text    NOT NULL,
  ayuda            text,
  opciones         jsonb   NOT NULL DEFAULT '[]'::jsonb,
  obligatoria      boolean NOT NULL DEFAULT false
);
CREATE INDEX IF NOT EXISTS cuestionario_preguntas_cuest_idx ON public.cuestionario_preguntas (cuestionario_id);

-- Una fila por cantante y cuestionario. respuestas = { "<id de pregunta>": valor }
--   texto → "…"   escala → 1..5   opcion / sino → "…"   multiple / obras → ["…", "…"]
CREATE TABLE IF NOT EXISTS public.cuestionario_respuestas (
  id               uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  cuestionario_id  uuid        NOT NULL REFERENCES public.cuestionarios (id) ON DELETE CASCADE,
  coro_id          uuid        NOT NULL,
  perfil_id        uuid        NOT NULL,
  respuestas       jsonb       NOT NULL DEFAULT '{}'::jsonb,
  enviado_en       timestamptz,
  actualizado_en   timestamptz NOT NULL DEFAULT now(),
  UNIQUE (cuestionario_id, perfil_id)
);
CREATE INDEX IF NOT EXISTS cuestionario_respuestas_cuest_idx ON public.cuestionario_respuestas (cuestionario_id);

ALTER TABLE public.cuestionarios           ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cuestionario_preguntas  ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cuestionario_respuestas ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public.cuestionarios, public.cuestionario_preguntas, public.cuestionario_respuestas FROM anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.cuestionarios, public.cuestionario_preguntas, public.cuestionario_respuestas TO authenticated;

-- ─── cuestionarios ─────────────────────────────────────────────────
-- Integrantes activos del coro ven los publicados; directores ven también los borradores
DROP POLICY IF EXISTS cuestionarios_select ON public.cuestionarios;
CREATE POLICY cuestionarios_select ON public.cuestionarios FOR SELECT TO authenticated
USING (
  public.soy_director_de(coro_id)
  OR (estado <> 'borrador' AND coro_id IN (SELECT public.mis_coros_activos()))
);

DROP POLICY IF EXISTS cuestionarios_director ON public.cuestionarios;
CREATE POLICY cuestionarios_director ON public.cuestionarios FOR ALL TO authenticated
USING (public.soy_director_de(coro_id))
WITH CHECK (public.soy_director_de(coro_id));

-- ─── preguntas (heredan del cuestionario) ──────────────────────────
DROP POLICY IF EXISTS cuestionario_preguntas_select ON public.cuestionario_preguntas;
CREATE POLICY cuestionario_preguntas_select ON public.cuestionario_preguntas FOR SELECT TO authenticated
-- (la consulta a cuestionarios ya pasa por su RLS: si no ves el cuestionario, no ves sus preguntas)
USING (EXISTS (SELECT 1 FROM public.cuestionarios c WHERE c.id = cuestionario_id));

DROP POLICY IF EXISTS cuestionario_preguntas_director ON public.cuestionario_preguntas;
CREATE POLICY cuestionario_preguntas_director ON public.cuestionario_preguntas FOR ALL TO authenticated
USING (EXISTS (SELECT 1 FROM public.cuestionarios c WHERE c.id = cuestionario_id AND public.soy_director_de(c.coro_id)))
WITH CHECK (EXISTS (SELECT 1 FROM public.cuestionarios c WHERE c.id = cuestionario_id AND public.soy_director_de(c.coro_id)));

-- ─── respuestas ────────────────────────────────────────────────────
-- Cada cantante ve solo las suyas; directores del coro ven todas
DROP POLICY IF EXISTS cuestionario_respuestas_select ON public.cuestionario_respuestas;
CREATE POLICY cuestionario_respuestas_select ON public.cuestionario_respuestas FOR SELECT TO authenticated
USING (perfil_id = auth.uid() OR public.soy_director_de(coro_id));

-- Responder: solo lo propio, en un coro donde está activo y mientras el cuestionario esté abierto
DROP POLICY IF EXISTS cuestionario_respuestas_insert ON public.cuestionario_respuestas;
CREATE POLICY cuestionario_respuestas_insert ON public.cuestionario_respuestas FOR INSERT TO authenticated
WITH CHECK (
  perfil_id = auth.uid()
  AND coro_id IN (SELECT public.mis_coros_activos())
  AND EXISTS (SELECT 1 FROM public.cuestionarios c
              WHERE c.id = cuestionario_id AND c.coro_id = cuestionario_respuestas.coro_id AND c.estado = 'abierto')
);

DROP POLICY IF EXISTS cuestionario_respuestas_update ON public.cuestionario_respuestas;
CREATE POLICY cuestionario_respuestas_update ON public.cuestionario_respuestas FOR UPDATE TO authenticated
USING (perfil_id = auth.uid())
WITH CHECK (
  perfil_id = auth.uid()
  AND EXISTS (SELECT 1 FROM public.cuestionarios c
              WHERE c.id = cuestionario_id AND c.coro_id = cuestionario_respuestas.coro_id AND c.estado = 'abierto')
);

DROP POLICY IF EXISTS cuestionario_respuestas_delete ON public.cuestionario_respuestas;
CREATE POLICY cuestionario_respuestas_delete ON public.cuestionario_respuestas FOR DELETE TO authenticated
USING (public.soy_director_de(coro_id));

NOTIFY pgrst, 'reload schema';

-- ─── Estado "prueba" (dic 2026): visible y respondible solo por la dirección ───
ALTER TABLE public.cuestionarios DROP CONSTRAINT IF EXISTS cuestionarios_estado_check;
ALTER TABLE public.cuestionarios ADD CONSTRAINT cuestionarios_estado_check
  CHECK (estado IN ('borrador', 'prueba', 'abierto', 'cerrado'));

-- Los cantantes ven solo los abiertos y cerrados (ni borradores ni pruebas)
DROP POLICY IF EXISTS cuestionarios_select ON public.cuestionarios;
CREATE POLICY cuestionarios_select ON public.cuestionarios FOR SELECT TO authenticated
USING (
  public.soy_director_de(coro_id)
  OR (estado IN ('abierto', 'cerrado') AND coro_id IN (SELECT public.mis_coros_activos()))
);

-- Responder: abierto para todos; en prueba, solo directores y admins
DROP POLICY IF EXISTS cuestionario_respuestas_insert ON public.cuestionario_respuestas;
CREATE POLICY cuestionario_respuestas_insert ON public.cuestionario_respuestas FOR INSERT TO authenticated
WITH CHECK (
  perfil_id = auth.uid()
  AND coro_id IN (SELECT public.mis_coros_activos())
  AND EXISTS (SELECT 1 FROM public.cuestionarios c
              WHERE c.id = cuestionario_id AND c.coro_id = cuestionario_respuestas.coro_id
                AND (c.estado = 'abierto' OR (c.estado = 'prueba' AND public.soy_director_de(c.coro_id))))
);

DROP POLICY IF EXISTS cuestionario_respuestas_update ON public.cuestionario_respuestas;
CREATE POLICY cuestionario_respuestas_update ON public.cuestionario_respuestas FOR UPDATE TO authenticated
USING (perfil_id = auth.uid())
WITH CHECK (
  perfil_id = auth.uid()
  AND EXISTS (SELECT 1 FROM public.cuestionarios c
              WHERE c.id = cuestionario_id AND c.coro_id = cuestionario_respuestas.coro_id
                AND (c.estado = 'abierto' OR (c.estado = 'prueba' AND public.soy_director_de(c.coro_id))))
);

NOTIFY pgrst, 'reload schema';

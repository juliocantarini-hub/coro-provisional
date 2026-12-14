-- ═══════════════════════════════════════════════════════════════════
-- CORUM — Cuestionarios: estado "prueba" (diciembre 2026)
-- Ejecutar en: supabase.com → tu proyecto → SQL Editor. Se puede repetir sin problema.
-- (Ya incluido en supabase/cuestionarios.sql.)
--
-- "Probar en mi perfil": el cuestionario aparece en la vista Cantante SOLO para
-- directores y admins del coro, que pueden responderlo para ver cómo queda.
-- Los cantantes no lo ven ni reciben notificación. Al enviarlo de verdad,
-- las respuestas de prueba se borran.
-- ═══════════════════════════════════════════════════════════════════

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

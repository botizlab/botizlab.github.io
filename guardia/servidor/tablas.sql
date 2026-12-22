-- ============================================================================
-- My Clinic: progreso, ranking, pacientes propios y entrar con el usuario.
--
-- Se pega entero en el editor SQL de Supabase. Se puede ejecutar dos veces sin
-- romper nada. Solo añade cosas que empiezan por guardia_: no toca ninguna
-- tabla de GymSpeak ni del Runner.
--
-- Nadie lee ni escribe estas tablas directamente. Todo pasa por las funciones
-- de abajo, que miran auth.uid() y devuelven solo lo de cada cual.
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.guardia_partidas (
  user_id      UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  progreso     JSONB NOT NULL,
  reputacion   INT NOT NULL DEFAULT 0 CHECK (reputacion >= 0),
  actualizado  TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS guardia_partidas_top_idx ON public.guardia_partidas (reputacion DESC);

-- Los pacientes y el avatar de una cuenta concreta
CREATE TABLE IF NOT EXISTS public.guardia_paquetes (
  user_id  UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  paquete  JSONB NOT NULL
);

-- Las cuentas del mismo grupo se ven entre ellas. A las ocultas no las ve nadie
ALTER TABLE public.guardia_paquetes ADD COLUMN IF NOT EXISTS grupo TEXT;
ALTER TABLE public.guardia_paquetes ADD COLUMN IF NOT EXISTS oculto BOOLEAN NOT NULL DEFAULT false;

-- Contraseñas falladas, para frenar a quien pruebe muchas seguidas
CREATE TABLE IF NOT EXISTS public.guardia_intentos (
  usuario  TEXT NOT NULL,
  cuando   TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS guardia_intentos_idx ON public.guardia_intentos (usuario, cuando);

ALTER TABLE public.guardia_partidas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.guardia_paquetes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.guardia_intentos ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.guardia_partidas, public.guardia_paquetes, public.guardia_intentos FROM PUBLIC, anon, authenticated;

-- ─── Entrar con el usuario ──────────────────────────────────────────────────
-- Supabase solo sabe entrar con el correo. Esta función lo devuelve, pero
-- ÚNICAMENTE a quien ya trae la contraseña correcta: si no, cualquiera podría
-- sacar el correo de otra persona sabiendo su usuario. La sesión la abre
-- después Supabase, como siempre.
CREATE OR REPLACE FUNCTION public.guardia_correo(p_usuario TEXT, p_clave TEXT)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_usuario TEXT := lower(ltrim(trim(coalesce(p_usuario, '')), '@'));
  v_correo  TEXT;
BEGIN
  IF v_usuario = '' OR length(v_usuario) > 60 OR length(coalesce(p_clave, '')) NOT BETWEEN 1 AND 200 THEN
    RETURN '{}'::jsonb;
  END IF;

  -- De uno en uno por usuario: si no, mil intentos a la vez se saltarían el límite
  PERFORM pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtext('guardia:' || v_usuario));
  DELETE FROM public.guardia_intentos WHERE cuando < now() - interval '15 minutes';
  IF (SELECT count(*) FROM public.guardia_intentos WHERE usuario = v_usuario) >= 8 THEN
    RETURN '{"espera": true}'::jsonb;
  END IF;

  SELECT u.email INTO v_correo
  FROM public.profiles p
  JOIN auth.users u ON u.id = p.id
  WHERE lower(p.username) = v_usuario
    AND u.encrypted_password <> ''
    AND extensions.crypt(p_clave, u.encrypted_password) = u.encrypted_password
  LIMIT 1;

  IF v_correo IS NULL THEN
    -- Si el usuario no existe se tarda lo mismo, para no delatarlo
    IF NOT EXISTS (SELECT 1 FROM public.profiles WHERE lower(username) = v_usuario) THEN
      PERFORM extensions.crypt(p_clave, extensions.gen_salt('bf', 10));
    END IF;
    INSERT INTO public.guardia_intentos (usuario) VALUES (v_usuario);
    RETURN '{}'::jsonb;
  END IF;

  DELETE FROM public.guardia_intentos WHERE usuario = v_usuario;
  RETURN jsonb_build_object('correo', v_correo);
END;
$$;

-- ─── Crear una cuenta sin correo ────────────────────────────────────────────
-- Solo usuario y contraseña. Supabase exige un correo por cuenta, así que se le
-- pone uno inventado: .example no existe ni puede existir, y nunca sale nada
-- hacia ahí. El perfil lo crea handle_new_user, como en cualquier registro.
CREATE OR REPLACE FUNCTION public.guardia_registrar(p_usuario TEXT, p_clave TEXT)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_usuario TEXT := lower(ltrim(trim(coalesce(p_usuario, '')), '@'));
  v_cabeceras JSONB := coalesce(nullif(current_setting('request.headers', true), ''), '{}')::jsonb;
  v_origen  TEXT := 'alta:' || md5(coalesce(v_cabeceras->>'cf-connecting-ip', split_part(v_cabeceras->>'x-forwarded-for', ',', 1), ''));
  v_id      UUID := gen_random_uuid();
  v_correo  TEXT := 'u-' || replace(v_id::text, '-', '') || '@guardia.example';
BEGIN
  IF v_usuario !~ '^[a-z0-9_.]{3,24}$' THEN RETURN '{"error": "usuario"}'::jsonb; END IF;
  -- bcrypt no mira más allá de 72 bytes
  IF length(coalesce(p_clave, '')) < 6 OR octet_length(p_clave) > 72 THEN RETURN '{"error": "clave"}'::jsonb; END IF;

  -- De una en una, para que nadie cree cuentas a miles
  PERFORM pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtext('guardia:altas'));
  DELETE FROM public.guardia_intentos WHERE cuando < now() - interval '15 minutes';
  IF (SELECT count(*) FROM public.guardia_intentos WHERE usuario = v_origen) >= 8
    OR (SELECT count(*) FROM public.guardia_intentos WHERE usuario LIKE 'alta:%') >= 80 THEN
    RETURN '{"error": "espera"}'::jsonb;
  END IF;
  IF EXISTS (SELECT 1 FROM public.profiles WHERE lower(username) = v_usuario) THEN RETURN '{"error": "cogido"}'::jsonb; END IF;

  INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
    confirmation_token, recovery_token, email_change_token_new, email_change,
    raw_app_meta_data, raw_user_meta_data, created_at, updated_at)
  VALUES ('00000000-0000-0000-0000-000000000000', v_id, 'authenticated', 'authenticated', v_correo,
    extensions.crypt(p_clave, extensions.gen_salt('bf', 10)), now(), '', '', '', '',
    '{"provider": "email", "providers": ["email"]}', jsonb_build_object('username', v_usuario), now(), now());
  INSERT INTO auth.identities (provider_id, user_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
  VALUES (v_id::text, v_id, jsonb_build_object('sub', v_id, 'email', v_correo, 'email_verified', true, 'phone_verified', false), 'email', now(), now(), now());
  INSERT INTO public.guardia_intentos (usuario) VALUES (v_origen);
  RETURN '{"hecho": true}'::jsonb;
EXCEPTION WHEN unique_violation THEN
  RETURN '{"error": "cogido"}'::jsonb;      -- alguien lo ha cogido en ese mismo instante
END;
$$;

-- ─── Compañeras y amistades ─────────────────────────────────────────────────
-- Las compañeras son las del mismo grupo, menos las ocultas. Las amistades se
-- piden con el usuario y no valen hasta que la otra persona acepta.
CREATE TABLE IF NOT EXISTS public.guardia_amistades (
  de        UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  para      UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  aceptada  BOOLEAN NOT NULL DEFAULT false,
  creada    TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (de, para),
  CHECK (de <> para)
);
CREATE INDEX IF NOT EXISTS guardia_amistades_para_idx ON public.guardia_amistades (para);

-- Las cartas. `clave` es para las que pone el juego, como la de bienvenida
CREATE TABLE IF NOT EXISTS public.guardia_cartas (
  id      BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  de      UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  para    UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  texto   TEXT NOT NULL CHECK (length(texto) BETWEEN 1 AND 1000),
  clave   TEXT,
  creada  TIMESTAMPTZ NOT NULL DEFAULT now(),
  leida   TIMESTAMPTZ,
  UNIQUE (para, clave)
);
CREATE INDEX IF NOT EXISTS guardia_cartas_para_idx ON public.guardia_cartas (para, creada DESC);
CREATE INDEX IF NOT EXISTS guardia_cartas_de_idx ON public.guardia_cartas (de, creada DESC);

ALTER TABLE public.guardia_amistades ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.guardia_cartas ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.guardia_amistades, public.guardia_cartas FROM PUBLIC, anon, authenticated;

-- El nombre que se enseña de alguien. De uso interno
CREATE OR REPLACE FUNCTION public.guardia_nombre(p_id UUID)
RETURNS TEXT LANGUAGE sql SECURITY DEFINER SET search_path = '' STABLE
AS $$
  SELECT left(coalesce(nullif(trim(display_name), ''), username, 'Sin nombre'), 24) FROM public.profiles WHERE id = p_id;
$$;

-- ¿A quién ve esta persona? De uso interno
CREATE OR REPLACE FUNCTION public.guardia_conocidas(p_yo UUID)
RETURNS TABLE (id UUID, amistad BOOLEAN) LANGUAGE sql SECURITY DEFINER SET search_path = '' STABLE
AS $$
  SELECT x.id, bool_and(x.amistad) FROM (
    SELECT otra.user_id AS id, false AS amistad
    FROM public.guardia_paquetes yo
    JOIN public.guardia_paquetes otra ON otra.grupo = yo.grupo AND otra.user_id <> yo.user_id AND NOT otra.oculto
    WHERE yo.user_id = p_yo
    UNION ALL
    SELECT CASE WHEN a.de = p_yo THEN a.para ELSE a.de END, true
    FROM public.guardia_amistades a
    WHERE a.aceptada AND p_yo IN (a.de, a.para)
  ) x GROUP BY x.id;
$$;

-- Se puede escribir a quien se ve y, dentro del grupo, contestar a quien ha
-- escrito antes aunque no salga en la lista. De uso interno
CREATE OR REPLACE FUNCTION public.guardia_puede_escribir(p_yo UUID, p_para UUID)
RETURNS BOOLEAN LANGUAGE sql SECURITY DEFINER SET search_path = '' STABLE
AS $$
  SELECT EXISTS (SELECT 1 FROM public.guardia_conocidas(p_yo) c WHERE c.id = p_para)
      OR EXISTS (SELECT 1 FROM public.guardia_paquetes a
                 JOIN public.guardia_paquetes b ON b.grupo = a.grupo
                 JOIN public.guardia_cartas c ON c.de = b.user_id AND c.para = a.user_id
                 WHERE a.user_id = p_yo AND b.user_id = p_para);
$$;

-- ─── Quien apoya el juego ───────────────────────────────────────────────────
-- Los apunta la función servidor/apoyo.ts cuando Stripe avisa de un pago. Aquí
-- no hay nombres ni tarjetas: solo el número del pago, la cuenta y la cantidad.
CREATE TABLE IF NOT EXISTS public.guardia_apoyos (
  pago      TEXT PRIMARY KEY,
  user_id   UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  centimos  INT NOT NULL CHECK (centimos > 0),
  creado    TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS guardia_apoyos_user_idx ON public.guardia_apoyos (user_id);
ALTER TABLE public.guardia_apoyos ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.guardia_apoyos FROM PUBLIC, anon, authenticated;

-- ¿Ha puesto al menos un euro? De uso interno
CREATE OR REPLACE FUNCTION public.guardia_apoya(p_id UUID)
RETURNS BOOLEAN LANGUAGE sql SECURITY DEFINER SET search_path = '' STABLE
AS $$
  SELECT coalesce(sum(centimos), 0) >= 100 FROM public.guardia_apoyos WHERE user_id = p_id;
$$;

-- Solo la puede llamar el servidor. El mismo pago dos veces cuenta una
CREATE OR REPLACE FUNCTION public.guardia_apuntar_apoyo(p_pago TEXT, p_usuario UUID, p_centimos INT)
RETURNS VOID LANGUAGE sql SECURITY DEFINER SET search_path = ''
AS $$
  INSERT INTO public.guardia_apoyos (pago, user_id, centimos)
  VALUES (p_pago, (SELECT id FROM auth.users WHERE id = p_usuario), p_centimos)
  ON CONFLICT (pago) DO NOTHING;
$$;

-- ─── El perfil ──────────────────────────────────────────────────────────────
-- Un número del progreso, o cero si no lo es. De uso interno
CREATE OR REPLACE FUNCTION public.guardia_numero(p_valor JSONB, p_tope INT)
RETURNS INT LANGUAGE sql SET search_path = '' IMMUTABLE
AS $$
  SELECT CASE WHEN jsonb_typeof(p_valor) = 'number' THEN floor(least(greatest((p_valor #>> '{}')::numeric, 0), p_tope))::int ELSE 0 END;
$$;

-- Lo que se enseña de alguien: nombre, dibujo, puntos, medallas y cuántos
-- pacientes lleva. Ni cuáles, que estropearía la sorpresa, ni cuándo ha jugado.
-- De uso interno
CREATE OR REPLACE FUNCTION public.guardia_ficha(p_id UUID)
RETURNS JSONB LANGUAGE sql SECURITY DEFINER SET search_path = '' STABLE
AS $$
  SELECT jsonb_build_object(
    'nombre',     public.guardia_nombre(p_id),
    'medico',     coalesce(nullif(g.progreso->'medico', 'null'::jsonb), q.paquete->'medico'),
    'reputacion', coalesce(g.reputacion, 0),
    'resueltos',  CASE WHEN jsonb_typeof(g.progreso->'resueltos') = 'array' THEN jsonb_array_length(g.progreso->'resueltos') ELSE 0 END,
    'media',      CASE WHEN jsonb_typeof(g.progreso->'resueltos') = 'array' AND jsonb_typeof(g.progreso->'mejores') = 'object' THEN
                    (SELECT coalesce(round(avg(public.guardia_numero(g.progreso->'mejores'->r.id, 1000))), 0)::int
                     FROM (SELECT x.id FROM jsonb_array_elements_text(g.progreso->'resueltos') x(id) LIMIT 400) r) ELSE 0 END,
    'racha',      public.guardia_numero(g.progreso->'mejorRacha', 9999),
    'rango',      public.guardia_numero(g.progreso->'rango', 20),
    'medallas',   CASE WHEN jsonb_typeof(g.progreso->'medallas') = 'array' AND jsonb_array_length(g.progreso->'medallas') <= 40 THEN g.progreso->'medallas' ELSE '[]'::jsonb END,
    'titulo',     left(g.progreso->>'titulo', 20),
    'apoyo',      public.guardia_apoya(p_id)
  )
  FROM (SELECT 1) uno
  LEFT JOIN public.guardia_paquetes q ON q.user_id = p_id
  LEFT JOIN public.guardia_partidas g ON g.user_id = p_id;
$$;

CREATE OR REPLACE FUNCTION public.guardia_companeras()
RETURNS JSONB
LANGUAGE sql
SECURITY DEFINER
SET search_path = ''
STABLE
AS $$
  SELECT coalesce(jsonb_agg(public.guardia_ficha(c.id) || jsonb_build_object('id', c.id, 'amistad', c.amistad)
    ORDER BY c.amistad, public.guardia_nombre(c.id)), '[]'::jsonb)
  FROM public.guardia_conocidas(auth.uid()) c;
$$;

CREATE OR REPLACE FUNCTION public.guardia_pedir_amistad(p_usuario TEXT)
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_yo   UUID := auth.uid();
  v_otra UUID;
BEGIN
  IF v_yo IS NULL THEN RAISE EXCEPTION 'Hay que iniciar sesion'; END IF;
  PERFORM pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtext('guardia-amistad:' || v_yo::text));
  IF (SELECT count(*) FROM public.guardia_amistades WHERE de = v_yo AND NOT aceptada AND creada > now() - interval '1 day') >= 20 THEN
    RETURN 'limite';
  END IF;
  SELECT id INTO v_otra FROM public.profiles
  WHERE lower(username) = lower(ltrim(trim(coalesce(p_usuario, '')), '@')) LIMIT 1;
  IF v_otra IS NULL THEN RETURN 'no_existe'; END IF;
  IF v_otra = v_yo THEN RETURN 'eres_tu'; END IF;
  IF EXISTS (SELECT 1 FROM public.guardia_conocidas(v_yo) c WHERE c.id = v_otra) THEN RETURN 'ya'; END IF;
  -- Si la otra persona ya lo había pedido, queda hecho
  UPDATE public.guardia_amistades SET aceptada = true WHERE de = v_otra AND para = v_yo;
  IF FOUND THEN RETURN 'hecha'; END IF;
  INSERT INTO public.guardia_amistades (de, para) VALUES (v_yo, v_otra) ON CONFLICT DO NOTHING;
  RETURN 'enviada';
END;
$$;

-- Aceptar, rechazar o dejar una amistad
CREATE OR REPLACE FUNCTION public.guardia_responder_amistad(p_otra UUID, p_si BOOLEAN)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Hay que iniciar sesion'; END IF;
  IF p_si THEN
    UPDATE public.guardia_amistades SET aceptada = true WHERE de = p_otra AND para = auth.uid();
  ELSE
    DELETE FROM public.guardia_amistades
    WHERE (de = p_otra AND para = auth.uid()) OR (de = auth.uid() AND para = p_otra);
  END IF;
END;
$$;

-- ─── El correo ──────────────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION public.guardia_buzon()
RETURNS JSONB
LANGUAGE sql
SECURITY DEFINER
SET search_path = ''
STABLE
AS $$
  SELECT jsonb_build_object(
    'cartas', (
      SELECT coalesce(jsonb_agg(jsonb_build_object(
        'id', c.id, 'mia', c.de = auth.uid(), 'con', c.otra, 'nombre', public.guardia_nombre(c.otra),
        'medico', coalesce(nullif(g.progreso->'medico', 'null'::jsonb), q.paquete->'medico'),
        'texto', c.texto, 'creada', c.creada, 'leida', c.de = auth.uid() OR c.leida IS NOT NULL,
        'especial', c.clave IS NOT NULL, 'contestar', public.guardia_puede_escribir(auth.uid(), c.otra)
      ) ORDER BY c.id DESC), '[]'::jsonb)
      FROM (SELECT x.*, CASE WHEN x.de = auth.uid() THEN x.para ELSE x.de END AS otra
            FROM public.guardia_cartas x
            WHERE x.para = auth.uid() OR (x.de = auth.uid() AND x.clave IS NULL)
            ORDER BY x.id DESC LIMIT 80) c
      LEFT JOIN public.guardia_paquetes q ON q.user_id = c.otra
      LEFT JOIN public.guardia_partidas g ON g.user_id = c.otra),
    'solicitudes', (
      SELECT coalesce(jsonb_agg(jsonb_build_object('id', a.de, 'nombre', public.guardia_nombre(a.de)) ORDER BY a.creada), '[]'::jsonb)
      FROM public.guardia_amistades a WHERE a.para = auth.uid() AND NOT a.aceptada)
  )
  WHERE auth.uid() IS NOT NULL;
$$;

CREATE OR REPLACE FUNCTION public.guardia_escribir(p_para UUID, p_texto TEXT)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_yo    UUID := auth.uid();
  v_texto TEXT := trim(coalesce(p_texto, ''));
BEGIN
  IF v_yo IS NULL THEN RAISE EXCEPTION 'Hay que iniciar sesion'; END IF;
  IF length(v_texto) NOT BETWEEN 1 AND 1000 THEN RAISE EXCEPTION 'La carta esta vacia o es demasiado larga'; END IF;
  IF NOT public.guardia_puede_escribir(v_yo, p_para) THEN RAISE EXCEPTION 'No puedes escribir a esta persona'; END IF;
  PERFORM pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtext('guardia-carta:' || v_yo::text));
  IF (SELECT count(*) FROM public.guardia_cartas WHERE de = v_yo AND creada > now() - interval '1 day') >= 60 THEN
    RAISE EXCEPTION 'Has mandado muchas cartas hoy';
  END IF;
  INSERT INTO public.guardia_cartas (de, para, texto) VALUES (v_yo, p_para, v_texto);
END;
$$;

CREATE OR REPLACE FUNCTION public.guardia_leer_carta(p_id BIGINT)
RETURNS VOID LANGUAGE sql SECURITY DEFINER SET search_path = ''
AS $$
  UPDATE public.guardia_cartas SET leida = now() WHERE id = p_id AND para = auth.uid() AND leida IS NULL;
$$;

-- ─── Cargar lo de la cuenta, en un solo viaje ───────────────────────────────
CREATE OR REPLACE FUNCTION public.guardia_cargar()
RETURNS JSONB
LANGUAGE sql
SECURITY DEFINER
SET search_path = ''
STABLE
AS $$
  SELECT jsonb_build_object(
    'nombre',   (SELECT coalesce(nullif(trim(display_name), ''), username) FROM public.profiles WHERE id = auth.uid()),
    'progreso', (SELECT progreso FROM public.guardia_partidas WHERE user_id = auth.uid()),
    'paquete',  (SELECT paquete FROM public.guardia_paquetes WHERE user_id = auth.uid()),
    'companeras', public.guardia_companeras(),
    'apoyo',    public.guardia_apoya(auth.uid()),
    'buzon',    public.guardia_buzon()
  )
  WHERE auth.uid() IS NOT NULL;
$$;

-- ─── Guardar ────────────────────────────────────────────────────────────────
-- La reputación no puede pasar de lo que suman sus casos, a 1000 por caso. No
-- impide hacer trampas a quien sepa, pero sí ponerse un millón de puntos.
CREATE OR REPLACE FUNCTION public.guardia_guardar(p_progreso JSONB)
RETURNS INT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_usuario UUID := auth.uid();
  v_tope    NUMERIC;
  v_rep     INT;
BEGIN
  IF v_usuario IS NULL THEN
    RAISE EXCEPTION 'Hay que iniciar sesion';
  END IF;
  IF p_progreso IS NULL OR jsonb_typeof(p_progreso) <> 'object' OR length(p_progreso::text) > 60000
     OR jsonb_typeof(p_progreso->'mejores') IS DISTINCT FROM 'object'
     OR jsonb_typeof(p_progreso->'reputacion') IS DISTINCT FROM 'number' THEN
    RAISE EXCEPTION 'Progreso mal formado';
  END IF;

  SELECT coalesce(sum(least(greatest(CASE WHEN jsonb_typeof(m.value) = 'number' THEN (m.value #>> '{}')::numeric ELSE 0 END, 0), 1000)), 0)
  INTO v_tope
  FROM (SELECT value FROM jsonb_each(p_progreso->'mejores') LIMIT 400) m;

  v_rep := floor(least(greatest((p_progreso->>'reputacion')::numeric, 0), v_tope));

  INSERT INTO public.guardia_partidas (user_id, progreso, reputacion, actualizado)
  VALUES (v_usuario, p_progreso, v_rep, now())
  ON CONFLICT (user_id) DO UPDATE
    SET progreso = EXCLUDED.progreso, reputacion = EXCLUDED.reputacion, actualizado = now();
  RETURN v_rep;
END;
$$;

-- ─── Ranking ────────────────────────────────────────────────────────────────
-- El podio y tu vecindario, como en el Runner. Devuelve solo lo que se enseña:
-- ni correos ni identificadores. Se puede ver sin cuenta. La `ficha` es para el
-- perfil que se abre al tocar a alguien. Para cambiar las columnas hay que
-- borrar la función; va todo en la misma operación y no se nota.
DROP FUNCTION IF EXISTS public.guardia_ranking(INT);
CREATE FUNCTION public.guardia_ranking(p_top INT DEFAULT 10)
RETURNS TABLE (puesto INT, nombre TEXT, reputacion INT, soy_yo BOOLEAN, ficha JSONB)
LANGUAGE sql
SECURITY DEFINER
SET search_path = ''
STABLE
AS $$
  WITH orden AS (
    SELECT g.user_id, g.reputacion,
           (row_number() OVER (ORDER BY g.reputacion DESC, g.actualizado ASC))::int AS pos
    FROM public.guardia_partidas g
    WHERE g.reputacion > 0
  ),
  yo AS (SELECT pos FROM orden WHERE user_id = auth.uid())
  SELECT o.pos,
         public.guardia_nombre(o.user_id),
         o.reputacion,
         coalesce(o.user_id = auth.uid(), false),
         public.guardia_ficha(o.user_id)
  FROM orden o
  JOIN public.profiles p ON p.id = o.user_id
  WHERE o.pos <= least(greatest(coalesce(p_top, 10), 1), 50)
     OR o.pos BETWEEN (SELECT pos - 1 FROM yo) AND (SELECT pos + 1 FROM yo)
  ORDER BY o.pos;
$$;

-- ─── Quién puede llamar a qué ───────────────────────────────────────────────
REVOKE ALL ON FUNCTION
  public.guardia_apoya(UUID), public.guardia_apuntar_apoyo(TEXT, UUID, INT), public.guardia_numero(JSONB, INT), public.guardia_ficha(UUID),
  public.guardia_nombre(UUID), public.guardia_conocidas(UUID), public.guardia_puede_escribir(UUID, UUID),
  public.guardia_correo(TEXT, TEXT), public.guardia_registrar(TEXT, TEXT), public.guardia_ranking(INT), public.guardia_cargar(), public.guardia_guardar(JSONB),
  public.guardia_companeras(), public.guardia_pedir_amistad(TEXT), public.guardia_responder_amistad(UUID, BOOLEAN),
  public.guardia_buzon(), public.guardia_escribir(UUID, TEXT), public.guardia_leer_carta(BIGINT)
FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.guardia_correo(TEXT, TEXT), public.guardia_registrar(TEXT, TEXT), public.guardia_ranking(INT) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION
  public.guardia_cargar(), public.guardia_guardar(JSONB),
  public.guardia_companeras(), public.guardia_pedir_amistad(TEXT), public.guardia_responder_amistad(UUID, BOOLEAN),
  public.guardia_buzon(), public.guardia_escribir(UUID, TEXT), public.guardia_leer_carta(BIGINT)
TO authenticated;
-- Solo el servidor apunta pagos
GRANT EXECUTE ON FUNCTION public.guardia_apuntar_apoyo(TEXT, UUID, INT) TO service_role;

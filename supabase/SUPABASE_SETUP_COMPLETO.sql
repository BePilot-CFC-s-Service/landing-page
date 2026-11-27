-- ============================================================================
-- BePilot — Setup Completo e Idempotente do Banco de Dados da Landing Page
-- Arquivo: landing-page/supabase/SUPABASE_SETUP_COMPLETO.sql
--
-- INSTRUÇÕES DE USO:
-- 1. Acesse o painel do seu projeto no Supabase (https://supabase.com/dashboard)
-- 2. Vá em "SQL Editor" -> "New Query"
-- 3. Cole todo este script e clique em "Run" (Execute).
--    Ele é 100% idempotente (pode ser rodado com segurança mesmo que algumas
--    tabelas já existam).
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ============================================================================
-- 1. TABELA UNIFICADA: MAPA DE PERFIL & PESQUISA DE CAMPO (profile_map_responses)
--    Espelho completo do formulário unificado de 7 seções / 5 trilhas
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.profile_map_responses (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    visitor_id text,
    name text NOT NULL,
    email text NOT NULL,
    phone text,
    age_range text NOT NULL,
    city_neighborhood text,
    city text,
    neighborhood text,
    daily_commute text[] NOT NULL DEFAULT '{}',
    main_learning_challenges text[] NOT NULL DEFAULT '{}',
    profile_track text NOT NULL,       -- FIRST_CNH | LICENSED_INACTIVE | ACTIVE_INSTRUCTOR | ASPIRING_INSTRUCTOR | COMMUNITY_DRIVER
    track_answers jsonb NOT NULL DEFAULT '{}'::jsonb,
    open_feedback text,
    readiness_level text,
    contact_permissions text[] NOT NULL DEFAULT '{}',
    allows_contact boolean NOT NULL DEFAULT false,
    lead_score smallint NOT NULL DEFAULT 0,
    lead_tier text NOT NULL DEFAULT 'WARM', -- HOT | WARM | NURTURE | RESEARCH_ONLY
    utm_source text,
    utm_medium text,
    utm_campaign text,
    utm_content text,
    referrer text,
    created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_pmr_profile_track ON public.profile_map_responses (profile_track);
CREATE INDEX IF NOT EXISTS idx_pmr_allows_contact ON public.profile_map_responses (allows_contact);
CREATE INDEX IF NOT EXISTS idx_pmr_lead_score ON public.profile_map_responses (lead_score DESC);
CREATE INDEX IF NOT EXISTS idx_pmr_neighborhood ON public.profile_map_responses (lower(neighborhood));
CREATE INDEX IF NOT EXISTS idx_pmr_created_at ON public.profile_map_responses (created_at DESC);

-- ============================================================================
-- 2. PESQUISA E QUALIFICAÇÃO DE ALUNOS (market_research_student - retrocompatibilidade)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.market_research_student (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    visitor_id text,
    name text NOT NULL,
    phone text NOT NULL,
    email text,
    driver_profile text NOT NULL,      -- FIRST_CNH | RETEST_LADV | LICENSED_FEAR | EXPIRED_CNH
    current_stage text,
    region_group text NOT NULL,
    neighborhood text NOT NULL,
    preferred_pole text,
    transmission_pref text NOT NULL,
    urgency text NOT NULL,
    package_interest text,
    biggest_pain text,
    questions_suggestion text,
    wants_newsletter boolean DEFAULT false,
    wants_whatsapp_group boolean DEFAULT false,
    lead_score smallint NOT NULL DEFAULT 0,
    lead_tier text NOT NULL DEFAULT 'WARM',
    status text NOT NULL DEFAULT 'completed',
    utm_source text,
    utm_medium text,
    utm_campaign text,
    utm_content text,
    referrer text,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_mrs_neighborhood ON public.market_research_student (lower(neighborhood));
CREATE INDEX IF NOT EXISTS idx_mrs_pole_score ON public.market_research_student (preferred_pole, lead_score DESC);
CREATE INDEX IF NOT EXISTS idx_mrs_created_at ON public.market_research_student (created_at DESC);

-- ============================================================================
-- 3. PESQUISA E PRÉ-CADASTRO DE INSTRUTORES AUTÔNOMOS (market_research_instructor)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.market_research_instructor (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    visitor_id text,
    name text NOT NULL,
    phone text NOT NULL,
    email text,
    credential_status text NOT NULL,   -- HOMOLOGATED_DO | IN_PROCESS_CNH_BRASIL | CFC_MIGRATING | WANT_TO_BECOME
    registration_number text,
    base_neighborhood text NOT NULL,
    city text DEFAULT 'Rio de Janeiro',
    uf_state text DEFAULT 'RJ',
    exam_poles text[] DEFAULT '{}',
    served_zones text[] DEFAULT '{}',
    transmission_offered text NOT NULL,
    has_dual_controls boolean DEFAULT false,
    accepts_student_car boolean DEFAULT true,
    weekly_hours text,
    has_mei boolean DEFAULT false,
    current_hour_price numeric,
    referral_coupon text,
    notes_or_doubts text,
    lead_score smallint NOT NULL DEFAULT 0,
    status text NOT NULL DEFAULT 'completed',
    utm_source text,
    utm_medium text,
    utm_campaign text,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_mri_neighborhood ON public.market_research_instructor (lower(base_neighborhood));
CREATE INDEX IF NOT EXISTS idx_mri_credential ON public.market_research_instructor (credential_status, lead_score DESC);

-- ============================================================================
-- 4. TELEMETRIA E EVENTOS DE FUNIL NA LANDING PAGE (site_visitor_events)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.site_visitor_events (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    visitor_id text NOT NULL,
    event_type text NOT NULL,
    page_path text NOT NULL,
    identified_name text,
    identified_phone text,
    identified_email text,
    identified_neighborhood text,
    utm_source text,
    utm_medium text,
    utm_campaign text,
    utm_content text,
    referrer text,
    device_type text,
    metadata jsonb DEFAULT '{}'::jsonb,
    created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_sve_visitor_id ON public.site_visitor_events (visitor_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_sve_event_type ON public.site_visitor_events (event_type, created_at DESC);

-- ============================================================================
-- 5. VIEWS ANALÍTICAS PARA O PAINEL ADMIN
-- ============================================================================

-- 5A. View de Leads Prioritários do Mapa de Perfil (somente quem autorizou contato)
CREATE OR REPLACE VIEW public.vw_profile_map_priority_leads AS
SELECT
    id,
    name,
    phone,
    email,
    profile_track,
    city_neighborhood,
    readiness_level,
    contact_permissions,
    open_feedback,
    lead_score,
    lead_tier,
    utm_source,
    utm_campaign,
    created_at
FROM public.profile_map_responses
WHERE allows_contact = true
ORDER BY lead_score DESC, created_at DESC;

-- 5B. View Consolidada de Liquidez Geográfica (Demanda de Alunos x Oferta de Instrutores por Bairro)
CREATE OR REPLACE VIEW public.vw_market_liquidity_rj AS
WITH unified_students AS (
    SELECT
        lower(trim(COALESCE(NULLIF(neighborhood, ''), NULLIF(city_neighborhood, ''), 'nao_informado'))) AS neighborhood_key,
        initcap(trim(COALESCE(NULLIF(neighborhood, ''), NULLIF(city_neighborhood, ''), 'Não informado'))) AS neighborhood_label,
        COALESCE(track_answers->>'preferred_pole', 'INDEFINIDO') AS preferred_pole,
        lead_tier,
        lead_score,
        COALESCE(track_answers->>'transmission_pref', 'ANY') AS transmission_pref
    FROM public.profile_map_responses
    WHERE profile_track IN ('FIRST_CNH', 'LICENSED_INACTIVE')
    UNION ALL
    SELECT
        lower(trim(neighborhood)) AS neighborhood_key,
        initcap(trim(neighborhood)) AS neighborhood_label,
        COALESCE(preferred_pole, 'INDEFINIDO') AS preferred_pole,
        lead_tier,
        lead_score,
        transmission_pref
    FROM public.market_research_student
),
student_agg AS (
    SELECT
        neighborhood_key,
        MAX(neighborhood_label) AS neighborhood_label,
        MAX(preferred_pole) AS preferred_pole,
        COUNT(*) AS total_students,
        COUNT(*) FILTER (WHERE lead_tier = 'HOT') AS hot_students,
        COUNT(*) FILTER (WHERE transmission_pref = 'AUTOMATIC') AS wants_automatic,
        COUNT(*) FILTER (WHERE transmission_pref = 'MANUAL') AS wants_manual,
        COUNT(*) FILTER (WHERE transmission_pref = 'OWN_CAR') AS has_own_car,
        ROUND(AVG(lead_score), 1) AS avg_student_score
    FROM unified_students
    WHERE neighborhood_key <> 'nao_informado'
    GROUP BY neighborhood_key
),
unified_instructors AS (
    SELECT
        lower(trim(COALESCE(NULLIF(neighborhood, ''), NULLIF(city_neighborhood, ''), 'nao_informado'))) AS neighborhood_key,
        CASE WHEN profile_track = 'ACTIVE_INSTRUCTOR' THEN 'HOMOLOGATED_DO' ELSE 'IN_PROCESS' END AS credential_status,
        'BOTH' AS transmission_offered
    FROM public.profile_map_responses
    WHERE profile_track IN ('ACTIVE_INSTRUCTOR', 'ASPIRING_INSTRUCTOR')
    UNION ALL
    SELECT
        lower(trim(base_neighborhood)) AS neighborhood_key,
        credential_status,
        transmission_offered
    FROM public.market_research_instructor
),
instructor_agg AS (
    SELECT
        neighborhood_key,
        COUNT(*) AS total_instructors,
        COUNT(*) FILTER (WHERE credential_status = 'HOMOLOGATED_DO') AS homologated_instructors,
        COUNT(*) FILTER (WHERE transmission_offered IN ('AUTOMATIC', 'BOTH')) AS automatic_instructors
    FROM unified_instructors
    WHERE neighborhood_key <> 'nao_informado'
    GROUP BY neighborhood_key
)
SELECT
    COALESCE(s.neighborhood_label, initcap(i.neighborhood_key)) AS bairro,
    s.preferred_pole AS polo_exame,
    COALESCE(s.total_students, 0) AS alunos_interessados,
    COALESCE(s.hot_students, 0) AS alunos_quentes,
    COALESCE(s.wants_automatic, 0) AS demanda_automatico,
    COALESCE(s.wants_manual, 0) AS demanda_manual,
    COALESCE(s.has_own_car, 0) AS alunos_com_carro_proprio,
    COALESCE(i.total_instructors, 0) AS instrutores_cadastrados,
    COALESCE(i.homologated_instructors, 0) AS instrutores_ativos_ou_homologados,
    COALESCE(i.automatic_instructors, 0) AS instrutores_automatico,
    CASE
        WHEN COALESCE(s.hot_students, 0) >= 3 AND COALESCE(i.total_instructors, 0) > 0 THEN 'MATCH_IMEDIATO'
        WHEN COALESCE(s.total_students, 0) >= 3 AND COALESCE(i.total_instructors, 0) = 0 THEN 'RECRUTAR_INSTRUTOR_URGENTE'
        WHEN COALESCE(s.total_students, 0) = 0 AND COALESCE(i.total_instructors, 0) > 0 THEN 'CAPTAR_ALUNOS_NO_BAIRRO'
        ELSE 'EM_MONITORAMENTO'
    END AS acao_recomendada
FROM student_agg s
FULL OUTER JOIN instructor_agg i ON s.neighborhood_key = i.neighborhood_key
ORDER BY COALESCE(s.hot_students, 0) DESC, COALESCE(s.total_students, 0) DESC;

-- ============================================================================
-- 6. SEGURANÇA (RLS): Visitante anônimo pode INSERIR, mas NUNCA LER dados alheios
-- ============================================================================
ALTER TABLE public.profile_map_responses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.market_research_student ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.market_research_instructor ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_visitor_events ENABLE ROW LEVEL SECURITY;

-- profile_map_responses
DROP POLICY IF EXISTS "anon_insert_profile_map_responses" ON public.profile_map_responses;
CREATE POLICY "anon_insert_profile_map_responses"
    ON public.profile_map_responses FOR INSERT
    TO anon, authenticated
    WITH CHECK (true);

DROP POLICY IF EXISTS "auth_select_profile_map_responses" ON public.profile_map_responses;
CREATE POLICY "auth_select_profile_map_responses"
    ON public.profile_map_responses FOR SELECT
    TO authenticated
    USING (true);

-- market_research_student
DROP POLICY IF EXISTS "anon_insert_market_research_student" ON public.market_research_student;
CREATE POLICY "anon_insert_market_research_student"
    ON public.market_research_student FOR INSERT
    TO anon, authenticated
    WITH CHECK (true);

DROP POLICY IF EXISTS "auth_read_market_research_student" ON public.market_research_student;
DROP POLICY IF EXISTS "auth_select_market_research_student" ON public.market_research_student;
CREATE POLICY "auth_select_market_research_student"
    ON public.market_research_student FOR SELECT
    TO authenticated
    USING (true);

-- market_research_instructor
DROP POLICY IF EXISTS "anon_insert_market_research_instructor" ON public.market_research_instructor;
CREATE POLICY "anon_insert_market_research_instructor"
    ON public.market_research_instructor FOR INSERT
    TO anon, authenticated
    WITH CHECK (true);

DROP POLICY IF EXISTS "auth_select_market_research_instructor" ON public.market_research_instructor;
CREATE POLICY "auth_select_market_research_instructor"
    ON public.market_research_instructor FOR SELECT
    TO authenticated
    USING (true);

-- site_visitor_events
DROP POLICY IF EXISTS "anon_insert_site_visitor_events" ON public.site_visitor_events;
CREATE POLICY "anon_insert_site_visitor_events"
    ON public.site_visitor_events FOR INSERT
    TO anon, authenticated
    WITH CHECK (true);

DROP POLICY IF EXISTS "auth_select_site_visitor_events" ON public.site_visitor_events;
CREATE POLICY "auth_select_site_visitor_events"
    ON public.site_visitor_events FOR SELECT
    TO authenticated
    USING (true);

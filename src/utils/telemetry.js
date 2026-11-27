import supabase from '../components/Keys/Keys.jsx';

const VISITOR_KEY = 'bp_visitor_id_v1';
const IDENTITY_KEY = 'bp_visitor_identity_v1';
const ATTRIBUTION_KEY = 'bp_visitor_attribution_v1';

function generateVisitorId() {
    if (typeof crypto !== 'undefined' && crypto.randomUUID) {
        return `bp_${crypto.randomUUID()}`;
    }
    return `bp_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
}

export function getVisitorId() {
    try {
        let id = localStorage.getItem(VISITOR_KEY);
        if (!id) {
            id = generateVisitorId();
            localStorage.setItem(VISITOR_KEY, id);
        }
        return id;
    } catch {
        return 'bp_anon_session';
    }
}

export function captureAttribution() {
    try {
        const params = new URLSearchParams(window.location.search);
        const existingRaw = localStorage.getItem(ATTRIBUTION_KEY);
        const existing = existingRaw ? JSON.parse(existingRaw) : {};

        const current = {
            utm_source: params.get('utm_source') || params.get('origem') || existing.utm_source || null,
            utm_medium: params.get('utm_medium') || existing.utm_medium || null,
            utm_campaign: params.get('utm_campaign') || existing.utm_campaign || null,
            utm_content: params.get('utm_content') || existing.utm_content || null,
            utm_term: params.get('utm_term') || params.get('bairro') || existing.utm_term || null,
            referrer: document.referrer || existing.referrer || 'direct',
            first_seen_at: existing.first_seen_at || new Date().toISOString(),
        };

        localStorage.setItem(ATTRIBUTION_KEY, JSON.stringify(current));
        return current;
    } catch {
        return {};
    }
}

export function getStoredIdentity() {
    try {
        const raw = localStorage.getItem(IDENTITY_KEY);
        return raw ? JSON.parse(raw) : {};
    } catch {
        return {};
    }
}

export function identifyVisitor(profile = {}) {
    try {
        const visitorId = getVisitorId();
        const prev = getStoredIdentity();
        const merged = {
            ...prev,
            ...Object.fromEntries(Object.entries(profile).filter(([, v]) => v !== undefined && v !== '')),
            updated_at: new Date().toISOString(),
        };
        localStorage.setItem(IDENTITY_KEY, JSON.stringify(merged));

        // Integração automática com PostHog / Clarity caso instalados na página
        if (typeof window !== 'undefined' && window.posthog?.identify) {
            window.posthog.identify(merged.phone || merged.email || visitorId, {
                name: merged.name,
                phone: merged.phone,
                email: merged.email,
                neighborhood: merged.neighborhood,
                role: merged.role,
            });
        }
        if (typeof window !== 'undefined' && typeof window.clarity === 'function') {
            window.clarity('identify', merged.phone || merged.email || visitorId, undefined, undefined, merged.name);
        }

        trackVisitorEvent('lead_identified', merged);
        return merged;
    } catch {
        return profile;
    }
}

export async function trackVisitorEvent(eventType, metadata = {}) {
    try {
        const visitorId = getVisitorId();
        const attribution = captureAttribution();
        const identity = getStoredIdentity();
        const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);

        if (typeof window !== 'undefined' && window.posthog?.capture) {
            window.posthog.capture(eventType, {
                ...metadata,
                ...attribution,
                visitor_id: visitorId,
            });
        }

        await supabase.from('site_visitor_events').insert([
            {
                visitor_id: visitorId,
                event_type: eventType,
                page_path: window.location.pathname + window.location.search,
                identified_name: metadata.name || identity.name || null,
                identified_phone: metadata.phone || identity.phone || null,
                identified_email: metadata.email || identity.email || null,
                identified_neighborhood: metadata.neighborhood || identity.neighborhood || null,
                utm_source: attribution.utm_source || null,
                utm_medium: attribution.utm_medium || null,
                utm_campaign: attribution.utm_campaign || null,
                utm_content: attribution.utm_content || null,
                referrer: attribution.referrer || null,
                device_type: isMobile ? 'mobile' : 'desktop',
                metadata,
            },
        ]);
    } catch {
        // Silencioso caso a tabela ainda não exista no ambiente
    }
}

export function calculateStudentLeadScore(data) {
    let score = 15;

    // 1. Estágio / Momento (até 35 pts)
    if (data.current_stage === 'PASSED_THEORY_LADV') score += 35;
    else if (data.current_stage === 'STUCK_AT_CFC') score += 30;
    else if (data.driver_profile === 'LICENSED_FEAR' || data.driver_profile === 'EXPIRED_CNH') score += 28;
    else if (data.current_stage === 'DOING_EXAMS') score += 20;
    else score += 8;

    // 2. Geografia (Capital tem prova liberada pelo Detran-RJ = +20 pts)
    if (data.region_group === 'RJ_CAPITAL') score += 20;
    else if (data.driver_profile === 'LICENSED_FEAR') score += 15; // Habilitado não depende de banca do Detran
    else score += 5;

    // 3. Urgência (até 25 pts)
    if (data.urgency === 'IMMEDIATE_7D') score += 25;
    else if (data.urgency === 'THIS_MONTH') score += 15;
    else score += 5;

    // 4. Interesse em pacote (até 10 pts)
    if (data.package_interest === 'PACKAGE_5_10') score += 10;
    else if (data.package_interest === 'PRE_EXAM_2_4') score += 8;
    else score += 4;

    const finalScore = Math.min(100, score);
    const tier = finalScore >= 75 ? 'HOT' : finalScore >= 45 ? 'WARM' : 'NURTURE';
    return { score: finalScore, tier };
}

export function calculateInstructorLeadScore(data) {
    let score = 20;
    if (data.credential_status === 'HOMOLOGATED_DO') score += 45;
    else if (data.credential_status === 'IN_PROCESS_CNH_BRASIL') score += 30;
    else if (data.credential_status === 'CFC_MIGRATING') score += 20;
    else score += 5;

    if (data.transmission_offered === 'AUTOMATIC' || data.transmission_offered === 'BOTH') score += 15;
    else score += 10;

    if (data.weekly_hours === 'FULL_TIME_30H' || data.weekly_hours === '10_TO_25H') score += 15;
    if (data.has_mei) score += 5;

    return Math.min(100, score);
}

export function calculateUnifiedProfileScore({
    allowsContact = false,
    profileTrack = 'COMMUNITY_DRIVER',
    readinessLevel = '',
    hasPhone = false,
    cityNeighborhood = '',
}) {
    if (!allowsContact) {
        return { score: 10, tier: 'RESEARCH_ONLY' };
    }

    let score = 25;

    if (
        profileTrack === 'FIRST_CNH' ||
        profileTrack === 'LICENSED_INACTIVE' ||
        profileTrack === 'ACTIVE_INSTRUCTOR'
    ) {
        score += 20;
    } else if (profileTrack === 'ASPIRING_INSTRUCTOR') {
        score += 14;
    } else {
        score += 6;
    }

    const r = (readinessLevel || '').toLowerCase();
    if (
        r.includes('agora') ||
        r.includes('quanto antes') ||
        r.includes('imediato') ||
        r.includes('próximas semanas') ||
        r.includes('em andamento')
    ) {
        score += 35;
    } else if (
        r.includes('em breve') ||
        r.includes('organizando') ||
        r.includes('procurando')
    ) {
        score += 28;
    } else if (
        r.includes('meses') ||
        r.includes('complementar') ||
        r.includes('curso/credenciamento')
    ) {
        score += 18;
    } else {
        score += 8;
    }

    if (hasPhone) score += 12;
    if ((cityNeighborhood || '').trim().length >= 3) score += 8;

    const finalScore = Math.min(100, score);
    const tier = finalScore >= 75 ? 'HOT' : finalScore >= 45 ? 'WARM' : 'NURTURE';
    return { score: finalScore, tier };
}


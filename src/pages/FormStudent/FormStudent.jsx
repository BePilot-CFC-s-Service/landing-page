import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import {
    ShieldCheck,
    MapPin,
    CheckCircle2,
    ArrowRight,
    ArrowLeft,
    Info,
    BookOpen,
} from 'lucide-react';
import styles from './FormStudent.module.css';
import supabase from '../../components/Keys/Keys.jsx';
import Header from '../../components/Header/Header.jsx';
import Footer from '../../components/Footer/Footer.jsx';
import {
    getVisitorId,
    captureAttribution,
    identifyVisitor,
    trackVisitorEvent,
    calculateUnifiedProfileScore,
} from '../../utils/telemetry.js';

const NO_CONTACT_OPTION = 'Não tenho interesse em um contato posterior';

const AGE_RANGES = [
    'Menos de 18 anos',
    '18 a 24 anos',
    '25 a 34 anos',
    '35 a 49 anos',
    '50 a 64 anos',
    '65 anos ou mais',
];

const COMMUTE_OPTIONS = [
    'Dirijo carro ou moto com frequência',
    'Carona com familiares, amigos ou colegas',
    'Transporte público (ônibus, trem, metrô, BRT)',
    'Aplicativos de transporte (Uber, 99, etc.)',
    'A pé ou de bicicleta',
    'Trabalho em casa e saio pouco',
];

const CHALLENGE_OPTIONS = [
    'O custo financeiro envolvido no processo',
    'O nervosismo ou medo de cometer erros no trânsito real',
    'A falta de tempo ou horários compatíveis com trabalho e estudos',
    'A diferença entre o que se treina para a prova e a realidade das ruas',
    'A burocracia e a falta de informação clara sobre as etapas',
    'Encontrar alguém com paciência e boa didática para ensinar',
    'Não sei opinar / Nunca pensei sobre isso',
];

const TRACK_ROUTER_OPTIONS = [
    {
        id: 'FIRST_CNH',
        tag: 'Grupo A · 1ª Habilitação',
        label: 'Não tenho CNH ainda (pretendo tirar, já pensei no assunto ou tenho curiosidade de entender como funciona)',
    },
    {
        id: 'LICENSED_INACTIVE',
        tag: 'Grupo B · Já Tenho CNH',
        label: 'Já tenho CNH, mas não dirijo ou dirijo muito pouco (gostaria de ter mais prática ou segurança, ou parei de dirigir)',
    },
    {
        id: 'ACTIVE_INSTRUCTOR',
        tag: 'Grupo C · Instrutor(a) em Atividade',
        label: 'Trabalho ou já trabalhei como instrutor(a) de trânsito (em autoescola ou de forma autônoma)',
    },
    {
        id: 'ASPIRING_INSTRUCTOR',
        tag: 'Grupo D · Quero Ser Instrutor(a)',
        label: 'Já tenho CNH e tenho interesse em conhecer a profissão de instrutor(a) de trânsito (como renda extra ou nova atuação)',
    },
    {
        id: 'COMMUNITY_DRIVER',
        tag: 'Grupo E · Visão da Comunidade',
        label: 'Já tenho CNH, dirijo normalmente e não pretendo atuar como instrutor(a) (ou não tenho interesse no tema agora)',
    },
];

// Seção 2 — Grupo A (FIRST_CNH)
const Q5_STEPS_TAKEN = [
    'Sim, já iniciei o processo (pelo app CNH do Brasil, Detran ou autoescola)',
    'Sim, pesquisei preços ou regras, mas ainda não dei entrada',
    'Pensei bastante no assunto, mas não cheguei a pesquisar',
    'Não, nunca pesquisei e não está nos meus planos por enquanto',
];

const Q6_OBSTACLES = [
    'O valor total das taxas e aulas pesa no orçamento',
    'Insegurança ou receio de dirigir no trânsito / fazer a prova prática',
    'Falta de tempo ou horários rígidos que não batem com minha rotina',
    'Confusão sobre como funciona o passo a passo atual no Detran / aplicativo',
    'Não tenho carro ou moto disponível hoje, então acabo adiando',
    'Dificuldade para escolher uma autoescola ou um instrutor de confiança',
    'Nenhum obstáculo específico — apenas não foi prioridade até agora',
];

const Q7_AUTONOMOUS_AWARENESS = [
    'Sim, já sabia e inclusive já procurei um instrutor autônomo',
    'Já tinha ouvido falar por alto, mas não sabia como funciona na prática',
    'Não sabia disso — é novidade para mim',
    'Não tenho certeza se isso já funciona na minha cidade',
];

const Q8_TRUST_FACTORS = [
    'Ver comprovação de que ele é realmente credenciado e regularizado no Detran',
    'Ler avaliações e relatos de outros alunos que já fizeram aula com ele',
    'Ter clareza do preço fechado antes de começar, sem taxas escondidas',
    'Poder escolher horários flexíveis (ex: noite ou fim de semana) perto do meu bairro',
    'Treinar em carro com duplo comando (freio e embreagem para o instrutor)',
    'Saber que o pagamento é protegido caso a aula seja cancelada',
    'Indicação direta de alguém conhecido (família, amigos ou comunidade)',
    'Eu ainda preferiria fazer tudo em uma autoescola tradicional',
];

const Q10_READINESS = [
    'Apenas curiosidade por enquanto, sem previsão',
    'Penso em tirar no futuro, daqui a mais de 6 meses',
    'Estou considerando começar nos próximos 3 a 6 meses',
    'Já estou pesquisando / me organizando para começar em breve',
    'Já estou no processo e preciso de aulas práticas agora',
];

// Seção 3 — Grupo B (LICENSED_INACTIVE)
const Q11_FEELING = [
    'Sinto tensão ou frio na barriga só de imaginar (especialmente em subidas, cruzamentos ou com outros carros atrás)',
    'Consigo dirigir em trajetos curtos e conhecidos, mas travo em lugares novos, avenidas ou estacionamentos',
    'Não sinto exatamente medo, mas estou há tanto tempo sem praticar que perdi a confiança nos comandos',
    'Não tenho carro disponível para treinar com frequência, então acabo deixando a CNH na gaveta',
    'Já passei por um susto, bronca ou pequeno acidente que me fez evitar voltar ao volante',
    'Não me incomoda não dirigir — hoje me viro bem sem carro',
];

const Q12_TRIED = [
    'Tentei treinar com pai, mãe, cônjuge ou amigo no banco do carona',
    'Saí sozinho(a) em horários mais vazios (como domingo cedo)',
    'Pesquisei ou contratei aulas para habilitados em autoescola',
    'Procurei um instrutor particular por indicação ou internet',
    'Assisti a vídeos no YouTube/Instagram com dicas de direção',
    'Ainda não tentei nada desde que peguei a carteira',
];

const Q13_FORMAT = [
    'Começar no carro do instrutor (com duplo comando) e depois passar para o meu próprio carro',
    'Fazer todas as aulas no carro do instrutor (não tenho carro ou prefiro mais segurança)',
    'Fazer as aulas diretamente no meu próprio carro (ou da família), no meu trajeto real',
    'Ainda não sei qual seria o melhor formato para mim',
    'Não teria interesse em fazer aulas práticas adicionais',
];

const Q14_TRUST = [
    'Ter perfil calmo, paciente e experiência com quem está inseguro(a)',
    'Avaliações reais de outros alunos habilitados',
    'Poder escolher se prefere instrutora mulher ou instrutor homem',
    'Flexibilidade de dias e horários (como fins de semana ou após o trabalho)',
    'Treinar nos lugares que eu realmente preciso (minha garagem, caminho do trabalho, mercado)',
    'Preço acessível e possibilidade de começar com 1 aula avulsa de teste antes de fechar pacote',
    'Indicação de alguém do meu convívio',
];

const Q16_READINESS = [
    'Apenas curiosidade — não pretendo mexer nisso agora',
    'Gostaria de resolver isso no futuro, mas sem prazo definido',
    'Estou considerando fazer aulas práticas nos próximos meses',
    'Já estou procurando alguém para me ajudar a voltar a dirigir',
    'Quero começar o quanto antes (nas próximas semanas)',
];

// Seção 4 — Grupo C (ACTIVE_INSTRUCTOR)
const Q17_CURRENT_ROLE = [
    'Trabalho exclusivamente vinculado(a) a uma autoescola (CFC)',
    'Trabalho em autoescola e também dou aulas particulares por fora (para habilitados ou autônomo)',
    'Atuo 100% de forma independente / autônoma (já credenciado ou focado em habilitados)',
    'Já trabalhei como instrutor(a), mas estou afastado(a) no momento',
];

const Q18_ACQUISITION = [
    'Indicação boca a boca de ex-alunos e conhecidos',
    'Redes sociais próprias (Instagram, TikTok, Facebook) ou grupos de WhatsApp',
    'Anúncios pagos (Instagram/Google) ou panfletos',
    'Lista oficial do Detran / Portal Gov.br',
    'Organizo agenda e pagamentos manualmente no caderno ou WhatsApp',
    'Ainda não atendo alunos particulares — atuo apenas com a agenda da autoescola',
];

const Q19_PAINS = [
    'Manter a agenda cheia o mês inteiro (especialmente em horários do meio do dia)',
    'Perder tempo respondendo curiosos no WhatsApp que não fecham aula',
    'Alunos que desmarcam em cima da hora ou atrasam pagamento',
    'Burocracia e mudanças constantes nas regras do Detran / Senatran',
    'Baixa remuneração ou pouca autonomia trabalhando apenas em autoescola',
    'Custos altos de manutenção do carro, combustível e adaptação/duplo comando',
    'Dificuldade para divulgar meu trabalho e passar confiança para novos alunos',
    'Não sinto grandes dificuldades hoje — minha rotina está bem resolvida',
];

const Q20_MUST_HAVES = [
    'Receber apenas alunos já filtrados na minha região e nos horários que eu abrir',
    'Pagamento garantido antecipadamente (proteção contra cancelamento de última hora)',
    'Liberdade para manter meus alunos particulares e minha própria didática',
    'Taxas justas e transparentes (sem mensalidade fixa para começar)',
    'Espaço para exibir meu credenciamento, carro e avaliações de alunos',
    'Informações atualizadas e suporte sobre regras do Detran / Senatran',
    'Eu não teria interesse em usar aplicativos ou plataformas desse tipo',
];

const Q22_READINESS = [
    'Não tenho interesse — estou satisfeito(a) com meu formato atual',
    'Tenho apenas curiosidade em acompanhar as mudanças do setor',
    'Penso em complementar minha renda em horários livres nos próximos meses',
    'Já estou me organizando para atender mais alunos particulares / autônomos',
    'Tenho interesse imediato em preencher horários vagos na minha agenda',
];

// Seção 5 — Grupo D (ASPIRING_INSTRUCTOR)
const Q23_MOTIVATION = [
    'Buscar uma renda complementar com horários flexíveis',
    'Fazer transição de carreira para trabalhar com mais autonomia',
    'Gosto de dirigir e tenho facilidade/paciência para ensinar outras pessoas',
    'Ouvi falar das mudanças da Nova CNH 2026 e quis entender a oportunidade',
    'Já tenho o curso de instrutor (ou estou fazendo), mas ainda não comecei a atuar',
];

const Q24_DOUBTS = [
    'Não sei exatamente como fazer o curso e o credenciamento no Detran do meu estado',
    'Dúvida sobre custos iniciais (adaptação de veículo, taxas, seguro)',
    'Medo de não conseguir alunos suficientes no começo',
    'Insegurança sobre como funciona na prática o pagamento e a legalidade',
    'Falta de tempo para conciliar com meu trabalho atual',
    'Estou apenas pesquisando por curiosidade, sem pressa',
];

const Q26_READINESS = [
    'Apenas curiosidade inicial',
    'Avaliando para o futuro (sem prazo)',
    'Pensando em iniciar o curso/credenciamento nos próximos meses',
    'Já estou me preparando ou com documentação em andamento',
];

// Seção 6 — Grupo E (COMMUNITY_DRIVER)
const Q27_KNOWS_PEOPLE = [
    'Querem tirar a 1ª CNH, mas travam no custo, tempo ou burocracia',
    'Já têm CNH, mas têm medo de dirigir ou deixam a carteira na gaveta',
    'Trabalham como instrutores de trânsito (ou pensam em atuar na área)',
    'Não conheço ninguém nessas situações no momento',
];

// Seção 7 — Encerramento e Fila de Espera (Q29)
const Q29_PERMISSIONS = [
    'Sim — desejo entrar na fila de espera para um instrutor da BePilot compatível com o meu perfil e perto de mim assim que disponível',
    'Sim — desejo entrar na fila de espera do app, mas não estou com pressa no momento',
    'Sim — sou instrutor(a), quero entrar na comunidade e receber alunos pelo app',
    NO_CONTACT_OPTION,
];

function mapInitialTrack(param) {
    if (!param) return '';
    const norm = param.toUpperCase();
    if (norm === 'FIRST_CNH' || norm === 'RETEST_LADV') return 'FIRST_CNH';
    if (norm === 'LICENSED_INACTIVE' || norm === 'LICENSED_FEAR' || norm === 'EXPIRED_CNH') {
        return 'LICENSED_INACTIVE';
    }
    if (norm === 'ACTIVE_INSTRUCTOR' || norm === 'INSTRUCTOR') return 'ACTIVE_INSTRUCTOR';
    if (norm === 'ASPIRING_INSTRUCTOR') return 'ASPIRING_INSTRUCTOR';
    if (norm === 'COMMUNITY_DRIVER') return 'COMMUNITY_DRIVER';
    return '';
}

function parseCityAndNeighborhood(raw) {
    const clean = (raw || '').trim();
    if (!clean) return { city: null, neighborhood: null };
    if (clean.includes('-')) {
        const [first, ...rest] = clean.split('-');
        return {
            city: first.trim() || null,
            neighborhood: rest.join('-').trim() || first.trim() || null,
        };
    }
    if (clean.includes(',')) {
        const [first, ...rest] = clean.split(',');
        return {
            city: first.trim() || null,
            neighborhood: rest.join(',').trim() || first.trim() || null,
        };
    }
    return { city: null, neighborhood: clean };
}

const FormStudent = () => {
    const [searchParams] = useSearchParams();

    const [activeStep, setActiveStep] = useState(1);
    const [errors, setErrors] = useState({});
    const [loading, setLoading] = useState(false);
    const [submitStatus, setSubmitStatus] = useState(null);

    const [form, setForm] = useState({
        // Seção 1
        name: '',
        email: '',
        phone: '',
        age_range: '',
        city_neighborhood: searchParams.get('bairro') || '',
        daily_commute: [],
        main_learning_challenges: [],
        profile_track: mapInitialTrack(searchParams.get('perfil')),

        // Seção 2 — FIRST_CNH
        q5_steps_taken: '',
        q6_obstacles: [],
        q6_other_enabled: false,
        q6_other_text: '',
        q7_autonomous_awareness: '',
        q8_trust_factors: [],
        q9_open_question: '',
        q10_readiness: '',

        // Seção 3 — LICENSED_INACTIVE
        q11_feeling: '',
        q12_tried_actions: [],
        q13_preferred_format: '',
        q14_trust_factors: [],
        q15_open_trigger: '',
        q16_readiness: '',

        // Seção 4 — ACTIVE_INSTRUCTOR
        q17_current_role: '',
        q18_student_acquisition: [],
        q19_daily_pains: [],
        q19_other_enabled: false,
        q19_other_text: '',
        q20_platform_must_haves: [],
        q21_open_feedback: '',
        q22_readiness: '',

        // Seção 5 — ASPIRING_INSTRUCTOR
        q23_motivation: [],
        q24_main_doubts: [],
        q25_open_info_needed: '',
        q26_readiness: '',

        // Seção 6 — COMMUNITY_DRIVER
        q27_knows_people: [],
        q28_open_advice: '',

        // Seção 7 — Q29
        contact_permissions: [],
    });

    useEffect(() => {
        trackVisitorEvent('page_view', {
            page: 'mapa_de_perfil_unificado',
            preset_track: form.profile_track || 'none',
        });
    }, []);

    const formatPhone = (value) => {
        const numbers = value.replace(/\D/g, '').slice(0, 11);
        if (numbers.length <= 2) return numbers;
        if (numbers.length <= 6) return `(${numbers.slice(0, 2)}) ${numbers.slice(2)}`;
        if (numbers.length <= 10) {
            return `(${numbers.slice(0, 2)}) ${numbers.slice(2, 6)}-${numbers.slice(6)}`;
        }
        return `(${numbers.slice(0, 2)}) ${numbers.slice(2, 7)}-${numbers.slice(7, 11)}`;
    };

    const clearError = (key) => {
        if (errors[key]) {
            setErrors((prev) => {
                const copy = { ...prev };
                delete copy[key];
                return copy;
            });
        }
    };

    const setField = (key, value) => {
        setForm((prev) => ({
            ...prev,
            [key]: key === 'phone' ? formatPhone(value) : value,
        }));
        clearError(key);
    };

    const toggleCheckbox = (key, option, maxLimit = null) => {
        setForm((prev) => {
            const current = prev[key] || [];
            if (current.includes(option)) {
                return { ...prev, [key]: current.filter((item) => item !== option) };
            }
            if (maxLimit && current.length >= maxLimit) {
                return prev;
            }
            return { ...prev, [key]: [...current, option] };
        });
        clearError(key);
    };

    const toggleOtherField = (listKey, otherEnabledKey, maxLimit) => {
        setForm((prev) => {
            const nextEnabled = !prev[otherEnabledKey];
            if (nextEnabled) {
                const totalSelected = prev[listKey].length;
                if (maxLimit && totalSelected >= maxLimit) {
                    return prev;
                }
            }
            return { ...prev, [otherEnabledKey]: nextEnabled };
        });
        clearError(listKey);
    };

    const togglePermission = (opt) => {
        setForm((prev) => ({
            ...prev,
            contact_permissions: [opt],
        }));
        clearError('contact_permissions');
    };

    const validateStep1 = () => {
        const errs = {};
        if (!form.name.trim() || form.name.trim().length < 2) {
            errs.name = 'Informe como podemos te chamar.';
        }
        if (!form.email.trim() || !/\S+@\S+\.\S+/.test(form.email.trim())) {
            errs.email = 'Informe um e-mail válido.';
        }
        if (!form.age_range) {
            errs.age_range = 'Selecione sua faixa etária.';
        }
        if (form.daily_commute.length === 0) {
            errs.daily_commute = 'Marque pelo menos uma forma de locomoção.';
        }
        if (form.main_learning_challenges.length === 0) {
            errs.main_learning_challenges = 'Escolha 1 ou 2 desafios.';
        }
        if (!form.profile_track) {
            errs.profile_track = 'Selecione a opção que melhor descreve o seu momento atual.';
        }
        setErrors(errs);
        return Object.keys(errs).length === 0;
    };

    const validateStep2 = () => {
        const errs = {};
        if (form.profile_track === 'FIRST_CNH') {
            if (!form.q5_steps_taken) errs.q5_steps_taken = 'Escolha uma opção.';
            const q6Total = form.q6_obstacles.length + (form.q6_other_enabled ? 1 : 0);
            if (q6Total === 0) errs.q6_obstacles = 'Marque pelo menos uma opção (até 3).';
            if (form.q6_other_enabled && !form.q6_other_text.trim()) {
                errs.q6_obstacles = 'Descreva a opção "Outro" que você marcou.';
            }
            if (!form.q7_autonomous_awareness) errs.q7_autonomous_awareness = 'Escolha uma opção.';
            if (form.q8_trust_factors.length === 0) {
                errs.q8_trust_factors = 'Escolha pelo menos 1 item (até 3).';
            }
            if (!form.q10_readiness) errs.q10_readiness = 'Selecione a opção que reflete seus planos.';
        } else if (form.profile_track === 'LICENSED_INACTIVE') {
            if (!form.q11_feeling) errs.q11_feeling = 'Escolha uma situação.';
            if (form.q12_tried_actions.length === 0) {
                errs.q12_tried_actions = 'Marque pelo menos uma opção.';
            }
            if (!form.q13_preferred_format) errs.q13_preferred_format = 'Escolha um formato.';
            if (form.q14_trust_factors.length === 0) {
                errs.q14_trust_factors = 'Escolha pelo menos 1 opção (até 3).';
            }
            if (!form.q16_readiness) errs.q16_readiness = 'Escolha sua disposição atual.';
        } else if (form.profile_track === 'ACTIVE_INSTRUCTOR') {
            if (!form.q17_current_role) errs.q17_current_role = 'Escolha uma opção.';
            if (form.q18_student_acquisition.length === 0) {
                errs.q18_student_acquisition = 'Marque pelo menos uma opção.';
            }
            const q19Total = form.q19_daily_pains.length + (form.q19_other_enabled ? 1 : 0);
            if (q19Total === 0) errs.q19_daily_pains = 'Marque pelo menos uma opção (até 3).';
            if (form.q19_other_enabled && !form.q19_other_text.trim()) {
                errs.q19_daily_pains = 'Descreva a opção "Outro" que você marcou.';
            }
            if (form.q20_platform_must_haves.length === 0) {
                errs.q20_platform_must_haves = 'Escolha pelo menos 1 item (até 3).';
            }
            if (!form.q22_readiness) errs.q22_readiness = 'Escolha uma opção.';
        } else if (form.profile_track === 'ASPIRING_INSTRUCTOR') {
            if (form.q23_motivation.length === 0) {
                errs.q23_motivation = 'Marque pelo menos 1 opção (até 2).';
            }
            if (form.q24_main_doubts.length === 0) {
                errs.q24_main_doubts = 'Marque pelo menos 1 opção (até 3).';
            }
            if (!form.q26_readiness) errs.q26_readiness = 'Escolha uma opção.';
        } else if (form.profile_track === 'COMMUNITY_DRIVER') {
            if (form.q27_knows_people.length === 0) {
                errs.q27_knows_people = 'Marque pelo menos uma opção.';
            }
        }

        setErrors(errs);
        return Object.keys(errs).length === 0;
    };

    const validateStep3 = () => {
        const errs = {};
        if (form.contact_permissions.length === 0) {
            errs.contact_permissions = 'Selecione pelo menos uma preferência para concluir.';
        }
        setErrors(errs);
        return Object.keys(errs).length === 0;
    };

    const handleAdvance = (targetStep) => {
        if (activeStep === 1 && !validateStep1()) return;
        if (activeStep === 2 && !validateStep2()) return;

        trackVisitorEvent(`profile_map_step_${activeStep}`, {
            profile_track: form.profile_track,
            city_neighborhood: form.city_neighborhood || 'nao_informado',
        });

        setActiveStep(targetStep);
        window.scrollTo({ top: 90, behavior: 'smooth' });
    };

    const getTrackPayload = () => {
        if (form.profile_track === 'FIRST_CNH') {
            const obstacles = form.q6_other_enabled && form.q6_other_text.trim()
                ? [...form.q6_obstacles, `Outro: ${form.q6_other_text.trim()}`]
                : form.q6_obstacles;
            return {
                trackAnswers: {
                    steps_taken_12m: form.q5_steps_taken,
                    obstacles,
                    knew_autonomous_instructor: form.q7_autonomous_awareness,
                    trust_factors: form.q8_trust_factors,
                    open_question: form.q9_open_question.trim() || null,
                    readiness: form.q10_readiness,
                    aulas_simuladas_url: searchParams.get('aulas') || null,
                },
                openFeedback: form.q9_open_question.trim() || null,
                readinessLevel: form.q10_readiness,
            };
        }

        if (form.profile_track === 'LICENSED_INACTIVE') {
            return {
                trackAnswers: {
                    feeling_in_traffic: form.q11_feeling,
                    previous_attempts: form.q12_tried_actions,
                    preferred_format: form.q13_preferred_format,
                    trust_factors: form.q14_trust_factors,
                    open_trigger: form.q15_open_trigger.trim() || null,
                    readiness: form.q16_readiness,
                },
                openFeedback: form.q15_open_trigger.trim() || null,
                readinessLevel: form.q16_readiness,
            };
        }

        if (form.profile_track === 'ACTIVE_INSTRUCTOR') {
            const pains = form.q19_other_enabled && form.q19_other_text.trim()
                ? [...form.q19_daily_pains, `Outro: ${form.q19_other_text.trim()}`]
                : form.q19_daily_pains;
            return {
                trackAnswers: {
                    current_role: form.q17_current_role,
                    student_acquisition: form.q18_student_acquisition,
                    daily_pains: pains,
                    platform_must_haves: form.q20_platform_must_haves,
                    open_feedback: form.q21_open_feedback.trim() || null,
                    readiness: form.q22_readiness,
                },
                openFeedback: form.q21_open_feedback.trim() || null,
                readinessLevel: form.q22_readiness,
            };
        }

        if (form.profile_track === 'ASPIRING_INSTRUCTOR') {
            return {
                trackAnswers: {
                    motivation: form.q23_motivation,
                    main_doubts: form.q24_main_doubts,
                    open_info_needed: form.q25_open_info_needed.trim() || null,
                    readiness: form.q26_readiness,
                },
                openFeedback: form.q25_open_info_needed.trim() || null,
                readinessLevel: form.q26_readiness,
            };
        }

        return {
            trackAnswers: {
                knows_people_situations: form.q27_knows_people,
                open_advice: form.q28_open_advice.trim() || null,
            },
            openFeedback: form.q28_open_advice.trim() || null,
            readinessLevel: 'Visão da Comunidade',
        };
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!validateStep3()) return;

        setLoading(true);
        const attribution = captureAttribution();
        const visitorId = getVisitorId();
        const cleanPhone = form.phone.replace(/\D/g, '') || null;
        const { city, neighborhood } = parseCityAndNeighborhood(form.city_neighborhood);

        const allowsContact =
            form.contact_permissions.length > 0 &&
            !form.contact_permissions.includes(NO_CONTACT_OPTION);

        const { trackAnswers, openFeedback, readinessLevel } = getTrackPayload();

        const { score, tier } = calculateUnifiedProfileScore({
            allowsContact,
            profileTrack: form.profile_track,
            readinessLevel,
            hasPhone: Boolean(cleanPhone),
            cityNeighborhood: form.city_neighborhood,
        });

        if (allowsContact) {
            identifyVisitor({
                name: form.name.trim(),
                email: form.email.trim(),
                phone: cleanPhone || undefined,
                neighborhood: neighborhood || form.city_neighborhood.trim() || undefined,
                role: form.profile_track,
            });
        }

        const unifiedPayload = {
            visitor_id: visitorId,
            name: form.name.trim(),
            email: form.email.trim(),
            phone: cleanPhone,
            age_range: form.age_range,
            city_neighborhood: form.city_neighborhood.trim() || null,
            city,
            neighborhood,
            daily_commute: form.daily_commute,
            main_learning_challenges: form.main_learning_challenges,
            profile_track: form.profile_track,
            track_answers: trackAnswers,
            open_feedback: openFeedback,
            readiness_level: readinessLevel,
            contact_permissions: form.contact_permissions,
            allows_contact: allowsContact,
            lead_score: score,
            lead_tier: tier,
            utm_source: attribution.utm_source || null,
            utm_medium: attribution.utm_medium || null,
            utm_campaign: attribution.utm_campaign || null,
            utm_content: attribution.utm_content || null,
            referrer: attribution.referrer || null,
        };

        try {
            const { error } = await supabase.from('profile_map_responses').insert([unifiedPayload]);

            // Fallback resiliente caso a tabela unificada ainda não tenha sido criada no banco
            if (error) {
                await supabase.from('market_research_student').insert([
                    {
                        visitor_id: visitorId,
                        name: unifiedPayload.name,
                        phone: unifiedPayload.phone || 'nao_informado',
                        email: unifiedPayload.email,
                        driver_profile: unifiedPayload.profile_track,
                        current_stage: unifiedPayload.readiness_level,
                        region_group: 'RJ_CAPITAL',
                        neighborhood: unifiedPayload.neighborhood || unifiedPayload.city_neighborhood || 'Não informado',
                        transmission_pref: 'ANY',
                        urgency: allowsContact ? 'THIS_MONTH' : 'PLANNING_2_3M',
                        biggest_pain: unifiedPayload.main_learning_challenges.join(' | '),
                        questions_suggestion: JSON.stringify(unifiedPayload),
                        wants_newsletter: allowsContact,
                        wants_whatsapp_group: false,
                        lead_score: score,
                        lead_tier: tier === 'RESEARCH_ONLY' ? 'NURTURE' : tier,
                        utm_source: unifiedPayload.utm_source,
                        utm_medium: unifiedPayload.utm_medium,
                        utm_campaign: unifiedPayload.utm_campaign,
                    },
                ]);
            }

            trackVisitorEvent('profile_map_completed', {
                profile_track: form.profile_track,
                allows_contact: allowsContact,
                lead_score: score,
                lead_tier: tier,
            });

            setSubmitStatus('success');
            window.scrollTo({ top: 0, behavior: 'smooth' });
        } catch (err) {
            console.error('Erro ao registrar Mapa de Perfil:', err);
            setSubmitStatus('error');
        } finally {
            setLoading(false);
        }
    };

    const q6Count = form.q6_obstacles.length + (form.q6_other_enabled ? 1 : 0);
    const q19Count = form.q19_daily_pains.length + (form.q19_other_enabled ? 1 : 0);
    const allowsContactFinal =
        form.contact_permissions.length > 0 &&
        !form.contact_permissions.includes(NO_CONTACT_OPTION);

    return (
        <div className={styles.pageContainer}>
            <Header />

            <section className={styles.heroBanner}>
                <div className={styles.heroInner}>
                    <span className={styles.kicker}>
                        <ShieldCheck size={15} aria-hidden="true" />
                        MAPA DE PERFIL & PESQUISA DE CAMPO · 4 A 6 MINUTOS
                    </span>
                    <h1 className={styles.heroTitle}>
                        Como aprendemos (e ensinamos) a dirigir hoje no Brasil
                    </h1>
                    <p className={styles.heroSubtitle}>
                        Você não precisa estar tirando carteira nem ser motorista para participar: queremos ouvir desde quem nunca dirigiu até quem já tem CNH e instrutores da área.
                    </p>
                    <p className={styles.transparencyNote}>
                        Transparência: seus dados nunca serão vendidos ou compartilhados com terceiros. Só entraremos em contato se você escolher entrar na fila de espera ao final.
                    </p>
                </div>
            </section>

            <main className={styles.mainSection}>
                <div className={styles.formCard}>
                    {submitStatus === 'success' ? (
                        <div className={styles.successBox}>
                            <div className={styles.successIconWrap}>
                                <CheckCircle2 size={36} aria-hidden="true" />
                            </div>
                            <h2>Muito obrigado pela sua participação!</h2>
                            <p className={styles.successLead}>
                                Suas respostas ajudam a construir um retrato muito mais realista sobre como as pessoas aprendem a dirigir e como os instrutores trabalham hoje no Brasil.
                            </p>
                            <p className={styles.successPrivacy}>
                                {allowsContactFinal
                                    ? 'Como você escolheu entrar na fila de espera da BePilot, nossa equipe entrará em contato pelo canal informado assim que houver disponibilidade compatível com o seu perfil.'
                                    : 'Como você marcou que não tem interesse em um contato posterior, respeitaremos 100% a sua escolha.'}
                            </p>

                            <div className={styles.successActions}>
                                <Link to="/blog" className={styles.primaryLinkBtn}>
                                    <BookOpen size={17} aria-hidden="true" />
                                    <span>Ler Notícias e Guias no Blog BePilot</span>
                                </Link>
                                <Link to="/" className={styles.secondaryLinkBtn}>
                                    <span>Voltar à Página Inicial</span>
                                </Link>
                            </div>
                        </div>
                    ) : (
                        <>
                            {/* Barra de Progresso Limpa em 3 Etapas */}
                            <div className={styles.stepper} role="navigation" aria-label="Etapas do Mapa de Perfil">
                                {[
                                    { num: 1, label: '1. Contexto & Momento' },
                                    { num: 2, label: '2. Sua Trilha' },
                                    { num: 3, label: '3. Preferência de Contato' },
                                ].map((s) => (
                                    <button
                                        key={s.num}
                                        type="button"
                                        className={`${styles.stepPill} ${activeStep === s.num ? styles.stepActive : ''} ${activeStep > s.num ? styles.stepDone : ''}`}
                                        onClick={() => {
                                            if (s.num < activeStep) setActiveStep(s.num);
                                        }}
                                    >
                                        <span className={styles.stepNum}>{s.num}</span>
                                        <span>{s.label}</span>
                                    </button>
                                ))}
                            </div>

                            <form onSubmit={handleSubmit} noValidate>
                                {/* ================= ETAPA 1 — SEÇÃO 1 DO APPS SCRIPT ================= */}
                                {activeStep === 1 && (
                                    <div className={styles.stepContent}>
                                        <div className={styles.twoColGrid}>
                                            <div className={styles.questionBlock}>
                                                <label className={styles.questionLabel} htmlFor="pm_name">
                                                    Como podemos te chamar? (Nome) *
                                                </label>
                                                <input
                                                    id="pm_name"
                                                    type="text"
                                                    placeholder="Seu nome"
                                                    value={form.name}
                                                    onChange={(e) => setField('name', e.target.value)}
                                                    className={`${styles.textInput} ${errors.name ? styles.inputError : ''}`}
                                                />
                                                {errors.name && <span className={styles.errorText}>{errors.name}</span>}
                                            </div>

                                            <div className={styles.questionBlock}>
                                                <label className={styles.questionLabel} htmlFor="pm_email">
                                                    Seu E-mail *
                                                </label>
                                                <input
                                                    id="pm_email"
                                                    type="email"
                                                    placeholder="seuemail@exemplo.com"
                                                    value={form.email}
                                                    onChange={(e) => setField('email', e.target.value)}
                                                    className={`${styles.textInput} ${errors.email ? styles.inputError : ''}`}
                                                />
                                                {errors.email && <span className={styles.errorText}>{errors.email}</span>}
                                            </div>
                                        </div>

                                        <div className={styles.twoColGrid}>
                                            <div className={styles.questionBlock}>
                                                <label className={styles.questionLabel} htmlFor="pm_phone">
                                                    WhatsApp com DDD (Opcional)
                                                </label>
                                                <input
                                                    id="pm_phone"
                                                    type="tel"
                                                    placeholder="Exemplo: (21) 99999-9999"
                                                    value={form.phone}
                                                    onChange={(e) => setField('phone', e.target.value)}
                                                    className={styles.textInput}
                                                />
                                                <span className={styles.helperText}>
                                                    Apenas se quiser entrar na fila de espera para receber nosso contato ao final.
                                                </span>
                                            </div>

                                            <div className={styles.questionBlock}>
                                                <label className={styles.questionLabel} htmlFor="pm_city_neigh">
                                                    1b. Em qual cidade e bairro você mora atualmente?
                                                </label>
                                                <div className={styles.inputWithIcon}>
                                                    <MapPin size={17} aria-hidden="true" />
                                                    <input
                                                        id="pm_city_neigh"
                                                        type="text"
                                                        placeholder="Ex: Rio de Janeiro - Campo Grande"
                                                        value={form.city_neighborhood}
                                                        onChange={(e) => setField('city_neighborhood', e.target.value)}
                                                    />
                                                </div>
                                            </div>
                                        </div>

                                        <div className={styles.questionBlock}>
                                            <label className={styles.questionLabel}>
                                                1a. Para começarmos, qual é a sua faixa etária? *
                                            </label>
                                            <div className={styles.pillsRow}>
                                                {AGE_RANGES.map((age) => (
                                                    <button
                                                        key={age}
                                                        type="button"
                                                        className={`${styles.optionPill} ${form.age_range === age ? styles.optionPillSelected : ''}`}
                                                        onClick={() => setField('age_range', age)}
                                                    >
                                                        {age}
                                                    </button>
                                                ))}
                                            </div>
                                            {errors.age_range && <span className={styles.errorText}>{errors.age_range}</span>}
                                        </div>

                                        <div className={styles.questionBlock}>
                                            <label className={styles.questionLabel}>
                                                2. No seu dia a dia atual, como você costuma se locomover na maior parte dos compromissos? *
                                            </label>
                                            <div className={styles.checkListGrid}>
                                                {COMMUTE_OPTIONS.map((opt) => (
                                                    <label key={opt} className={styles.checkRow}>
                                                        <input
                                                            type="checkbox"
                                                            checked={form.daily_commute.includes(opt)}
                                                            onChange={() => toggleCheckbox('daily_commute', opt)}
                                                        />
                                                        <span>{opt}</span>
                                                    </label>
                                                ))}
                                            </div>
                                            {errors.daily_commute && (
                                                <span className={styles.errorText}>{errors.daily_commute}</span>
                                            )}
                                        </div>

                                        <div className={styles.questionBlock}>
                                            <div className={styles.labelHeader}>
                                                <label className={styles.questionLabel}>
                                                    3. Na sua opinião, o que costuma ser mais desafiador para aprender a dirigir bem no Brasil? *
                                                </label>
                                                <span className={styles.counterTag}>
                                                    Escolha até 2 ({form.main_learning_challenges.length}/2)
                                                </span>
                                            </div>
                                            <div className={styles.checkListGrid}>
                                                {CHALLENGE_OPTIONS.map((opt) => {
                                                    const checked = form.main_learning_challenges.includes(opt);
                                                    const disabled =
                                                        !checked && form.main_learning_challenges.length >= 2;
                                                    return (
                                                        <label
                                                            key={opt}
                                                            className={`${styles.checkRow} ${disabled ? styles.checkDisabled : ''}`}
                                                        >
                                                            <input
                                                                type="checkbox"
                                                                checked={checked}
                                                                disabled={disabled}
                                                                onChange={() =>
                                                                    toggleCheckbox('main_learning_challenges', opt, 2)
                                                                }
                                                            />
                                                            <span>{opt}</span>
                                                        </label>
                                                    );
                                                })}
                                            </div>
                                            {errors.main_learning_challenges && (
                                                <span className={styles.errorText}>{errors.main_learning_challenges}</span>
                                            )}
                                        </div>

                                        <div className={styles.questionBlock}>
                                            <label className={styles.questionLabel}>
                                                4. Pensando no seu momento atual, qual destas frases descreve melhor a sua situação em relação à CNH e à direção? *
                                            </label>
                                            <div className={styles.routerCards}>
                                                {TRACK_ROUTER_OPTIONS.map((track) => (
                                                    <button
                                                        key={track.id}
                                                        type="button"
                                                        className={`${styles.choiceCard} ${form.profile_track === track.id ? styles.choiceSelected : ''}`}
                                                        onClick={() => setField('profile_track', track.id)}
                                                    >
                                                        <span className={styles.trackBadge}>{track.tag}</span>
                                                        <strong>{track.label}</strong>
                                                    </button>
                                                ))}
                                            </div>
                                            {errors.profile_track && (
                                                <span className={styles.errorText}>{errors.profile_track}</span>
                                            )}
                                        </div>

                                        <div className={styles.stepFooter}>
                                            <div />
                                            <button
                                                type="button"
                                                className={styles.nextBtn}
                                                onClick={() => handleAdvance(2)}
                                            >
                                                <span>Continuar para Minha Trilha</span>
                                                <ArrowRight size={18} aria-hidden="true" />
                                            </button>
                                        </div>
                                    </div>
                                )}

                                {/* ================= ETAPA 2 — TRILHA CONDICIONAL ================= */}
                                {activeStep === 2 && (
                                    <div className={styles.stepContent}>
                                        {/* SEÇÃO 2 — GRUPO A: PRIMEIRA HABILITAÇÃO */}
                                        {form.profile_track === 'FIRST_CNH' && (
                                            <>
                                                <div className={styles.verifiedNoteBox}>
                                                    <div className={styles.noteHeader}>
                                                        <Info size={18} aria-hidden="true" />
                                                        <strong>Você sabia? (Informação verificada em 18/11/2026)</strong>
                                                    </div>
                                                    <p>
                                                        Com a Resolução CONTRAN nº 1.020/2025 (programa CNH do Brasil — Portal Gov.br), o curso teórico passou a ser gratuito pelo aplicativo oficial, o prazo de validade do processo deixou de expirar em 12 meses e a carga obrigatória antiga de 20 aulas práticas foi substituída por um mínimo de 2 horas práticas, que podem ser feitas em autoescola ou com instrutor autônomo credenciado pelo Detran do seu estado. As taxas de exames e regras operacionais continuam variando conforme cada Detran estadual.
                                                    </p>
                                                </div>

                                                <div className={styles.questionBlock}>
                                                    <label className={styles.questionLabel}>
                                                        5. Nos últimos 12 meses, você chegou a dar algum passo concreto para tirar a sua CNH? *
                                                    </label>
                                                    <div className={styles.radioList}>
                                                        {Q5_STEPS_TAKEN.map((opt) => (
                                                            <button
                                                                key={opt}
                                                                type="button"
                                                                className={`${styles.radioRowBtn} ${form.q5_steps_taken === opt ? styles.radioSelected : ''}`}
                                                                onClick={() => setField('q5_steps_taken', opt)}
                                                            >
                                                                {opt}
                                                            </button>
                                                        ))}
                                                    </div>
                                                    {errors.q5_steps_taken && (
                                                        <span className={styles.errorText}>{errors.q5_steps_taken}</span>
                                                    )}
                                                </div>

                                                <div className={styles.questionBlock}>
                                                    <div className={styles.labelHeader}>
                                                        <label className={styles.questionLabel}>
                                                            6. O que mais pesou até hoje para você ainda não ter concluído (ou iniciado) sua habilitação? *
                                                        </label>
                                                        <span className={styles.counterTag}>Marque até 3 ({q6Count}/3)</span>
                                                    </div>
                                                    <div className={styles.checkListGrid}>
                                                        {Q6_OBSTACLES.map((opt) => {
                                                            const checked = form.q6_obstacles.includes(opt);
                                                            const disabled = !checked && q6Count >= 3;
                                                            return (
                                                                <label
                                                                    key={opt}
                                                                    className={`${styles.checkRow} ${disabled ? styles.checkDisabled : ''}`}
                                                                >
                                                                    <input
                                                                        type="checkbox"
                                                                        checked={checked}
                                                                        disabled={disabled}
                                                                        onChange={() => {
                                                                            if (!checked && q6Count >= 3) return;
                                                                            toggleCheckbox('q6_obstacles', opt, 3);
                                                                        }}
                                                                    />
                                                                    <span>{opt}</span>
                                                                </label>
                                                            );
                                                        })}

                                                        <label
                                                            className={`${styles.checkRow} ${!form.q6_other_enabled && q6Count >= 3 ? styles.checkDisabled : ''}`}
                                                        >
                                                            <input
                                                                type="checkbox"
                                                                checked={form.q6_other_enabled}
                                                                disabled={!form.q6_other_enabled && q6Count >= 3}
                                                                onChange={() =>
                                                                    toggleOtherField('q6_obstacles', 'q6_other_enabled', 3)
                                                                }
                                                            />
                                                            <span>Outro motivo</span>
                                                        </label>
                                                    </div>
                                                    {form.q6_other_enabled && (
                                                        <input
                                                            type="text"
                                                            placeholder="Escreva qual outro obstáculo..."
                                                            value={form.q6_other_text}
                                                            onChange={(e) => setField('q6_other_text', e.target.value)}
                                                            className={styles.textInput}
                                                        />
                                                    )}
                                                    {errors.q6_obstacles && (
                                                        <span className={styles.errorText}>{errors.q6_obstacles}</span>
                                                    )}
                                                </div>

                                                <div className={styles.questionBlock}>
                                                    <label className={styles.questionLabel}>
                                                        7. Antes de ler a nota acima, você já sabia que hoje é possível fazer aulas práticas com um instrutor autônomo credenciado pelo Detran, além das autoescolas tradicionais? *
                                                    </label>
                                                    <div className={styles.radioList}>
                                                        {Q7_AUTONOMOUS_AWARENESS.map((opt) => (
                                                            <button
                                                                key={opt}
                                                                type="button"
                                                                className={`${styles.radioRowBtn} ${form.q7_autonomous_awareness === opt ? styles.radioSelected : ''}`}
                                                                onClick={() => setField('q7_autonomous_awareness', opt)}
                                                            >
                                                                {opt}
                                                            </button>
                                                        ))}
                                                    </div>
                                                    {errors.q7_autonomous_awareness && (
                                                        <span className={styles.errorText}>{errors.q7_autonomous_awareness}</span>
                                                    )}
                                                </div>

                                                <div className={styles.questionBlock}>
                                                    <div className={styles.labelHeader}>
                                                        <label className={styles.questionLabel}>
                                                            8. Imagine que você decidisse fazer aulas práticas com um instrutor independente credenciado pelo Detran. O que seria MAIS importante para se sentir seguro(a)? *
                                                        </label>
                                                        <span className={styles.counterTag}>
                                                            Até 3 itens ({form.q8_trust_factors.length}/3)
                                                        </span>
                                                    </div>
                                                    <div className={styles.checkListGrid}>
                                                        {Q8_TRUST_FACTORS.map((opt) => {
                                                            const checked = form.q8_trust_factors.includes(opt);
                                                            const disabled = !checked && form.q8_trust_factors.length >= 3;
                                                            return (
                                                                <label
                                                                    key={opt}
                                                                    className={`${styles.checkRow} ${disabled ? styles.checkDisabled : ''}`}
                                                                >
                                                                    <input
                                                                        type="checkbox"
                                                                        checked={checked}
                                                                        disabled={disabled}
                                                                        onChange={() =>
                                                                            toggleCheckbox('q8_trust_factors', opt, 3)
                                                                        }
                                                                    />
                                                                    <span>{opt}</span>
                                                                </label>
                                                            );
                                                        })}
                                                    </div>
                                                    {errors.q8_trust_factors && (
                                                        <span className={styles.errorText}>{errors.q8_trust_factors}</span>
                                                    )}
                                                </div>

                                                <div className={styles.questionBlock}>
                                                    <label className={styles.questionLabel} htmlFor="q9_open">
                                                        9. Se você pudesse tirar uma única dúvida hoje com alguém que entende tudo sobre como tirar a 1ª CNH — ou mudar uma coisa que te desanima nesse processo — o que seria? (Opcional)
                                                    </label>
                                                    <textarea
                                                        id="q9_open"
                                                        rows="3"
                                                        placeholder="Sua dúvida ou sugestão..."
                                                        value={form.q9_open_question}
                                                        onChange={(e) => setField('q9_open_question', e.target.value)}
                                                        className={styles.textareaInput}
                                                    />
                                                </div>

                                                <div className={styles.questionBlock}>
                                                    <label className={styles.questionLabel}>
                                                        10. Pensando de forma realista no seu momento de vida, qual destas opções melhor reflete seus planos sobre a CNH? *
                                                    </label>
                                                    <div className={styles.radioList}>
                                                        {Q10_READINESS.map((opt) => (
                                                            <button
                                                                key={opt}
                                                                type="button"
                                                                className={`${styles.radioRowBtn} ${form.q10_readiness === opt ? styles.radioSelected : ''}`}
                                                                onClick={() => setField('q10_readiness', opt)}
                                                            >
                                                                {opt}
                                                            </button>
                                                        ))}
                                                    </div>
                                                    {errors.q10_readiness && (
                                                        <span className={styles.errorText}>{errors.q10_readiness}</span>
                                                    )}
                                                </div>
                                            </>
                                        )}

                                        {/* SEÇÃO 3 — GRUPO B: JÁ TEM CNH MAS DIRIGE POUCO */}
                                        {form.profile_track === 'LICENSED_INACTIVE' && (
                                            <>
                                                <div className={styles.verifiedNoteBox}>
                                                    <div className={styles.noteHeader}>
                                                        <Info size={18} aria-hidden="true" />
                                                        <strong>Você não está sozinho(a)</strong>
                                                    </div>
                                                    <p>
                                                        Muita gente passa na prova do Detran, mas só descobre depois que dirigir no trânsito real — em ladeiras, estacionamentos apertados e avenidas movimentadas — exige um tipo de treino diferente do exame. Quem já possui CNH válida pode fazer aulas práticas de aperfeiçoamento para ganhar segurança (no carro do instrutor ou no próprio veículo), sem precisar abrir nenhum processo novo no Detran.
                                                    </p>
                                                </div>

                                                <div className={styles.questionBlock}>
                                                    <label className={styles.questionLabel}>
                                                        11. Quando você pensa em pegar o carro sozinho(a) no trânsito do dia a dia, qual destas situações mais se aproxima do que você sente? *
                                                    </label>
                                                    <div className={styles.radioList}>
                                                        {Q11_FEELING.map((opt) => (
                                                            <button
                                                                key={opt}
                                                                type="button"
                                                                className={`${styles.radioRowBtn} ${form.q11_feeling === opt ? styles.radioSelected : ''}`}
                                                                onClick={() => setField('q11_feeling', opt)}
                                                            >
                                                                {opt}
                                                            </button>
                                                        ))}
                                                    </div>
                                                    {errors.q11_feeling && (
                                                        <span className={styles.errorText}>{errors.q11_feeling}</span>
                                                    )}
                                                </div>

                                                <div className={styles.questionBlock}>
                                                    <label className={styles.questionLabel}>
                                                        12. Desde que você tirou a CNH, o que você já tentou fazer para ganhar prática no volante? *
                                                    </label>
                                                    <div className={styles.checkListGrid}>
                                                        {Q12_TRIED.map((opt) => (
                                                            <label key={opt} className={styles.checkRow}>
                                                                <input
                                                                    type="checkbox"
                                                                    checked={form.q12_tried_actions.includes(opt)}
                                                                    onChange={() => toggleCheckbox('q12_tried_actions', opt)}
                                                                />
                                                                <span>{opt}</span>
                                                            </label>
                                                        ))}
                                                    </div>
                                                    {errors.q12_tried_actions && (
                                                        <span className={styles.errorText}>{errors.q12_tried_actions}</span>
                                                    )}
                                                </div>

                                                <div className={styles.questionBlock}>
                                                    <label className={styles.questionLabel}>
                                                        13. Imagine que você decidisse fazer algumas aulas práticas focadas em ganhar confiança no seu dia a dia. Qual formato faria mais sentido? *
                                                    </label>
                                                    <div className={styles.radioList}>
                                                        {Q13_FORMAT.map((opt) => (
                                                            <button
                                                                key={opt}
                                                                type="button"
                                                                className={`${styles.radioRowBtn} ${form.q13_preferred_format === opt ? styles.radioSelected : ''}`}
                                                                onClick={() => setField('q13_preferred_format', opt)}
                                                            >
                                                                {opt}
                                                            </button>
                                                        ))}
                                                    </div>
                                                    {errors.q13_preferred_format && (
                                                        <span className={styles.errorText}>{errors.q13_preferred_format}</span>
                                                    )}
                                                </div>

                                                <div className={styles.questionBlock}>
                                                    <div className={styles.labelHeader}>
                                                        <label className={styles.questionLabel}>
                                                            14. Se você fosse escolher um(a) instrutor(a) particular para voltar a dirigir, o que mais faria você confiar nessa pessoa? *
                                                        </label>
                                                        <span className={styles.counterTag}>
                                                            Até 3 opções ({form.q14_trust_factors.length}/3)
                                                        </span>
                                                    </div>
                                                    <div className={styles.checkListGrid}>
                                                        {Q14_TRUST.map((opt) => {
                                                            const checked = form.q14_trust_factors.includes(opt);
                                                            const disabled = !checked && form.q14_trust_factors.length >= 3;
                                                            return (
                                                                <label
                                                                    key={opt}
                                                                    className={`${styles.checkRow} ${disabled ? styles.checkDisabled : ''}`}
                                                                >
                                                                    <input
                                                                        type="checkbox"
                                                                        checked={checked}
                                                                        disabled={disabled}
                                                                        onChange={() =>
                                                                            toggleCheckbox('q14_trust_factors', opt, 3)
                                                                        }
                                                                    />
                                                                    <span>{opt}</span>
                                                                </label>
                                                            );
                                                        })}
                                                    </div>
                                                    {errors.q14_trust_factors && (
                                                        <span className={styles.errorText}>{errors.q14_trust_factors}</span>
                                                    )}
                                                </div>

                                                <div className={styles.questionBlock}>
                                                    <label className={styles.questionLabel} htmlFor="q15_open">
                                                        15. Se você já tentou dirigir depois de habilitado(a) e desistiu ou travou em algum momento, qual foi a situação que mais te incomodou? (Opcional)
                                                    </label>
                                                    <textarea
                                                        id="q15_open"
                                                        rows="3"
                                                        placeholder="Ex: uma ladeira, alguém gritando no carona, estacionar em garagem ou buzinas..."
                                                        value={form.q15_open_trigger}
                                                        onChange={(e) => setField('q15_open_trigger', e.target.value)}
                                                        className={styles.textareaInput}
                                                    />
                                                </div>

                                                <div className={styles.questionBlock}>
                                                    <label className={styles.questionLabel}>
                                                        16. Hoje, qual é a sua disposição real em relação a voltar a dirigir com mais segurança? *
                                                    </label>
                                                    <div className={styles.radioList}>
                                                        {Q16_READINESS.map((opt) => (
                                                            <button
                                                                key={opt}
                                                                type="button"
                                                                className={`${styles.radioRowBtn} ${form.q16_readiness === opt ? styles.radioSelected : ''}`}
                                                                onClick={() => setField('q16_readiness', opt)}
                                                            >
                                                                {opt}
                                                            </button>
                                                        ))}
                                                    </div>
                                                    {errors.q16_readiness && (
                                                        <span className={styles.errorText}>{errors.q16_readiness}</span>
                                                    )}
                                                </div>
                                            </>
                                        )}

                                        {/* SEÇÃO 4 — GRUPO C: INSTRUTORES EM ATIVIDADE */}
                                        {form.profile_track === 'ACTIVE_INSTRUCTOR' && (
                                            <>
                                                <div className={styles.verifiedNoteBox}>
                                                    <div className={styles.noteHeader}>
                                                        <Info size={18} aria-hidden="true" />
                                                        <strong>Panorama atual da profissão (Verificado em 18/11/2026)</strong>
                                                    </div>
                                                    <p>
                                                        A Lei Federal nº 12.302/2010 e a Resolução CONTRAN nº 1.020/2025 regulamentam a atuação do instrutor tanto vinculado a CFCs quanto de forma autônoma, mediante credenciamento no Detran estadual. As regras práticas — como documentação no SEI, validade da autorização, uso de duplo comando e registro no Portal da Senatran — variam de estado para estado (como nas portarias vigentes no RJ, SP, GO e RS).
                                                    </p>
                                                </div>

                                                <div className={styles.questionBlock}>
                                                    <label className={styles.questionLabel}>
                                                        17. Como você atua profissionalmente como instrutor(a) de trânsito hoje? *
                                                    </label>
                                                    <div className={styles.radioList}>
                                                        {Q17_CURRENT_ROLE.map((opt) => (
                                                            <button
                                                                key={opt}
                                                                type="button"
                                                                className={`${styles.radioRowBtn} ${form.q17_current_role === opt ? styles.radioSelected : ''}`}
                                                                onClick={() => setField('q17_current_role', opt)}
                                                            >
                                                                {opt}
                                                            </button>
                                                        ))}
                                                    </div>
                                                    {errors.q17_current_role && (
                                                        <span className={styles.errorText}>{errors.q17_current_role}</span>
                                                    )}
                                                </div>

                                                <div className={styles.questionBlock}>
                                                    <label className={styles.questionLabel}>
                                                        18. Quando você atende alunos por conta própria (ou imagina atender), como costuma conseguir esses alunos e organizar sua agenda? *
                                                    </label>
                                                    <div className={styles.checkListGrid}>
                                                        {Q18_ACQUISITION.map((opt) => (
                                                            <label key={opt} className={styles.checkRow}>
                                                                <input
                                                                    type="checkbox"
                                                                    checked={form.q18_student_acquisition.includes(opt)}
                                                                    onChange={() => toggleCheckbox('q18_student_acquisition', opt)}
                                                                />
                                                                <span>{opt}</span>
                                                            </label>
                                                        ))}
                                                    </div>
                                                    {errors.q18_student_acquisition && (
                                                        <span className={styles.errorText}>{errors.q18_student_acquisition}</span>
                                                    )}
                                                </div>

                                                <div className={styles.questionBlock}>
                                                    <div className={styles.labelHeader}>
                                                        <label className={styles.questionLabel}>
                                                            19. Na sua rotina atual, quais são os maiores desafios ou desgastes do seu trabalho como instrutor(a)? *
                                                        </label>
                                                        <span className={styles.counterTag}>Marque até 3 ({q19Count}/3)</span>
                                                    </div>
                                                    <div className={styles.checkListGrid}>
                                                        {Q19_PAINS.map((opt) => {
                                                            const checked = form.q19_daily_pains.includes(opt);
                                                            const disabled = !checked && q19Count >= 3;
                                                            return (
                                                                <label
                                                                    key={opt}
                                                                    className={`${styles.checkRow} ${disabled ? styles.checkDisabled : ''}`}
                                                                >
                                                                    <input
                                                                        type="checkbox"
                                                                        checked={checked}
                                                                        disabled={disabled}
                                                                        onChange={() => {
                                                                            if (!checked && q19Count >= 3) return;
                                                                            toggleCheckbox('q19_daily_pains', opt, 3);
                                                                        }}
                                                                    />
                                                                    <span>{opt}</span>
                                                                </label>
                                                            );
                                                        })}

                                                        <label
                                                            className={`${styles.checkRow} ${!form.q19_other_enabled && q19Count >= 3 ? styles.checkDisabled : ''}`}
                                                        >
                                                            <input
                                                                type="checkbox"
                                                                checked={form.q19_other_enabled}
                                                                disabled={!form.q19_other_enabled && q19Count >= 3}
                                                                onChange={() =>
                                                                    toggleOtherField('q19_daily_pains', 'q19_other_enabled', 3)
                                                                }
                                                            />
                                                            <span>Outro desafio</span>
                                                        </label>
                                                    </div>
                                                    {form.q19_other_enabled && (
                                                        <input
                                                            type="text"
                                                            placeholder="Descreva qual outro desafio..."
                                                            value={form.q19_other_text}
                                                            onChange={(e) => setField('q19_other_text', e.target.value)}
                                                            className={styles.textInput}
                                                        />
                                                    )}
                                                    {errors.q19_daily_pains && (
                                                        <span className={styles.errorText}>{errors.q19_daily_pains}</span>
                                                    )}
                                                </div>

                                                <div className={styles.questionBlock}>
                                                    <div className={styles.labelHeader}>
                                                        <label className={styles.questionLabel}>
                                                            20. Imagine uma plataforma digital que conectasse alunos da sua região diretamente a instrutores credenciados. O que seria indispensável para você? *
                                                        </label>
                                                        <span className={styles.counterTag}>
                                                            Até 3 itens ({form.q20_platform_must_haves.length}/3)
                                                        </span>
                                                    </div>
                                                    <div className={styles.checkListGrid}>
                                                        {Q20_MUST_HAVES.map((opt) => {
                                                            const checked = form.q20_platform_must_haves.includes(opt);
                                                            const disabled =
                                                                !checked && form.q20_platform_must_haves.length >= 3;
                                                            return (
                                                                <label
                                                                    key={opt}
                                                                    className={`${styles.checkRow} ${disabled ? styles.checkDisabled : ''}`}
                                                                >
                                                                    <input
                                                                        type="checkbox"
                                                                        checked={checked}
                                                                        disabled={disabled}
                                                                        onChange={() =>
                                                                            toggleCheckbox('q20_platform_must_haves', opt, 3)
                                                                        }
                                                                    />
                                                                    <span>{opt}</span>
                                                                </label>
                                                            );
                                                        })}
                                                    </div>
                                                    {errors.q20_platform_must_haves && (
                                                        <span className={styles.errorText}>{errors.q20_platform_must_haves}</span>
                                                    )}
                                                </div>

                                                <div className={styles.questionBlock}>
                                                    <label className={styles.questionLabel} htmlFor="q21_open">
                                                        21. O que você acha que as empresas de tecnologia ou o próprio Detran ainda não entenderam sobre a realidade de quem passa o dia dentro do carro ensinando alunos? (Opcional)
                                                    </label>
                                                    <textarea
                                                        id="q21_open"
                                                        rows="3"
                                                        placeholder="Compartilhe sua visão da prática..."
                                                        value={form.q21_open_feedback}
                                                        onChange={(e) => setField('q21_open_feedback', e.target.value)}
                                                        className={styles.textareaInput}
                                                    />
                                                </div>

                                                <div className={styles.questionBlock}>
                                                    <label className={styles.questionLabel}>
                                                        22. Pensando nos próximos meses, qual destas frases melhor descreve seu interesse em ampliar sua carteira de alunos ou atuar de forma mais independente? *
                                                    </label>
                                                    <div className={styles.radioList}>
                                                        {Q22_READINESS.map((opt) => (
                                                            <button
                                                                key={opt}
                                                                type="button"
                                                                className={`${styles.radioRowBtn} ${form.q22_readiness === opt ? styles.radioSelected : ''}`}
                                                                onClick={() => setField('q22_readiness', opt)}
                                                            >
                                                                {opt}
                                                            </button>
                                                        ))}
                                                    </div>
                                                    {errors.q22_readiness && (
                                                        <span className={styles.errorText}>{errors.q22_readiness}</span>
                                                    )}
                                                </div>
                                            </>
                                        )}

                                        {/* SEÇÃO 5 — GRUPO D: INTERESSADOS EM ATUAR COMO INSTRUTORES */}
                                        {form.profile_track === 'ASPIRING_INSTRUCTOR' && (
                                            <>
                                                <div className={styles.verifiedNoteBox}>
                                                    <div className={styles.noteHeader}>
                                                        <Info size={18} aria-hidden="true" />
                                                        <strong>Requisitos básicos para atuar legalmente (Verificado em 18/11/2026)</strong>
                                                    </div>
                                                    <p>
                                                        Pela Lei nº 12.302/2010 e diretrizes da CNH do Brasil (Gov.br), para se tornar instrutor de trânsito credenciado é necessário ter no mínimo 21 anos, CNH há pelo menos 2 anos, ensino médio completo, não ter cometido infração gravíssima nos últimos 60 dias, não ter sofrido cassação da CNH e concluir a formação específica de instrutor, além de cumprir o credenciamento exigido pelo Detran do seu estado.
                                                    </p>
                                                </div>

                                                <div className={styles.questionBlock}>
                                                    <div className={styles.labelHeader}>
                                                        <label className={styles.questionLabel}>
                                                            23. O que despertou seu interesse pela possibilidade de atuar como instrutor(a) de direção? *
                                                        </label>
                                                        <span className={styles.counterTag}>
                                                            Até 2 opções ({form.q23_motivation.length}/2)
                                                        </span>
                                                    </div>
                                                    <div className={styles.checkListGrid}>
                                                        {Q23_MOTIVATION.map((opt) => {
                                                            const checked = form.q23_motivation.includes(opt);
                                                            const disabled = !checked && form.q23_motivation.length >= 2;
                                                            return (
                                                                <label
                                                                    key={opt}
                                                                    className={`${styles.checkRow} ${disabled ? styles.checkDisabled : ''}`}
                                                                >
                                                                    <input
                                                                        type="checkbox"
                                                                        checked={checked}
                                                                        disabled={disabled}
                                                                        onChange={() => toggleCheckbox('q23_motivation', opt, 2)}
                                                                    />
                                                                    <span>{opt}</span>
                                                                </label>
                                                            );
                                                        })}
                                                    </div>
                                                    {errors.q23_motivation && (
                                                        <span className={styles.errorText}>{errors.q23_motivation}</span>
                                                    )}
                                                </div>

                                                <div className={styles.questionBlock}>
                                                    <div className={styles.labelHeader}>
                                                        <label className={styles.questionLabel}>
                                                            24. Hoje, o que mais te gera dúvida ou impede de dar o próximo passo nessa área? *
                                                        </label>
                                                        <span className={styles.counterTag}>
                                                            Até 3 opções ({form.q24_main_doubts.length}/3)
                                                        </span>
                                                    </div>
                                                    <div className={styles.checkListGrid}>
                                                        {Q24_DOUBTS.map((opt) => {
                                                            const checked = form.q24_main_doubts.includes(opt);
                                                            const disabled = !checked && form.q24_main_doubts.length >= 3;
                                                            return (
                                                                <label
                                                                    key={opt}
                                                                    className={`${styles.checkRow} ${disabled ? styles.checkDisabled : ''}`}
                                                                >
                                                                    <input
                                                                        type="checkbox"
                                                                        checked={checked}
                                                                        disabled={disabled}
                                                                        onChange={() =>
                                                                            toggleCheckbox('q24_main_doubts', opt, 3)
                                                                        }
                                                                    />
                                                                    <span>{opt}</span>
                                                                </label>
                                                            );
                                                        })}
                                                    </div>
                                                    {errors.q24_main_doubts && (
                                                        <span className={styles.errorText}>{errors.q24_main_doubts}</span>
                                                    )}
                                                </div>

                                                <div className={styles.questionBlock}>
                                                    <label className={styles.questionLabel} htmlFor="q25_open">
                                                        25. Qual informação prática você gostaria de encontrar explicada de forma simples antes de decidir se vale a pena atuar como instrutor(a)? (Opcional)
                                                    </label>
                                                    <textarea
                                                        id="q25_open"
                                                        rows="3"
                                                        placeholder="Sua dúvida prática..."
                                                        value={form.q25_open_info_needed}
                                                        onChange={(e) => setField('q25_open_info_needed', e.target.value)}
                                                        className={styles.textareaInput}
                                                    />
                                                </div>

                                                <div className={styles.questionBlock}>
                                                    <label className={styles.questionLabel}>
                                                        26. Em que momento você diria que está em relação a essa ideia? *
                                                    </label>
                                                    <div className={styles.radioList}>
                                                        {Q26_READINESS.map((opt) => (
                                                            <button
                                                                key={opt}
                                                                type="button"
                                                                className={`${styles.radioRowBtn} ${form.q26_readiness === opt ? styles.radioSelected : ''}`}
                                                                onClick={() => setField('q26_readiness', opt)}
                                                            >
                                                                {opt}
                                                            </button>
                                                        ))}
                                                    </div>
                                                    {errors.q26_readiness && (
                                                        <span className={styles.errorText}>{errors.q26_readiness}</span>
                                                    )}
                                                </div>
                                            </>
                                        )}

                                        {/* SEÇÃO 6 — GRUPO E: COMUNIDADE */}
                                        {form.profile_track === 'COMMUNITY_DRIVER' && (
                                            <>
                                                <div className={styles.questionBlock}>
                                                    <label className={styles.questionLabel}>
                                                        27. Mesmo que você já dirija com tranquilidade (ou não busque CNH agora), você conhece pessoas próximas — familiares, amigos ou colegas — que enfrentam alguma destas situações? *
                                                    </label>
                                                    <div className={styles.checkListGrid}>
                                                        {Q27_KNOWS_PEOPLE.map((opt) => (
                                                            <label key={opt} className={styles.checkRow}>
                                                                <input
                                                                    type="checkbox"
                                                                    checked={form.q27_knows_people.includes(opt)}
                                                                    onChange={() => toggleCheckbox('q27_knows_people', opt)}
                                                                />
                                                                <span>{opt}</span>
                                                            </label>
                                                        ))}
                                                    </div>
                                                    {errors.q27_knows_people && (
                                                        <span className={styles.errorText}>{errors.q27_knows_people}</span>
                                                    )}
                                                </div>

                                                <div className={styles.questionBlock}>
                                                    <label className={styles.questionLabel} htmlFor="q28_open">
                                                        28. Olhando para a sua experiência no trânsito, que conselho ou mudança você acha que mais ajudaria quem está aprendendo a dirigir hoje a se tornar um motorista mais seguro? (Opcional)
                                                    </label>
                                                    <textarea
                                                        id="q28_open"
                                                        rows="3"
                                                        placeholder="Seu conselho ou visão..."
                                                        value={form.q28_open_advice}
                                                        onChange={(e) => setField('q28_open_advice', e.target.value)}
                                                        className={styles.textareaInput}
                                                    />
                                                </div>
                                            </>
                                        )}

                                        <div className={styles.stepFooter}>
                                            <button
                                                type="button"
                                                className={styles.backBtn}
                                                onClick={() => {
                                                    setActiveStep(1);
                                                    window.scrollTo({ top: 90, behavior: 'smooth' });
                                                }}
                                            >
                                                <ArrowLeft size={16} aria-hidden="true" />
                                                <span>Voltar</span>
                                            </button>
                                            <button
                                                type="button"
                                                className={styles.nextBtn}
                                                onClick={() => handleAdvance(3)}
                                            >
                                                <span>Continuar para Encerramento</span>
                                                <ArrowRight size={18} aria-hidden="true" />
                                            </button>
                                        </div>
                                    </div>
                                )}

                                {/* ================= ETAPA 3 — SEÇÃO 7: FILA DE ESPERA & CONTATO ================= */}
                                {activeStep === 3 && (
                                    <div className={styles.stepContent}>
                                        <div className={styles.summaryBanner}>
                                            <strong>Quase pronto, {form.name}!</strong> Escolha abaixo se deseja entrar na fila de espera da BePilot.
                                        </div>

                                        <div className={styles.questionBlock}>
                                            <label className={styles.questionLabel}>
                                                29. Para encerrar: você deseja entrar na fila de espera da BePilot para receber nosso contato pelo WhatsApp ou e-mail assim que houver disponibilidade para o seu perfil? *
                                            </label>
                                            <div className={styles.radioList}>
                                                {Q29_PERMISSIONS.map((opt) => (
                                                    <button
                                                        key={opt}
                                                        type="button"
                                                        className={`${styles.radioRowBtn} ${form.contact_permissions.includes(opt) ? styles.radioSelected : ''}`}
                                                        onClick={() => togglePermission(opt)}
                                                    >
                                                        {opt}
                                                    </button>
                                                ))}
                                            </div>
                                            {errors.contact_permissions && (
                                                <span className={styles.errorText}>{errors.contact_permissions}</span>
                                            )}
                                        </div>

                                        {allowsContactFinal && !form.phone.trim() && (
                                            <div className={styles.questionBlock}>
                                                <label className={styles.questionLabel} htmlFor="pm_phone_late">
                                                    Quer adicionar seu WhatsApp com DDD agora? (Opcional — enviaremos também por e-mail)
                                                </label>
                                                <input
                                                    id="pm_phone_late"
                                                    type="tel"
                                                    placeholder="(21) 99999-9999"
                                                    value={form.phone}
                                                    onChange={(e) => setField('phone', e.target.value)}
                                                    className={styles.textInput}
                                                />
                                            </div>
                                        )}

                                        {submitStatus === 'error' && (
                                            <p className={styles.errorBanner}>
                                                Não foi possível registrar agora. Verifique sua conexão e tente novamente.
                                            </p>
                                        )}

                                        <div className={styles.stepFooter}>
                                            <button
                                                type="button"
                                                className={styles.backBtn}
                                                onClick={() => {
                                                    setActiveStep(2);
                                                    window.scrollTo({ top: 90, behavior: 'smooth' });
                                                }}
                                            >
                                                <ArrowLeft size={16} aria-hidden="true" />
                                                <span>Voltar</span>
                                            </button>
                                            <button type="submit" className={styles.submitBtn} disabled={loading}>
                                                <span>
                                                    {loading ? 'Enviando respostas...' : 'Concluir Mapa de Perfil'}
                                                </span>
                                                <ArrowRight size={18} aria-hidden="true" />
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </form>
                        </>
                    )}
                </div>
            </main>

            <Footer />
        </div>
    );
};

export default FormStudent;

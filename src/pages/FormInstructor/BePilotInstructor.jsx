import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import {
    ShieldCheck,
    MapPin,
    CheckCircle2,
    ArrowRight,
    ArrowDown,
    Search,
    BellRing,
    Calendar,
    Wallet,
    BarChart3,
    Award,
    Plus,
    Minus,
    Check,
} from 'lucide-react';
import styles from './BePilotInstructor.module.css';
import supabase from '../../components/Keys/Keys.jsx';
import Header from '../../components/Header/Header.jsx';
import Footer from '../../components/Footer/Footer.jsx';
import {
    getVisitorId,
    captureAttribution,
    identifyVisitor,
    trackVisitorEvent,
    calculateInstructorLeadScore,
} from '../../utils/telemetry.js';

const EXAM_POLES = [
    { id: 'TUBIACANGA_ILHA', label: 'Tubiacanga (Ilha / Zona Norte)' },
    { id: 'BARRA_JACAREPAGUA', label: 'Barra / Jacarepaguá (Metropolitano)' },
    { id: 'CAMPO_GRANDE_SC', label: 'Campo Grande (Rua Zanon / Arthur Rios)' },
    { id: 'SANTA_CRUZ', label: 'Santa Cruz (Cidade das Crianças)' },
    { id: 'SEPETIBA', label: 'Sepetiba (Praia da Brisa)' },
];

const SERVED_ZONES = [
    { id: 'ZONA_NORTE', label: 'Zona Norte / Ilha / Tijuca' },
    { id: 'BARRA_JPA', label: 'Barra / Jacarepaguá / Recreio' },
    { id: 'ZONA_OESTE', label: 'Campo Grande / Bangu / Santa Cruz' },
    { id: 'ZONA_SUL_CENTRO', label: 'Zona Sul / Centro' },
    { id: 'GRANDE_RIO', label: 'Niterói / São Gonçalo / Baixada (Habilitados)' },
];

const INSTRUCTOR_FAQS = [
    {
        q: 'Preciso sair da autoescola ou deixar meus alunos atuais?',
        a: 'Não. Seus alunos particulares continuam sendo 100% seus e você pode manter seu vínculo atual normalmente. Na BePilot, você abre apenas os horários vagos da sua semana (noites, horário de almoço ou fins de semana) ou usa a plataforma em tempo integral.',
    },
    {
        q: 'É gratuito participar?',
        a: 'Sim. Não há taxa de adesão, nem assinatura mensal fixa e nem fidelidade. Você só tem custo quando realiza aulas intermediadas pela plataforma.',
    },
    {
        q: 'Como funciona o pagamento e a taxa do aplicativo?',
        a: 'Todas as aulas são pagas antecipadamente pelo aluno dentro da plataforma, protegendo você contra calote. A taxa do aplicativo é aplicada por aula realizada sobre o valor que você definir. Dentro do App do Instrutor, você tem uma calculadora transparente e um painel financeiro completo para acompanhar cada ganho e repasse.',
    },
    {
        q: 'Tenho que aceitar todos os pedidos de reserva?',
        a: 'Não. Você tem controle total sobre a sua agenda, os bairros que atende e quais solicitações deseja confirmar antes que qualquer aula seja agendada.',
    },
    {
        q: 'E se o aluno cancelar em cima da hora?',
        a: 'Os cancelamentos seguem regras claras dentro do app, com proteção para o seu horário quando o aluno desmarca fora do prazo mínimo — evitando que você perca tempo e combustível à toa.',
    },
    {
        q: 'Ainda estou no processo de credenciamento / SEI-RJ, posso me cadastrar?',
        a: 'Sim! Você já pode registrar seu perfil no pré-cadastro para garantir espaço na sua região e acompanhar nossas orientações sobre as Portarias 7.065 e 7.082/2026 do Detran-RJ e o Portal da Senatran.',
    },
];

const BePilotInstructor = () => {
    const [searchParams] = useSearchParams();
    const [openFaq, setOpenFaq] = useState(0);

    const [formData, setFormData] = useState({
        credential_status: 'HOMOLOGATED_DO',
        registration_number: '',
        base_neighborhood: searchParams.get('bairro') || '',
        exam_poles: ['BARRA_JACAREPAGUA'],
        served_zones: ['BARRA_JPA'],
        transmission_offered: 'MANUAL',
        has_dual_controls: true,
        accepts_student_car: true,
        weekly_hours: '10_TO_25H',
        has_mei: true,
        current_hour_price: '100',
        name: '',
        phone: '',
        email: '',
        referral_coupon: '',
        notes_or_doubts: '',
    });

    const [errors, setErrors] = useState({});
    const [loading, setLoading] = useState(false);
    const [submitStatus, setSubmitStatus] = useState(null);

    useEffect(() => {
        trackVisitorEvent('page_view', { page: 'seja_instrutor_dedicada' });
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

    const setField = (name, value) => {
        setFormData((prev) => ({
            ...prev,
            [name]: name === 'phone' ? formatPhone(value) : value,
        }));
        if (errors[name]) {
            setErrors((prev) => {
                const copy = { ...prev };
                delete copy[name];
                return copy;
            });
        }
    };

    const toggleArrayItem = (field, item) => {
        setFormData((prev) => {
            const exists = prev[field].includes(item);
            const next = exists
                ? prev[field].filter((x) => x !== item)
                : [...prev[field], item];
            return { ...prev, [field]: next };
        });
    };

    const validateForm = () => {
        const newErrors = {};
        if (!formData.base_neighborhood.trim()) {
            newErrors.base_neighborhood = 'Informe seu bairro principal de atuação.';
        }
        if (!formData.name.trim() || formData.name.trim().length < 3) {
            newErrors.name = 'Informe seu nome completo.';
        }
        const cleanPhone = formData.phone.replace(/\D/g, '');
        if (cleanPhone.length < 10) {
            newErrors.phone = 'Informe um WhatsApp válido com DDD.';
        }
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!validateForm()) return;

        setLoading(true);
        const score = calculateInstructorLeadScore(formData);
        const attribution = captureAttribution();
        const visitorId = getVisitorId();
        const cleanPhone = formData.phone.replace(/\D/g, '');

        identifyVisitor({
            name: formData.name.trim(),
            phone: cleanPhone,
            email: formData.email.trim() || undefined,
            neighborhood: formData.base_neighborhood.trim(),
            role: 'INSTRUCTOR',
        });

        const payload = {
            visitor_id: visitorId,
            name: formData.name.trim(),
            phone: cleanPhone,
            email: formData.email.trim() || null,
            credential_status: formData.credential_status,
            registration_number: formData.registration_number.trim() || null,
            base_neighborhood: formData.base_neighborhood.trim(),
            city: 'Rio de Janeiro',
            uf_state: 'RJ',
            exam_poles: formData.exam_poles,
            served_zones: formData.served_zones,
            transmission_offered: formData.transmission_offered,
            has_dual_controls: formData.has_dual_controls,
            accepts_student_car: formData.accepts_student_car,
            weekly_hours: formData.weekly_hours,
            has_mei: formData.has_mei,
            current_hour_price: formData.current_hour_price ? Number(formData.current_hour_price) : null,
            referral_coupon: formData.referral_coupon.trim() || null,
            notes_or_doubts: formData.notes_or_doubts.trim() || null,
            lead_score: score,
            status: 'completed',
            utm_source: attribution.utm_source || null,
            utm_medium: attribution.utm_medium || null,
            utm_campaign: attribution.utm_campaign || null,
        };

        try {
            const { error } = await supabase.from('market_research_instructor').insert([payload]);

            if (error) {
                await supabase.from('pre_instructor').insert([
                    {
                        name: payload.name,
                        email: payload.email || 'instrutor@bepilot.com.br',
                        cpf: '00000000000',
                        birth_day: '1985-01-01',
                        phone: payload.phone,
                        cep: '20000000',
                        address: payload.exam_poles.join(', '),
                        neighborhood: payload.base_neighborhood,
                        house_number: 'SN',
                        complement: payload.transmission_offered,
                        city: 'Rio de Janeiro',
                        uf_state: 'RJ',
                        cupon_used: payload.referral_coupon || '',
                        group: 1,
                        questions_suggestion: JSON.stringify({
                            credential_status: payload.credential_status,
                            exam_poles: payload.exam_poles,
                            served_zones: payload.served_zones,
                            transmission: payload.transmission_offered,
                            dual_controls: payload.has_dual_controls,
                            student_car: payload.accepts_student_car,
                            weekly_hours: payload.weekly_hours,
                            has_mei: payload.has_mei,
                            hour_price: payload.current_hour_price,
                            notes: payload.notes_or_doubts,
                        }),
                    },
                ]);
            }

            trackVisitorEvent('quiz_completed', {
                role: 'INSTRUCTOR',
                credential_status: payload.credential_status,
                neighborhood: payload.base_neighborhood,
                lead_score: score,
            });

            setSubmitStatus('success');
            const target = document.getElementById('cadastro-instrutor');
            if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        } catch (err) {
            console.error('Erro ao salvar instrutor:', err);
            setSubmitStatus('error');
        } finally {
            setLoading(false);
        }
    };

    const scrollToForm = (e) => {
        e.preventDefault();
        const el = document.getElementById('cadastro-instrutor');
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };

    return (
        <div className={styles.pageContainer}>
            <Header />

            <main>
                {/* 1. Hero B2B Limpo (Dark Navy) */}
                <section className={styles.heroBand}>
                    <div className={styles.container}>
                        <div className={styles.heroInner}>
                            <span className={styles.eyebrowLight}>
                                <ShieldCheck size={15} aria-hidden="true" />
                                PARA INSTRUTORES DE TRÂNSITO CREDENCIADOS
                            </span>
                            <h1 className={styles.heroTitle}>
                                Transforme horários vagos em aulas pagas — sem precisar sair da autoescola.
                            </h1>
                            <p className={styles.heroSubtitle}>
                                Mantenha seus alunos atuais, defina seu preço hora-aula e escolha os dias e bairros em que quer atender. A BePilot traz alunos qualificados com pagamento garantido antes da aula.
                            </p>

                            <div className={styles.heroActions}>
                                <a href="#cadastro-instrutor" onClick={scrollToForm} className={styles.btnPrimaryHero}>
                                    <span>Fazer Pré-Cadastro Gratuito</span>
                                    <ArrowDown size={17} aria-hidden="true" />
                                </a>
                                <Link
                                    to="/mapa-de-perfil?perfil=ACTIVE_INSTRUCTOR"
                                    className={styles.btnGhostHero}
                                >
                                    <span>Responder Pesquisa de Campo Completa</span>
                                    <ArrowRight size={17} aria-hidden="true" />
                                </Link>
                            </div>
                        </div>
                    </div>
                </section>

                {/* 2. Como os alunos chegam até você (Branco) */}
                <section className={styles.whiteBand}>
                    <div className={styles.container}>
                        <header className={styles.sectionHeader}>
                            <span className={styles.eyebrow}>FLUXO DE ALUNOS</span>
                            <h2 className={styles.sectionHeading}>Como os alunos chegam até você</h2>
                        </header>

                        <div className={styles.twoCardsGrid}>
                            <article className={styles.infoCard}>
                                <div className={styles.cardIcon}>
                                    <Search size={22} aria-hidden="true" />
                                </div>
                                <span className={styles.stepTag}>1. Pela busca na sua região</span>
                                <h3>Seu perfil visível para quem está perto</h3>
                                <p>
                                    Alunos do seu bairro encontram seu perfil verificado, veem o câmbio do seu veículo, leem avaliações reais e conferem exatamente os horários que você liberou.
                                </p>
                            </article>

                            <article className={styles.infoCard}>
                                <div className={styles.cardIcon}>
                                    <BellRing size={22} aria-hidden="true" />
                                </div>
                                <span className={styles.stepTag}>2. Por avisos de alunos interessados</span>
                                <h3>Chega de responder curiosos no WhatsApp</h3>
                                <p>
                                    Quando um aluno do seu polo ou bairro mapeia o perfil na plataforma, você recebe demanda filtrada por objetivo e disponibilidade — pronta para agendar.
                                </p>
                            </article>
                        </div>
                    </div>
                </section>

                {/* 3. Por que dar aulas pela BePilot (Off-White #F7F9FC) */}
                <section className={styles.surfaceBand}>
                    <div className={styles.container}>
                        <header className={styles.sectionHeader}>
                            <span className={styles.eyebrow}>AUTONOMIA E SEGURANÇA</span>
                            <h2 className={styles.sectionHeading}>Por que dar aulas pela BePilot</h2>
                        </header>

                        <div className={styles.fourCardsGrid}>
                            <article className={styles.benefitCard}>
                                <div className={styles.cardIcon}>
                                    <Calendar size={22} aria-hidden="true" />
                                </div>
                                <h3>Você define horários e preços</h3>
                                <p>
                                    Abra apenas suas janelas livres (almoço, noite, fins de semana) ou atue em tempo integral. Seus alunos particulares atuais continuam 100% seus.
                                </p>
                            </article>

                            <article className={styles.benefitCard}>
                                <div className={styles.cardIcon}>
                                    <Wallet size={22} aria-hidden="true" />
                                </div>
                                <h3>Pagamento garantido antes da aula</h3>
                                <p>
                                    Todas as aulas são pré-pagas pelo aluno na plataforma com liberação por código PIN e regras claras de proteção contra cancelamento de última hora.
                                </p>
                            </article>

                            <article className={styles.benefitCard}>
                                <div className={styles.cardIcon}>
                                    <BarChart3 size={22} aria-hidden="true" />
                                </div>
                                <h3>Taxa transparente & Painel Financeiro no App</h3>
                                <p>
                                    Cadastro gratuito e sem mensalidade fixa. A taxa do aplicativo é aplicada por aula realizada, e dentro do <strong>App do Instrutor</strong> você tem uma <strong>calculadora e um painel financeiro completo</strong> para acompanhar seus ganhos.
                                </p>
                            </article>

                            <article className={styles.benefitCard}>
                                <div className={styles.cardIcon}>
                                    <Award size={22} aria-hidden="true" />
                                </div>
                                <h3>Reputação e suporte regulatório</h3>
                                <p>
                                    Exiba seu credenciamento do Detran, construa histórico de avaliações reais e conte com orientação sobre as Portarias 7.065, 7.082 e Senatran.
                                </p>
                            </article>
                        </div>
                    </div>
                </section>

                {/* 4. O que você precisa para começar (Branco) */}
                <section className={styles.whiteBand}>
                    <div className={styles.containerNarrow}>
                        <header className={styles.sectionHeader}>
                            <span className={styles.eyebrow}>REQUISITOS SIMPLES</span>
                            <h2 className={styles.sectionHeading}>O que você precisa para começar</h2>
                        </header>

                        <ul className={styles.requirementsList}>
                            <li>
                                <span className={styles.reqCheck} aria-hidden="true">
                                    <Check size={18} />
                                </span>
                                <span>Credenciamento de instrutor de trânsito no Detran (ativo ou em andamento)</span>
                            </li>
                            <li>
                                <span className={styles.reqCheck} aria-hidden="true">
                                    <Check size={18} />
                                </span>
                                <span>CNH regularizada e documentação de identidade e endereço em dia</span>
                            </li>
                            <li>
                                <span className={styles.reqCheck} aria-hidden="true">
                                    <Check size={18} />
                                </span>
                                <span>Veículo regularizado para aulas (ou disponibilidade para ensinar no veículo do aluno)</span>
                            </li>
                            <li>
                                <span className={styles.reqCheck} aria-hidden="true">
                                    <Check size={18} />
                                </span>
                                <span>Disponibilidade para atender alunos na sua região (tempo integral ou meio período)</span>
                            </li>
                        </ul>

                        <div className={styles.guideLinkWrap}>
                            <Link
                                to="/blog/como-se-credenciar-instrutor-autonomo-detran-rj-portaria-7082"
                                className={styles.guideLink}
                            >
                                Ler o Guia Técnico da Portaria Detran-RJ 7.082/2026 →
                            </Link>
                        </div>
                    </div>
                </section>

                {/* 5. FAQ Accordion Dedicado ao Instrutor (Off-White) */}
                <section className={styles.surfaceBand}>
                    <div className={styles.containerNarrow}>
                        <header className={styles.sectionHeader}>
                            <span className={styles.eyebrow}>PERGUNTAS FREQUENTES</span>
                            <h2 className={styles.sectionHeading}>Dúvidas comuns de instrutores</h2>
                        </header>

                        <div className={styles.faqList}>
                            {INSTRUCTOR_FAQS.map((item, idx) => {
                                const isOpen = openFaq === idx;
                                return (
                                    <div
                                        key={item.q}
                                        className={`${styles.faqItem} ${isOpen ? styles.faqItemOpen : ''}`}
                                    >
                                        <button
                                            type="button"
                                            className={styles.faqTrigger}
                                            onClick={() => setOpenFaq((p) => (p === idx ? -1 : idx))}
                                            aria-expanded={isOpen}
                                        >
                                            <span>{item.q}</span>
                                            <span className={styles.faqIcon} aria-hidden="true">
                                                {isOpen ? <Minus size={17} /> : <Plus size={17} />}
                                            </span>
                                        </button>
                                        {isOpen && (
                                            <div className={styles.faqAnswer}>
                                                <p>{item.a}</p>
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </section>

                {/* 6. Formulário de Pré-Cadastro de Instrutor (Branco) */}
                <section id="cadastro-instrutor" className={styles.whiteBand}>
                    <div className={styles.containerForm}>
                        <div className={styles.formCard}>
                            {submitStatus === 'success' ? (
                                <div className={styles.successContainer}>
                                    <div className={styles.successIcon}>
                                        <CheckCircle2 size={36} aria-hidden="true" />
                                    </div>
                                    <h2>Pré-cadastro de Instrutor Registrado!</h2>
                                    <p>
                                        Recebemos o mapeamento da sua região ({formData.base_neighborhood}) e estrutura veicular. Nossa equipe entrará em contato pelo WhatsApp para alinhar a demanda do seu bairro e acesso ao painel financeiro do app.
                                    </p>

                                    <a
                                        href="https://chat.whatsapp.com/L9BQqgWC4j07MBrNbEd7Ll"
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className={styles.whatsappButton}
                                    >
                                        <span>Entrar no Grupo Oficial de Instrutores RJ</span>
                                        <ArrowRight size={18} aria-hidden="true" />
                                    </a>
                                </div>
                            ) : (
                                <>
                                    <header className={styles.formHeader}>
                                        <span className={styles.eyebrow}>PRÉ-CADASTRO GRATUITO</span>
                                        <h2>Reserve sua região na BePilot</h2>
                                        <p>
                                            Leva menos de 1 minuto. Conte onde você atua para conectarmos alunos da sua região sem custo de adesão.
                                        </p>
                                    </header>

                                    <form onSubmit={handleSubmit} className={styles.form} noValidate>
                                        <div className={styles.fieldGroup}>
                                            <label className={styles.label}>
                                                1. Qual é a sua situação atual como Instrutor de Trânsito? *
                                            </label>
                                            <div className={styles.radioCards}>
                                                {[
                                                    {
                                                        val: 'HOMOLOGATED_DO',
                                                        title: 'Já sou Autônomo credenciado / publicado no Diário Oficial',
                                                    },
                                                    {
                                                        val: 'IN_PROCESS_CNH_BRASIL',
                                                        title: 'Já tenho curso de instrutor e estou em análise no CNH do Brasil / Detran',
                                                    },
                                                    {
                                                        val: 'CFC_MIGRATING',
                                                        title: 'Atuo em Autoescola (CFC) e quero atender horários vagos como autônomo',
                                                    },
                                                    {
                                                        val: 'WANT_TO_BECOME',
                                                        title: 'Estou me formando instrutor de trânsito',
                                                    },
                                                ].map((item) => (
                                                    <button
                                                        key={item.val}
                                                        type="button"
                                                        className={`${styles.radioCard} ${formData.credential_status === item.val ? styles.radioCardActive : ''}`}
                                                        onClick={() => setField('credential_status', item.val)}
                                                    >
                                                        {item.title}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>

                                        <div className={styles.twoCol}>
                                            <div className={styles.fieldGroup}>
                                                <label className={styles.label} htmlFor="inst_neighborhood">
                                                    2. Seu Bairro Base *
                                                </label>
                                                <div className={styles.iconInput}>
                                                    <MapPin size={17} aria-hidden="true" />
                                                    <input
                                                        id="inst_neighborhood"
                                                        type="text"
                                                        placeholder="Ex: Campo Grande, Méier, Barra..."
                                                        value={formData.base_neighborhood}
                                                        onChange={(e) => setField('base_neighborhood', e.target.value)}
                                                        className={errors.base_neighborhood ? styles.inputError : ''}
                                                    />
                                                </div>
                                                {errors.base_neighborhood && (
                                                    <span className={styles.errorText}>{errors.base_neighborhood}</span>
                                                )}
                                            </div>

                                            <div className={styles.fieldGroup}>
                                                <label className={styles.label} htmlFor="inst_transmission">
                                                    3. Câmbio do seu veículo *
                                                </label>
                                                <select
                                                    id="inst_transmission"
                                                    className={styles.selectInput}
                                                    value={formData.transmission_offered}
                                                    onChange={(e) => setField('transmission_offered', e.target.value)}
                                                >
                                                    <option value="MANUAL">Carro Manual</option>
                                                    <option value="AUTOMATIC">Carro Automático</option>
                                                    <option value="BOTH">Atendo em Ambos (Manual e Automático)</option>
                                                </select>
                                            </div>
                                        </div>

                                        <div className={styles.fieldGroup}>
                                            <label className={styles.label}>
                                                4. Quais Polos de Prova do Detran-RJ você atende?
                                            </label>
                                            <div className={styles.multiChips}>
                                                {EXAM_POLES.map((pole) => (
                                                    <button
                                                        key={pole.id}
                                                        type="button"
                                                        className={`${styles.chipBtn} ${formData.exam_poles.includes(pole.id) ? styles.chipBtnActive : ''}`}
                                                        onClick={() => toggleArrayItem('exam_poles', pole.id)}
                                                    >
                                                        {pole.label}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>

                                        <div className={styles.fieldGroup}>
                                            <label className={styles.label}>
                                                5. Regiões onde você atende alunos:
                                            </label>
                                            <div className={styles.multiChips}>
                                                {SERVED_ZONES.map((z) => (
                                                    <button
                                                        key={z.id}
                                                        type="button"
                                                        className={`${styles.chipBtn} ${formData.served_zones.includes(z.id) ? styles.chipBtnActive : ''}`}
                                                        onClick={() => toggleArrayItem('served_zones', z.id)}
                                                    >
                                                        {z.label}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>

                                        <div className={styles.twoCol}>
                                            <div className={styles.fieldGroup}>
                                                <label className={styles.label} htmlFor="weekly_hours">
                                                    6. Disponibilidade Semanal
                                                </label>
                                                <select
                                                    id="weekly_hours"
                                                    className={styles.selectInput}
                                                    value={formData.weekly_hours}
                                                    onChange={(e) => setField('weekly_hours', e.target.value)}
                                                >
                                                    <option value="UP_TO_10H">Até 10h por semana (Horários vagos / extra)</option>
                                                    <option value="10_TO_25H">De 10h a 25h por semana</option>
                                                    <option value="FULL_TIME_30H">Integral (+30h por semana)</option>
                                                </select>
                                            </div>

                                            <div className={styles.fieldGroup}>
                                                <label className={styles.label} htmlFor="current_hour_price">
                                                    Valor médio hora-aula que você cobra (R$)
                                                </label>
                                                <input
                                                    id="current_hour_price"
                                                    type="number"
                                                    placeholder="Ex: 100"
                                                    value={formData.current_hour_price}
                                                    onChange={(e) => setField('current_hour_price', e.target.value)}
                                                    className={styles.textInput}
                                                />
                                            </div>
                                        </div>

                                        <div className={styles.togglesRow}>
                                            <label className={styles.checkLabel}>
                                                <input
                                                    type="checkbox"
                                                    checked={formData.has_dual_controls}
                                                    onChange={(e) => setField('has_dual_controls', e.target.checked)}
                                                />
                                                <span>Meu veículo possui duplo comando instalado</span>
                                            </label>

                                            <label className={styles.checkLabel}>
                                                <input
                                                    type="checkbox"
                                                    checked={formData.accepts_student_car}
                                                    onChange={(e) => setField('accepts_student_car', e.target.checked)}
                                                />
                                                <span>Aceito dar aula no veículo do próprio aluno (Portaria 7.065)</span>
                                            </label>
                                        </div>

                                        <div className={styles.twoCol}>
                                            <div className={styles.fieldGroup}>
                                                <label className={styles.label} htmlFor="inst_name">
                                                    Nome Completo *
                                                </label>
                                                <input
                                                    id="inst_name"
                                                    type="text"
                                                    placeholder="Seu nome completo"
                                                    value={formData.name}
                                                    onChange={(e) => setField('name', e.target.value)}
                                                    className={`${styles.textInput} ${errors.name ? styles.inputError : ''}`}
                                                />
                                                {errors.name && <span className={styles.errorText}>{errors.name}</span>}
                                            </div>

                                            <div className={styles.fieldGroup}>
                                                <label className={styles.label} htmlFor="inst_phone">
                                                    WhatsApp Profissional *
                                                </label>
                                                <input
                                                    id="inst_phone"
                                                    type="tel"
                                                    placeholder="(21) 99999-9999"
                                                    value={formData.phone}
                                                    onChange={(e) => setField('phone', e.target.value)}
                                                    className={`${styles.textInput} ${errors.phone ? styles.inputError : ''}`}
                                                />
                                                {errors.phone && (
                                                    <span className={styles.errorText}>{errors.phone}</span>
                                                )}
                                            </div>
                                        </div>

                                        <div className={styles.fieldGroup}>
                                            <label className={styles.label} htmlFor="inst_email">
                                                E-mail
                                            </label>
                                            <input
                                                id="inst_email"
                                                type="email"
                                                placeholder="seuemail@exemplo.com"
                                                value={formData.email}
                                                onChange={(e) => setField('email', e.target.value)}
                                                className={styles.textInput}
                                            />
                                        </div>

                                        <div className={styles.fieldGroup}>
                                            <label className={styles.label} htmlFor="notes_or_doubts">
                                                Experiência, veículo ou dúvidas sobre credenciamento (Opcional)
                                            </label>
                                            <textarea
                                                id="notes_or_doubts"
                                                rows="2"
                                                placeholder="Ex: Modelo do carro, tempo de atuação como instrutor ou dúvidas sobre o SEI-RJ / Senatran..."
                                                value={formData.notes_or_doubts}
                                                onChange={(e) => setField('notes_or_doubts', e.target.value)}
                                                className={styles.textareaInput}
                                            />
                                        </div>

                                        {submitStatus === 'error' && (
                                            <p className={styles.errorBanner}>
                                                Não foi possível salvar agora. Tente novamente em instantes.
                                            </p>
                                        )}

                                        <button type="submit" className={styles.submitButton} disabled={loading}>
                                            <span>
                                                {loading
                                                    ? 'Registrando pré-cadastro...'
                                                    : 'Concluir Pré-Cadastro Gratuito'}
                                            </span>
                                            <ArrowRight size={18} aria-hidden="true" />
                                        </button>
                                    </form>
                                </>
                            )}
                        </div>
                    </div>
                </section>
            </main>

            <Footer />
        </div>
    );
};

export default BePilotInstructor;

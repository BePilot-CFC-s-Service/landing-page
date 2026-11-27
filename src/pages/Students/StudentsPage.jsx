import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
    ShieldCheck,
    GraduationCap,
    MapPin,
    HeartHandshake,
    Car,
    Bike,
    Compass,
    KeyRound,
    FileCheck,
    Clock,
    Plus,
    Minus,
    ArrowRight,
    Calculator,
} from 'lucide-react';
import Header from '../../components/Header/Header.jsx';
import Footer from '../../components/Footer/Footer.jsx';
import styles from './StudentsPage.module.css';
import { trackVisitorEvent } from '../../utils/telemetry.js';

const SCENARIOS = [
    {
        icon: <GraduationCap size={22} aria-hidden="true" />,
        tag: '1ª Habilitação',
        title: '1ª CNH do Zero',
        desc: 'Comece sem pacote engessado de 20 aulas. Faça o curso teórico grátis no app CNH do Brasil e contrate apenas as aulas práticas que precisa com autônomo.',
    },
    {
        icon: <MapPin size={22} aria-hidden="true" />,
        tag: 'Bancas & Reteste',
        title: 'Aulas Rápidas Pré-Prova & Reteste',
        desc: 'Simulados práticos nos 5 polos da Capital RJ (Tubiacanga, Barra, Campo Grande, Santa Cruz e Sepetiba), aproveitando o teto de 10 pontos e 1º reteste isento de DUDA.',
    },
    {
        icon: <HeartHandshake size={22} aria-hidden="true" />,
        tag: 'Já Habilitados',
        title: 'Destravar Medo (Ladeira e Avenidas)',
        desc: 'Superar tensão no volante, subidas íngremes, garagens apertadas e vias rápidas sem alguém gritando no banco do carona.',
    },
    {
        icon: <Bike size={22} aria-hidden="true" />,
        tag: 'Retorno ao Volante',
        title: 'Home Office & Quem Anda Mais de Moto',
        desc: 'Você já tem CNH AB ou B, mas o carro fica parado por falta de hábito. Retome a confiança com aulas pontuais nos dias em que está livre.',
    },
    {
        icon: <Car size={22} aria-hidden="true" />,
        tag: 'Veículo Próprio',
        title: 'Adaptação ao Carro Próprio',
        desc: 'Acabou de comprar seu carro (manual ou automático)? Pratique diretamente nele com instrutor experiente antes que um descuido vire prejuízo de oficina.',
    },
    {
        icon: <Compass size={22} aria-hidden="true" />,
        tag: 'Casos Específicos',
        title: 'Viagens em Estrada & CNH Vencida +5 anos',
        desc: 'Treino de rodovia e ultrapassagens com foco na família, além de retorno prático para CNH vencida há +5 anos (sem curso teórico pela Res. 1.020).',
    },
];

const GUARANTEES = [
    {
        icon: <KeyRound size={22} aria-hidden="true" />,
        title: 'Pagamento em Custódia via PIN',
        desc: 'Você paga via plataforma e o valor só é liberado ao instrutor após a validação do código PIN presencial da aula.',
    },
    {
        icon: <ShieldCheck size={22} aria-hidden="true" />,
        title: 'Instrutores Verificados no Detran',
        desc: 'Checamos CNH regularizada, credenciamento ativo de instrutor de trânsito e histórico de avaliações reais.',
    },
    {
        icon: <FileCheck size={22} aria-hidden="true" />,
        title: 'Conferência Documental Pré-Exame',
        desc: 'Evite perder a prova antes de ligar o carro (como ocorreu com 20% na 1ª banca autônoma de Tubiacanga).',
    },
    {
        icon: <Clock size={22} aria-hidden="true" />,
        title: 'Regra dos 120 Minutos & Senatran',
        desc: 'Orientação correta de aulas de 60 minutos (evitando trava de 100 min em 2 aulas de 50 min) e lançamento único no Renach.',
    },
];

const STUDENT_FAQS = [
    {
        q: 'Quanto custa uma aula na BePilot?',
        a: 'A BePilot não tabela nem fixa preços. Cada instrutor autônomo define o seu próprio valor hora-aula conforme região, câmbio (manual ou automático) e pacotes. Você vê os valores antes de escolher quem cabe no seu orçamento.',
    },
    {
        q: 'Preciso pagar mensalidade ou fechar um pacote obrigatório de 20 aulas?',
        a: 'Não. Não há mensalidade nem pacote obrigatório de 20 aulas. Pela Resolução Contran 1.020/2025, o mínimo legal para 1ª CNH caiu para 2 horas práticas (120 minutos), e quem já tem CNH não tem mínimo obrigatório — contrata apenas o que precisa.',
    },
    {
        q: 'Os instrutores da plataforma são realmente credenciados pelo Detran?',
        a: 'Sim. Conferimos o credenciamento ativo de instrutor de trânsito junto ao Detran/Senatran (ou publicação no Diário Oficial no RJ), CNH regularizada e documentação do veículo antes de liberar qualquer perfil.',
    },
    {
        q: 'Já tenho CNH e quero perder o medo ou praticar no meu carro. Serve para mim?',
        a: 'Sim! Quem já possui CNH válida não precisa abrir nenhum processo novo no Detran. Você pode fazer aulas sob medida no carro do instrutor ou diretamente no veículo da sua própria família (Portaria Detran-RJ 7.065/2026).',
    },
    {
        q: 'Posso fazer aulas e prova prática em carro automático sem restrição na CNH?',
        a: 'Sim. A Resolução Contran 1.020/2025 autoriza aulas e exame prático da Categoria B em carro automático emitindo a CNH comum, sem restrição para dirigir carros manuais.',
    },
    {
        q: 'Como funciona a regra dos 120 minutos e o 1º reteste isento de DUDA no RJ?',
        a: 'Para liberar a prova prática na 1ª CNH, o sistema exige 120 minutos completos por categoria (2 aulas de 60 min cheios ou 3 aulas de 50 min — 2 aulas de 50 min somam 100 min e travam). No RJ, a Portaria 7.120/2026 também garante isenção do DUDA no 1º reteste caso reprove na 1ª tentativa.',
    },
];

const StudentsPage = () => {
    const [openFaq, setOpenFaq] = useState(0);

    useEffect(() => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        trackVisitorEvent('page_view', { page: 'para_alunos' });
    }, []);

    return (
        <div className={styles.pageContainer}>
            <Header />

            <main>
                {/* 1. Hero Dark Navy 100% Aluno */}
                <section className={styles.heroBand}>
                    <div className={styles.container}>
                        <div className={styles.heroInner}>
                            <span className={styles.eyebrowLight}>
                                <ShieldCheck size={15} aria-hidden="true" />
                                PARA ALUNOS & MOTORISTAS HABILITADOS
                            </span>
                            <h1 className={styles.heroTitle}>
                                Da 1ª CNH à confiança no volante real — aulas práticas sob medida para o seu momento.
                            </h1>
                            <p className={styles.heroSubtitle}>
                                Seja para tirar a carteira do zero sem pacotes engessados, treinar rápido para o exame ou perder o medo depois de habilitado, conectamos você a instrutores verificados com pagamento protegido por PIN.
                            </p>

                            <div className={styles.heroActions}>
                                <Link to="/mapa-de-perfil" className={styles.btnPrimaryHero}>
                                    <span>Mapear Meu Perfil Agora</span>
                                    <ArrowRight size={17} aria-hidden="true" />
                                </Link>
                                <Link to="/planos" className={styles.btnGhostHero}>
                                    <Calculator size={17} aria-hidden="true" />
                                    <span>Simular Custos na Calculadora</span>
                                </Link>
                            </div>
                        </div>
                    </div>
                </section>

                {/* 2. Todos os Cenários que Atendemos (Branco) */}
                <section className={styles.whiteBand} aria-labelledby="cenarios-titulo">
                    <div className={styles.container}>
                        <header className={styles.sectionHeader}>
                            <span className={styles.eyebrow}>COBERTURA COMPLETA</span>
                            <h2 id="cenarios-titulo" className={styles.sectionHeading}>
                                Todos os cenários que atendemos
                            </h2>
                            <p className={styles.sectionSubheading}>
                                Cada pessoa tem um histórico diferente no trânsito. Veja onde o seu caso se encaixa hoje:
                            </p>
                        </header>

                        <div className={styles.scenariosGrid}>
                            {SCENARIOS.map((item) => (
                                <article key={item.title} className={styles.scenarioCard}>
                                    <div className={styles.scenarioTop}>
                                        <div className={styles.cardIcon}>{item.icon}</div>
                                        <span className={styles.scenarioTag}>{item.tag}</span>
                                    </div>
                                    <h3>{item.title}</h3>
                                    <p>{item.desc}</p>
                                </article>
                            ))}
                        </div>
                    </div>
                </section>

                {/* 3. O que a BePilot Garante (Off-White #F7F9FC) */}
                <section className={styles.surfaceBand} aria-labelledby="garantias-titulo">
                    <div className={styles.container}>
                        <header className={styles.sectionHeader}>
                            <span className={styles.eyebrow}>SEGURANÇA DE PONTA A PONTA</span>
                            <h2 id="garantias-titulo" className={styles.sectionHeading}>
                                O que a BePilot garante em cada aula
                            </h2>
                        </header>

                        <div className={styles.guaranteesGrid}>
                            {GUARANTEES.map((g) => (
                                <article key={g.title} className={styles.guaranteeCard}>
                                    <div className={styles.cardIcon}>{g.icon}</div>
                                    <div>
                                        <h3>{g.title}</h3>
                                        <p>{g.desc}</p>
                                    </div>
                                </article>
                            ))}
                        </div>
                    </div>
                </section>

                {/* 4. FAQ Completo de Alunos (Branco) */}
                <section className={styles.whiteBand} aria-labelledby="faq-completo-alunos">
                    <div className={styles.containerNarrow}>
                        <header className={styles.sectionHeader}>
                            <span className={styles.eyebrow}>DÚVIDAS FREQUENTES</span>
                            <h2 id="faq-completo-alunos" className={styles.sectionHeading}>
                                Perguntas frequentes dos alunos
                            </h2>
                        </header>

                        <div className={styles.faqList}>
                            {STUDENT_FAQS.map((item, idx) => {
                                const isOpen = openFaq === idx;
                                return (
                                    <div
                                        key={item.q}
                                        className={`${styles.faqItem} ${isOpen ? styles.faqItemOpen : ''}`}
                                    >
                                        <button
                                            type="button"
                                            className={styles.faqTrigger}
                                            onClick={() => setOpenFaq((prev) => (prev === idx ? -1 : idx))}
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

                {/* 5. CTA Final Duplo */}
                <section className={styles.ctaBand}>
                    <div className={styles.container}>
                        <div className={styles.ctaCard}>
                            <div className={styles.ctaCopy}>
                                <h2>Pronto para encontrar o instrutor certo para o seu caso?</h2>
                                <p>
                                    Responda ao Mapa de Perfil em poucos minutos ou simule seu investimento real antes de começar.
                                </p>
                            </div>
                            <div className={styles.ctaButtons}>
                                <Link to="/mapa-de-perfil" className={styles.btnPrimaryHero}>
                                    <span>Mapear Meu Perfil Agora</span>
                                    <ArrowRight size={17} aria-hidden="true" />
                                </Link>
                                <Link to="/planos" className={styles.btnGhostHero}>
                                    <span>Abrir Calculadora de Custos</span>
                                </Link>
                            </div>
                        </div>
                    </div>
                </section>
            </main>

            <Footer />
        </div>
    );
};

export default StudentsPage;

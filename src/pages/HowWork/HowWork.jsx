import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
    ShieldCheck,
    KeyRound,
    CheckCircle2,
    Lock,
    ArrowRight,
    Calculator,
} from "lucide-react";
import styles from "./HowWork.module.css";
import Header from "../../components/Header/Header";
import Footer from "../../components/Footer/Footer";
import { trackVisitorEvent } from "../../utils/telemetry";

const STUDENT_STEPS = [
    {
        num: "1",
        title: "Mapeie seu perfil",
        desc: "Conte seu momento (1ª CNH, pré-prova/reteste ou já habilitado) e o bairro ou polo onde prefere dirigir.",
    },
    {
        num: "2",
        title: "Escolha o instrutor ideal",
        desc: "Compare credenciamento no Detran, avaliações reais, câmbio (manual, automático ou seu carro) e os valores definidos por cada profissional.",
    },
    {
        num: "3",
        title: "Agende com pagamento em custódia PIN",
        desc: "Reserve seus dias e horários sem fila de espera, com seu dinheiro protegido dentro da plataforma.",
    },
    {
        num: "4",
        title: "Pratique no seu ritmo ou para a prova",
        desc: "Evolua em aulas cirúrgicas voltadas à aprovação na banca ou à confiança real no trânsito do dia a dia.",
    },
];

const INSTRUCTOR_STEPS = [
    {
        num: "1",
        title: "Faça seu pré-cadastro gratuito",
        desc: "Sem mensalidade fixa e sem precisar sair da autoescola caso já atue em um CFC.",
    },
    {
        num: "2",
        title: "Defina sua agenda, região e valor hora-aula",
        desc: "Você escolhe os dias, horários vagos e bairros que atende — com autonomia total para manter seus alunos atuais.",
    },
    {
        num: "3",
        title: "Receba alunos qualificados com pagamento antecipado",
        desc: "Chega de perder tempo com curiosos sem compromisso: as aulas são pré-pagas na plataforma antes de acontecerem.",
    },
    {
        num: "4",
        title: "Acompanhe tudo no App do Instrutor",
        desc: "A taxa do aplicativo é aplicada por aula realizada, e dentro do App do Instrutor você conta com uma calculadora e um painel financeiro completo para acompanhar seus ganhos.",
    },
];

const PIN_STAGES = [
    {
        icon: <Lock size={22} aria-hidden="true" />,
        step: "Etapa 01",
        title: "Reserva Protegida",
        desc: "Quando o aluno fecha a aula ou pacote, o pagamento fica guardado em custódia segura na plataforma — nunca solto via Pix direto sem garantia.",
    },
    {
        icon: <KeyRound size={22} aria-hidden="true" />,
        step: "Etapa 02",
        title: "Validação Presencial com PIN",
        desc: "No momento em que aluno e instrutor se encontram para a aula presencial, o código PIN confirma o início e a realização real do encontro.",
    },
    {
        icon: <CheckCircle2 size={22} aria-hidden="true" />,
        step: "Etapa 03",
        title: "Liberação Segura",
        desc: "Com a aula validada pelo PIN, o saldo é liberado para o instrutor dentro do painel financeiro. Se a aula não acontecer, o valor do aluno continua protegido.",
    },
];

const HowWork = () => {
    const [activeTab, setActiveTab] = useState("aluno");

    useEffect(() => {
        window.scrollTo({ top: 0, behavior: "smooth" });
        trackVisitorEvent("page_view", { page: "como_funciona" });
    }, []);

    const currentSteps = activeTab === "aluno" ? STUDENT_STEPS : INSTRUCTOR_STEPS;

    return (
        <div className={styles.pageWrapper}>
            <Header />

            <main>
                {/* 1. Hero Dark Navy com Toggle Pílula */}
                <section className={styles.heroBand}>
                    <div className={styles.container}>
                        <div className={styles.heroInner}>
                            <span className={styles.eyebrowLight}>
                                <ShieldCheck size={15} aria-hidden="true" />
                                FLUXO TRANSPARENTE BEPILOT
                            </span>
                            <h1 className={styles.heroTitle}>Como a BePilot funciona na prática</h1>
                            <p className={styles.heroSubtitle}>
                                Veja o passo a passo completo da plataforma — da escolha do horário à proteção financeira em cada aula via código PIN.
                            </p>

                            <div className={styles.toggleContainer} role="tablist" aria-label="Escolha o perfil">
                                <button
                                    type="button"
                                    role="tab"
                                    aria-selected={activeTab === "aluno"}
                                    className={`${styles.toggleBtn} ${activeTab === "aluno" ? styles.toggleActive : ""}`}
                                    onClick={() => setActiveTab("aluno")}
                                >
                                    Para Alunos
                                </button>
                                <button
                                    type="button"
                                    role="tab"
                                    aria-selected={activeTab === "instrutor"}
                                    className={`${styles.toggleBtn} ${activeTab === "instrutor" ? styles.toggleActive : ""}`}
                                    onClick={() => setActiveTab("instrutor")}
                                >
                                    Para Instrutores
                                </button>
                            </div>
                        </div>
                    </div>
                </section>

                {/* 2. 4 Passos Numerados (Fundo Branco) */}
                <section className={styles.whiteBand} aria-labelledby="passos-titulo">
                    <div className={styles.container}>
                        <header className={styles.sectionHeader}>
                            <span className={styles.eyebrow}>
                                {activeTab === "aluno" ? "JORNADA DO ALUNO" : "JORNADA DO INSTRUTOR"}
                            </span>
                            <h2 id="passos-titulo" className={styles.sectionHeading}>
                                {activeTab === "aluno"
                                    ? "4 passos simples do mapeamento à direção segura"
                                    : "4 passos para transformar horários vagos em agenda organizada"}
                            </h2>
                        </header>

                        <div className={styles.stepsGrid}>
                            {currentSteps.map((step) => (
                                <article key={step.num} className={styles.stepCard}>
                                    <div className={styles.stepCircle}>{step.num}</div>
                                    <h3>{step.title}</h3>
                                    <p>{step.desc}</p>
                                </article>
                            ))}
                        </div>
                    </div>
                </section>

                {/* 3. Proteção por Código PIN em 3 Etapas (Fundo Off-White #F7F9FC) */}
                <section className={styles.surfaceBand} aria-labelledby="pin-titulo">
                    <div className={styles.container}>
                        <header className={styles.sectionHeader}>
                            <span className={styles.eyebrow}>CUSTÓDIA FINANCEIRA</span>
                            <h2 id="pin-titulo" className={styles.sectionHeading}>
                                Proteção por Código PIN em 3 Etapas
                            </h2>
                            <p className={styles.sectionSubheading}>
                                Segurança tanto para quem paga pela aula quanto para quem dedica seu tempo ensinando.
                            </p>
                        </header>

                        <div className={styles.pinGrid}>
                            {PIN_STAGES.map((stage) => (
                                <article key={stage.step} className={styles.pinCard}>
                                    <div className={styles.pinTop}>
                                        <div className={styles.pinIcon}>{stage.icon}</div>
                                        <span className={styles.pinTag}>{stage.step}</span>
                                    </div>
                                    <h3>{stage.title}</h3>
                                    <p>{stage.desc}</p>
                                </article>
                            ))}
                        </div>
                    </div>
                </section>

                {/* 4. Bloco Final de CTA Contextual */}
                <section className={styles.ctaBand}>
                    <div className={styles.container}>
                        <div className={styles.ctaCard}>
                            <div className={styles.ctaCopy}>
                                <h2>
                                    {activeTab === "aluno"
                                        ? "Pronto para dar o próximo passo na sua CNH ou confiança?"
                                        : "Pronto para receber alunos da sua região sem burocracia?"}
                                </h2>
                                <p>
                                    {activeTab === "aluno"
                                        ? "Mapeie seu perfil em poucos minutos ou simule seu cenário real na nossa Calculadora CNH 2026."
                                        : "Faça seu pré-cadastro gratuito e conheça toda a estrutura pensada para instrutores autônomos."}
                                </p>
                            </div>

                            <div className={styles.ctaButtons}>
                                {activeTab === "aluno" ? (
                                    <>
                                        <Link to="/mapa-de-perfil" className={styles.btnPrimaryCta}>
                                            <span>Mapear Meu Perfil</span>
                                            <ArrowRight size={17} aria-hidden="true" />
                                        </Link>
                                        <Link to="/planos" className={styles.btnGhostCta}>
                                            <Calculator size={17} aria-hidden="true" />
                                            <span>Abrir Calculadora</span>
                                        </Link>
                                    </>
                                ) : (
                                    <Link to="/seja-instrutor" className={styles.btnPrimaryCta}>
                                        <span>Acessar Área do Instrutor</span>
                                        <ArrowRight size={17} aria-hidden="true" />
                                    </Link>
                                )}
                            </div>
                        </div>
                    </div>
                </section>
            </main>

            <Footer />
        </div>
    );
};

export default HowWork;

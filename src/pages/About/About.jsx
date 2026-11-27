import React from "react";
import { Link } from "react-router-dom";
import { Target, Shield, Zap, Users, ChevronRight, Lock } from "lucide-react";
import styles from "./About.module.css";
import Header from "../../components/Header/Header";
import Footer from "../../components/Footer/Footer";
import logoIcon from "../../assets/noScreen-iconLogo.png";

const About = () => {
    const values = [
        {
            id: 1,
            icon: <Shield size={28} aria-hidden="true" />,
            title: "Segurança Documental e Custódia",
            description: "Verificamos a publicação dos instrutores no Diário Oficial, CNH e certidões, e retemos o pagamento em custódia até o código PIN de cada aula."
        },
        {
            id: 2,
            icon: <Zap size={28} aria-hidden="true" />,
            title: "Transparência Regulatória",
            description: "Traduzimos as Portarias 7.065, 7.082 e 7.120/2026 do Detran-RJ para que alunos e instrutores conheçam seus direitos reais sem taxas abusivas."
        },
        {
            id: 3,
            icon: <Users size={28} aria-hidden="true" />,
            title: "Conexão por Bairro e Polo",
            description: "Aproximamos quem precisa aprender (1ª CNH, reteste ou habilitados com medo) dos profissionais que atuam exatamente na sua região do Rio."
        }
    ];

    return (
        <div className={styles.pageWrapper}>
            <Header />

            <main>
                <section className={styles.heroSection}>
                    <div className={styles.container}>
                        <div className={styles.heroContent}>
                            <span className={styles.tagline}>Sobre a BePilot RJ</span>
                            <h1 className={styles.heroTitle}>
                                Conecte. Aprenda. <span className={styles.highlightText}>Pilote.</span>
                            </h1>
                            <p className={styles.heroText}>
                                A BePilot nasceu no Rio de Janeiro para organizar e dar segurança ao novo mercado de instrução prática autônoma. Enquanto o aplicativo do governo apenas lista nomes sem proteger a transação, nós garantimos o agendamento, a conferência documental e o pagamento protegido por PIN.
                            </p>
                        </div>
                        <div className={styles.heroImageWrapper}>
                            <div className={styles.imagePlaceholder}>
                                <img
                                    src={logoIcon}
                                    alt="Símbolo Oficial BePilot"
                                    style={{ width: "160px", height: "160px", objectFit: "contain" }}
                                />

                                <div className={styles.floatingCard}>
                                    <div className={styles.statNumber}>PIN 100%</div>
                                    <div className={styles.statLabel}>Custódia Protegida por Aula</div>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                <section className={styles.missionSection}>
                    <div className={styles.container}>
                        <div className={styles.missionGrid}>
                            <div className={styles.missionText}>
                                <h2 className={styles.sectionTitle}>Nossa Missão no Rio de Janeiro</h2>
                                <p>
                                    Acreditamos que conquistar a CNH ou perder o medo de dirigir não deve custar uma fortuna nem ser um processo traumático. Com a liberação das provas práticas para instrutores autônomos nos polos da Capital do RJ (Tubiacanga, Barra da Tijuca, Campo Grande, Santa Cruz e Sepetiba), construímos a ponte tecnológica que dá total autonomia ao instrutor — com painel financeiro completo dentro do App do Instrutor — e protege o aluno do início ao exame.
                                </p>
                                <ul className={styles.statsList}>
                                    <li>
                                        <strong>~R$ 612</strong> <span>Taxas + Exames RJ</span>
                                    </li>
                                    <li>
                                        <strong>Até 10 pts</strong> <span>Portaria 7.120/26</span>
                                    </li>
                                    <li>
                                        <strong>100%</strong> <span>Autonomia de Preço & Agenda</span>
                                    </li>
                                </ul>
                            </div>
                            <div className={styles.missionIconContainer}>
                                <Lock size={110} strokeWidth={1.2} className={styles.largeIcon} aria-hidden="true" />
                            </div>
                        </div>
                    </div>
                </section>

                <section className={styles.valuesSection}>
                    <div className={styles.container}>
                        <header className={styles.valuesHeader}>
                            <h2 className={styles.sectionTitle}>Nossos Pilares</h2>
                            <p className={styles.sectionSubtitle}>
                                O que guia cada linha de código e cada decisão operacional da BePilot.
                            </p>
                        </header>

                        <div className={styles.valuesGrid}>
                            {values.map((val) => (
                                <div key={val.id} className={styles.valueCard}>
                                    <div className={styles.iconBox}>{val.icon}</div>
                                    <h3>{val.title}</h3>
                                    <p>{val.description}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                <section className={styles.ctaSection}>
                    <div className={styles.container}>
                        <div className={styles.ctaCard}>
                            <h2>Pronto para fazer parte da nova CNH no Rio?</h2>
                            <p>Mapeie seu bairro como aluno ou cadastre suas credenciais como instrutor autônomo.</p>
                            <div className={styles.ctaButtons}>
                                <Link to="/seja-aluno" className={styles.btnPrimary}>
                                    Quero Ser Aluno <ChevronRight size={20} aria-hidden="true" />
                                </Link>
                                <Link to="/seja-instrutor" className={styles.btnSecondary}>
                                    Sou Instrutor Autônomo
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

export default About;

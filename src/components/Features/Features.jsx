import React from 'react';
import { Link } from 'react-router-dom';
import {
    ShieldCheck,
    KeyRound,
    FileCheck,
    Clock,
    Calculator,
    Newspaper,
    ArrowRight,
} from 'lucide-react';
import styles from './Features.module.css';
import { RADAR_ARTICLES } from '../../data/radarArticles.js';

const SECURITY_PILLARS = [
    {
        icon: <ShieldCheck size={24} aria-hidden="true" />,
        title: 'Instrutores 100% Verificados',
        desc: 'Conferimos credenciamento ativo no Detran/Senatran, publicação no Diário Oficial, CNH regular e avaliações reais antes de liberar qualquer perfil.',
    },
    {
        icon: <KeyRound size={24} aria-hidden="true" />,
        title: 'Pagamento em Custódia via PIN',
        desc: 'Seu valor fica protegido na BePilot e só é repassado ao instrutor aula por aula após a validação presencial do código PIN.',
    },
    {
        icon: <FileCheck size={24} aria-hidden="true" />,
        title: 'Conferência Documental Pré-Prova',
        desc: 'Na 1ª banca oficial de autônomos em Tubiacanga, 20% foram barrados antes de ligar o carro por erro documental. Fazemos checklist completo antes do seu exame.',
    },
    {
        icon: <Clock size={24} aria-hidden="true" />,
        title: 'Regra dos 120 Minutos & Senatran',
        desc: 'Orientação exata sobre aulas de 60 minutos cheios (evitando a trava de 100 min em 2 aulas de 50 min) e lançamento único correto no seu Renach.',
    },
];

const Features = () => {
    return (
        <>
            {/* Faixa 1 — Dark Navy: Segurança e Previsibilidade */}
            <section id="recursos" className={styles.securityBand}>
                <div className={styles.container}>
                    <header className={styles.darkHeader}>
                        <span className={styles.darkEyebrow}>SEGURANÇA E PREVISIBILIDADE</span>
                        <h2 className={styles.darkHeading}>
                            O que classificados soltos na internet não garantem a você
                        </h2>
                        <p className={styles.darkSubheading}>
                            O app oficial do governo apenas lista nomes sem proteger sua agenda ou seu dinheiro. A BePilot organiza a jornada prática de ponta a ponta.
                        </p>
                    </header>

                    <div className={styles.pillarsGrid}>
                        {SECURITY_PILLARS.map((item) => (
                            <article key={item.title} className={styles.pillarCard}>
                                <div className={styles.pillarIcon}>{item.icon}</div>
                                <div className={styles.pillarBody}>
                                    <h3>{item.title}</h3>
                                    <p>{item.desc}</p>
                                </div>
                            </article>
                        ))}
                    </div>

                    <div className={styles.darkCtaWrap}>
                        <Link to="/como-funciona" className={styles.darkLinkBtn}>
                            <span>Entender o passo a passo completo em Como Funciona</span>
                            <ArrowRight size={17} aria-hidden="true" />
                        </Link>
                    </div>
                </div>
            </section>

            {/* Faixa 2 — Off-White: Card-Atalho para a Calculadora Dedicada (/planos) */}
            <section className={styles.calcShortcutBand} aria-labelledby="calc-atalho-titulo">
                <div className={styles.container}>
                    <div className={styles.calcShortcutCard}>
                        <div className={styles.calcShortcutCopy}>
                            <span className={styles.calcShortcutEyebrow}>
                                <Calculator size={15} aria-hidden="true" />
                                TRANSPARÊNCIA FINANCEIRA
                            </span>
                            <h2 id="calc-atalho-titulo">
                                Quer simular quanto sai na prática? Veja a conta separada na Calculadora CNH 2026
                            </h2>
                            <p>
                                Separe em segundos as taxas públicas do seu estado (com curso teórico e CNH digital gratuitos) do pacote de aulas práticas no seu ritmo — sem promessas irreais.
                            </p>
                        </div>

                        <Link to="/planos" className={styles.calcShortcutBtn}>
                            <span>Abrir Calculadora CNH 2026</span>
                            <ArrowRight size={17} aria-hidden="true" />
                        </Link>
                    </div>
                </div>
            </section>

            {/* Faixa 3 — Branco: Últimas do Blog BePilot (Sem Newsletter) */}
            <section className={styles.blogBand} aria-labelledby="blog-home-titulo">
                <div className={styles.container}>
                    <div className={styles.blogHeader}>
                        <div>
                            <span className={styles.blogEyebrow}>
                                <Newspaper size={15} aria-hidden="true" />
                                BLOG BEPILOT & NOTÍCIAS OFICIAIS
                            </span>
                            <h2 id="blog-home-titulo" className={styles.blogHeading}>
                                Regras da Nova CNH, polos de prova e guias práticos
                            </h2>
                        </div>
                        <Link to="/blog" className={styles.viewAllBtn}>
                            <span>Acessar o Blog completo</span>
                            <ArrowRight size={16} aria-hidden="true" />
                        </Link>
                    </div>

                    <div className={styles.articlesGrid}>
                        {RADAR_ARTICLES.slice(0, 3).map((art) => (
                            <Link key={art.slug} to={`/blog/${art.slug}`} className={styles.articleCard}>
                                <div className={styles.articleMeta}>
                                    <span>{art.category}</span>
                                    <span className={styles.dot}>·</span>
                                    <span>{art.readTime}</span>
                                </div>
                                <h3 className={styles.articleTitle}>{art.title}</h3>
                                <p className={styles.articleExcerpt}>{art.tldrAnswer}</p>
                                <span className={styles.readMore}>Ler matéria →</span>
                            </Link>
                        ))}
                    </div>
                </div>
            </section>
        </>
    );
};

export default Features;

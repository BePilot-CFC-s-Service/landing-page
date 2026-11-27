import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
    Newspaper,
    ArrowLeft,
    ArrowRight,
    Scale,
    ExternalLink,
    BookOpen,
    HelpCircle,
} from 'lucide-react';
import Header from '../../components/Header/Header.jsx';
import Footer from '../../components/Footer/Footer.jsx';
import { RADAR_ARTICLES } from '../../data/radarArticles.js';
import { trackVisitorEvent } from '../../utils/telemetry.js';
import styles from './RadarPage.module.css';

const RadarPage = () => {
    const { slug } = useParams();
    const [activeFilter, setActiveFilter] = useState('TODOS');

    const selectedArticle = slug
        ? RADAR_ARTICLES.find((a) => a.slug === slug)
        : null;

    useEffect(() => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        if (selectedArticle) {
            document.title = `${selectedArticle.title} | Blog BePilot`;
            trackVisitorEvent('article_read', {
                slug: selectedArticle.slug,
                category: selectedArticle.category,
            });
        } else {
            document.title = 'Blog BePilot | Notícias Detran, Regras CNH 2026 e Guias Práticos';
            trackVisitorEvent('page_view', { page: 'blog_hub' });
        }
    }, [slug, selectedArticle]);

    const categories = ['TODOS', ...new Set(RADAR_ARTICLES.map((a) => a.category))];
    const filteredArticles =
        activeFilter === 'TODOS'
            ? RADAR_ARTICLES
            : RADAR_ARTICLES.filter((a) => a.category === activeFilter);

    // Visão de Artigo Individual (Answer-First + GEO/AEO JSON-LD)
    if (selectedArticle) {
        const jsonLd = {
            '@context': 'https://schema.org',
            '@graph': [
                {
                    '@type': 'NewsArticle',
                    headline: selectedArticle.title,
                    description: selectedArticle.tldrAnswer,
                    datePublished: selectedArticle.publishedAt,
                    author: {
                        '@type': 'Organization',
                        name: 'BePilot Inteligência Regulatória',
                    },
                    publisher: {
                        '@type': 'Organization',
                        name: 'BePilot',
                    },
                },
                {
                    '@type': 'FAQPage',
                    mainEntity: selectedArticle.faqs.map((f) => ({
                        '@type': 'Question',
                        name: f.q,
                        acceptedAnswer: {
                            '@type': 'Answer',
                            text: f.a,
                        },
                    })),
                },
            ],
        };

        return (
            <div className={styles.pageWrapper}>
                <Header />
                <script
                    type="application/ld+json"
                    dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
                />

                <main className={styles.articleMain}>
                    <div className={styles.articleContainer}>
                        <Link to="/blog" className={styles.backLink}>
                            <ArrowLeft size={16} aria-hidden="true" />
                            <span>Voltar para todas as matérias do Blog BePilot</span>
                        </Link>

                        <article className={styles.articleDocument}>
                            <header className={styles.articleHeader}>
                                <div className={styles.metaBadges}>
                                    <span className={styles.editionBadge}>{selectedArticle.edition}</span>
                                    <span className={styles.categoryBadge}>{selectedArticle.category}</span>
                                    <span className={styles.readTime}>{selectedArticle.readTime}</span>
                                </div>

                                <h1 className={styles.articleH1}>{selectedArticle.title}</h1>
                                <p className={styles.articleSubtitle}>{selectedArticle.subtitle}</p>

                                <div className={styles.legalCitationBar}>
                                    <div className={styles.legalLeft}>
                                        <Scale size={16} aria-hidden="true" />
                                        <span>
                                            <strong>Base Legal:</strong> {selectedArticle.legalBasis}
                                        </span>
                                    </div>
                                    <a
                                        href={selectedArticle.officialSourceUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className={styles.sourceLink}
                                    >
                                        <span>Fonte: {selectedArticle.officialSourceName}</span>
                                        <ExternalLink size={14} aria-hidden="true" />
                                    </a>
                                </div>
                            </header>

                            <section className={styles.tldrBox} aria-label="Resumo Oficial Direto">
                                <div className={styles.tldrHeader}>
                                    <BookOpen size={18} aria-hidden="true" />
                                    <span>RESUMO DIRETO (SÍNTESE OFICIAL BEPILOT)</span>
                                </div>
                                <p className={styles.tldrText}>{selectedArticle.tldrAnswer}</p>
                            </section>

                            <section className={styles.tableSection}>
                                <h2>{selectedArticle.tableTitle}</h2>
                                <div className={styles.tableResponsive}>
                                    <table className={styles.dataTable}>
                                        <thead>
                                            <tr>
                                                {selectedArticle.tableHeaders.map((th, i) => (
                                                    <th key={i}>{th}</th>
                                                ))}
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {selectedArticle.tableRows.map((row, rIdx) => (
                                                <tr key={rIdx}>
                                                    {row.map((cell, cIdx) => (
                                                        <td key={cIdx}>{cell}</td>
                                                    ))}
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </section>

                            <div className={styles.bodyContent}>
                                {selectedArticle.sections.map((sec, idx) => (
                                    <section key={idx} className={styles.contentSection}>
                                        <h2>{sec.heading}</h2>
                                        <p>{sec.body}</p>
                                    </section>
                                ))}
                            </div>

                            <section className={styles.faqSection}>
                                <h2>
                                    <HelpCircle size={20} aria-hidden="true" />
                                    <span>Perguntas Frequentes sobre este tema</span>
                                </h2>
                                <div className={styles.faqList}>
                                    {selectedArticle.faqs.map((faq, idx) => (
                                        <div key={idx} className={styles.faqCard}>
                                            <h3>{faq.q}</h3>
                                            <p>{faq.a}</p>
                                        </div>
                                    ))}
                                </div>
                            </section>

                            <section className={styles.articleCtaBox}>
                                <div>
                                    <span className={styles.ctaEyebrow}>PRÓXIMO PASSO</span>
                                    <h2>Quer aplicar essas regras na sua CNH ou nas suas aulas?</h2>
                                    <p>
                                        Mapeie seu perfil em poucos minutos para encontrarmos o caminho ideal para o seu momento — 1ª CNH, pré-prova ou prática após habilitado.
                                    </p>
                                </div>
                                <div className={styles.ctaButtons}>
                                    <Link to="/mapa-de-perfil" className={styles.btnPrimary}>
                                        <span>Mapear Meu Perfil</span>
                                        <ArrowRight size={16} aria-hidden="true" />
                                    </Link>
                                    <Link to="/seja-instrutor" className={styles.btnSecondary}>
                                        Sou Instrutor Autônomo
                                    </Link>
                                </div>
                            </section>
                        </article>
                    </div>
                </main>

                <Footer />
            </div>
        );
    }

    // Visão Principal do Hub /blog (Somente Notícias e Guias Oficiais)
    return (
        <div className={styles.pageWrapper}>
            <Header />

            <section className={styles.heroSection}>
                <div className={styles.container}>
                    <div className={styles.heroCopy}>
                        <span className={styles.heroKicker}>
                            <Newspaper size={15} aria-hidden="true" />
                            BLOG BEPILOT · NOTÍCIAS, REGRAS E GUIAS OFICIAIS
                        </span>
                        <h1 className={styles.heroTitle}>
                            Tudo sobre a Nova CNH, Detran-RJ e direção prática em 2026
                        </h1>
                        <p className={styles.heroDesc}>
                            Matérias e guias verificados sobre as Portarias 7.065, 7.082 e 7.120/2026, Resolução Contran 1.020, pistas de prova na Capital do RJ, custos reais e treino para habilitados.
                        </p>
                    </div>
                </div>
            </section>

            <main className={styles.hubMain}>
                <div className={styles.container}>
                    <div className={styles.filterBar}>
                        <div className={styles.filterPills}>
                            {categories.map((cat) => (
                                <button
                                    key={cat}
                                    type="button"
                                    className={`${styles.filterPill} ${activeFilter === cat ? styles.filterPillActive : ''}`}
                                    onClick={() => setActiveFilter(cat)}
                                >
                                    {cat}
                                </button>
                            ))}
                        </div>
                        <span className={styles.countLabel}>
                            {filteredArticles.length} publicações verificadas
                        </span>
                    </div>

                    <div className={styles.articlesList}>
                        {filteredArticles.map((art) => (
                            <article key={art.slug} className={styles.hubCard}>
                                <div className={styles.hubCardTop}>
                                    <span className={styles.editionBadge}>{art.edition}</span>
                                    <span className={styles.metricPill}>{art.keyMetric}</span>
                                </div>

                                <h2 className={styles.hubCardTitle}>
                                    <Link to={`/blog/${art.slug}`}>{art.title}</Link>
                                </h2>

                                <p className={styles.hubCardTldr}>{art.tldrAnswer}</p>

                                <div className={styles.hubCardFooter}>
                                    <span className={styles.legalTag}>
                                        <Scale size={14} aria-hidden="true" />
                                        {art.legalBasis}
                                    </span>
                                    <Link to={`/blog/${art.slug}`} className={styles.readArticleBtn}>
                                        <span>Ler guia completo</span>
                                        <ArrowRight size={15} aria-hidden="true" />
                                    </Link>
                                </div>
                            </article>
                        ))}
                    </div>
                </div>
            </main>

            <Footer />
        </div>
    );
};

export default RadarPage;

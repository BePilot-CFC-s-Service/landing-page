import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, GraduationCap, ShieldCheck, Check } from 'lucide-react';
import styles from './HowItWorksStrip.module.css';

const UNIVERSES = [
    {
        icon: <GraduationCap size={24} aria-hidden="true" />,
        eyebrow: 'PRIMEIRA HABILITAÇÃO & EXAME PRÁTICO',
        title: '1ª CNH, Pré-Prova & Reteste',
        summary: 'Para quem está tirando a carteira agora, travou na autoescola tradicional ou precisa de aulas rápidas antes da banca do Detran.',
        cases: [
            'Começando a 1ª CNH do zero sem pacote engessado de 20 aulas',
            'Aulas rápidas pré-prova focadas nos 5 polos do RJ (Tubiacanga, Barra, Campo Grande, Santa Cruz e Sepetiba)',
            'Reteste prático (teto de 10 pontos e 1º reteste isento de DUDA no RJ)',
            'Carro automático sem restrição na CNH ou preparação rápida para emprego/concurso',
        ],
        secondaryLabel: 'Ver tudo para Alunos',
        secondaryHref: '/para-alunos',
        primaryLabel: 'Mapear meu perfil',
        primaryHref: '/mapa-de-perfil?perfil=FIRST_CNH',
    },
    {
        icon: <ShieldCheck size={24} aria-hidden="true" />,
        eyebrow: 'MOTORISTAS JÁ HABILITADOS',
        title: 'Já Tenho CNH & Quero Praticar',
        summary: 'Para quem já passou na prova do Detran, mas precisa ganhar segurança no trânsito real — sem abrir nenhum processo novo no Detran.',
        cases: [
            'Destravar medo ou tensão em ladeiras, garagens apertadas e avenidas rápidas',
            'Retomar o hábito ao volante (quem trabalha em home office ou anda mais de moto)',
            'Adaptação prática ao carro próprio recém-comprado (evitando prejuízo de oficina)',
            'Preparo para viagens longas com a família ou volta após CNH vencida (+5 anos)',
        ],
        secondaryLabel: 'Ver tudo para Alunos',
        secondaryHref: '/para-alunos',
        primaryLabel: 'Fazer diagnóstico sob medida',
        primaryHref: '/mapa-de-perfil?perfil=LICENSED_INACTIVE',
    },
];

const HowItWorksStrip = () => {
    return (
        <section className={styles.universesBand} aria-labelledby="momentos-titulo">
            <div className={styles.container}>
                <header className={styles.sectionHeader}>
                    <span className={styles.eyebrow}>PARA QUAL MOMENTO A BEPILOT FOI FEITA?</span>
                    <h2 id="momentos-titulo" className={styles.heading}>
                        Duas jornadas completas, adaptadas aos seus casos específicos
                    </h2>
                    <p className={styles.subheading}>
                        Seja para conquistar sua carteira ou destravar o volante no dia a dia, você encontra aulas sob medida sem pacotes obrigatórios.
                    </p>
                </header>

                <div className={styles.universesGrid}>
                    {UNIVERSES.map((item) => (
                        <article key={item.title} className={styles.universeCard}>
                            <div className={styles.cardTop}>
                                <div className={styles.cardIcon}>{item.icon}</div>
                                <span className={styles.cardEyebrow}>{item.eyebrow}</span>
                            </div>

                            <h3>{item.title}</h3>
                            <p className={styles.cardSummary}>{item.summary}</p>

                            <ul className={styles.casesList}>
                                {item.cases.map((c) => (
                                    <li key={c}>
                                        <Check size={16} className={styles.caseCheck} aria-hidden="true" />
                                        <span>{c}</span>
                                    </li>
                                ))}
                            </ul>

                            <div className={styles.cardActions}>
                                <Link to={item.primaryHref} className={styles.btnPrimaryCard}>
                                    <span>{item.primaryLabel}</span>
                                    <ArrowRight size={16} aria-hidden="true" />
                                </Link>
                                <Link to={item.secondaryHref} className={styles.btnLinkCard}>
                                    {item.secondaryLabel} →
                                </Link>
                            </div>
                        </article>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default HowItWorksStrip;

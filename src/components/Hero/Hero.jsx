import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck, MapPin, Lock, Check, ArrowRight } from 'lucide-react';
import styles from './Hero.module.css';
import { trackVisitorEvent } from '../../utils/telemetry.js';

const HERO_MODES = [
    {
        id: 'FIRST_CNH',
        label: '1ª CNH / Pré-Prova',
        targetProfile: 'FIRST_CNH',
        appLabel: '1ª CNH & Aulas Práticas',
    },
    {
        id: 'LICENSED_INACTIVE',
        label: 'Já tenho CNH (Praticar)',
        targetProfile: 'LICENSED_INACTIVE',
        appLabel: 'Já Tenho CNH (Sob Medida)',
    },
    {
        id: 'RETEST_OTHER',
        label: 'Outro caso / Pesquisar',
        targetProfile: 'FIRST_CNH',
        appLabel: 'Pré-Prova, Reteste ou Dúvida',
    },
];

const Hero = () => {
    const navigate = useNavigate();
    const [selectedRole, setSelectedRole] = useState('FIRST_CNH');
    const [neighborhood, setNeighborhood] = useState('');

    const handleQuickStart = (e) => {
        e.preventDefault();
        trackVisitorEvent('hero_quick_start', {
            selected_role: selectedRole,
            neighborhood: neighborhood.trim() || 'nao_informado',
        });

        const mode = HERO_MODES.find((m) => m.id === selectedRole) || HERO_MODES[0];
        const params = new URLSearchParams();
        params.set('perfil', mode.targetProfile);
        if (neighborhood.trim()) {
            params.set('bairro', neighborhood.trim());
        }

        navigate(`/mapa-de-perfil?${params.toString()}`);
    };

    return (
        <section className={styles.hero}>
            <div className={styles.container}>
                <div className={styles.content}>
                    <span className={styles.kicker}>
                        <ShieldCheck size={15} aria-hidden="true" />
                        Nova CNH 2026 · Instrutores Autônomos Verificados
                    </span>

                    <h1 className={styles.title}>
                        Aulas práticas de direção para <span className={styles.highlight}>tirar sua CNH</span> ou voltar a dirigir com confiança.
                    </h1>

                    <p className={styles.description}>
                        Do zero à 1ª habilitação, aulas rápidas pré-prova e reteste, ou prática sob medida para quem já tem CNH — no carro do instrutor ou no seu próprio carro.
                    </p>

                    <form className={styles.quickWidget} onSubmit={handleQuickStart}>
                        <div className={styles.roleTabs} role="tablist" aria-label="Escolha seu objetivo">
                            {HERO_MODES.map((tab) => (
                                <button
                                    key={tab.id}
                                    type="button"
                                    role="tab"
                                    aria-selected={selectedRole === tab.id}
                                    className={`${styles.roleTab} ${selectedRole === tab.id ? styles.roleTabActive : ''}`}
                                    onClick={() => setSelectedRole(tab.id)}
                                >
                                    {tab.label}
                                </button>
                            ))}
                        </div>

                        <div className={styles.inputRow}>
                            <div className={styles.inputField}>
                                <MapPin size={18} className={styles.inputIcon} aria-hidden="true" />
                                <input
                                    type="text"
                                    value={neighborhood}
                                    onChange={(e) => setNeighborhood(e.target.value)}
                                    placeholder="Sua cidade e bairro (ex: Rio - Campo Grande, Tijuca)"
                                    aria-label="Sua cidade e bairro"
                                />
                            </div>
                            <button type="submit" className={styles.btnPrimary}>
                                <span>Mapear Meu Perfil</span>
                                <ArrowRight size={17} aria-hidden="true" />
                            </button>
                        </div>
                    </form>

                    <div className={styles.trustChecks}>
                        <span>
                            <Check size={15} aria-hidden="true" /> Credenciados no Detran
                        </span>
                        <span>
                            <Check size={15} aria-hidden="true" /> Pagamento protegido por PIN
                        </span>
                        <span>
                            <Check size={15} aria-hidden="true" /> Manual, automático ou seu carro
                        </span>
                    </div>
                </div>

                {/* Mockup único e limpo estilo Drivo ("Aula Protegida BePilot") */}
                <div className={styles.visualColumn}>
                    <div className={styles.phoneFrame}>
                        <div className={styles.phoneTopBar}>
                            <span className={styles.shieldPill}>
                                <Lock size={13} aria-hidden="true" />
                                Aula protegida BePilot
                            </span>
                            <span className={styles.appBrand}>BePilot</span>
                        </div>

                        <div className={styles.appGreeting}>
                            <span className={styles.greetingSub}>Olá!</span>
                            <strong>O que você precisa hoje?</strong>
                        </div>

                        <div className={styles.appPills}>
                            {HERO_MODES.map((m) => (
                                <button
                                    key={m.id}
                                    type="button"
                                    className={`${styles.appOptionBtn} ${selectedRole === m.id ? styles.appOptionActive : ''}`}
                                    onClick={() => setSelectedRole(m.id)}
                                >
                                    <span>{m.appLabel}</span>
                                    <ArrowRight size={14} aria-hidden="true" />
                                </button>
                            ))}
                        </div>

                        <div className={styles.guaranteeCard}>
                            <h3>O que a BePilot protege</h3>
                            <ul className={styles.guaranteeList}>
                                <li>
                                    <Check size={16} className={styles.checkBadge} aria-hidden="true" />
                                    <span>A aula não aconteceu? Seu valor continua protegido.</span>
                                </li>
                                <li>
                                    <Check size={16} className={styles.checkBadge} aria-hidden="true" />
                                    <span>Pagamento liberado só após o código PIN presencial.</span>
                                </li>
                                <li>
                                    <Check size={16} className={styles.checkBadge} aria-hidden="true" />
                                    <span>Conferência documental do instrutor antes da aula.</span>
                                </li>
                            </ul>
                            <p className={styles.warningNote}>
                                Aula combinada por fora fica sem garantia. Pela BePilot você acompanha tudo no app.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default Hero;

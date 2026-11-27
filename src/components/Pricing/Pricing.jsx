import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Calculator, ArrowRight, Info, AlertTriangle } from 'lucide-react';
import styles from './Pricing.module.css';
import { trackVisitorEvent } from '../../utils/telemetry.js';

const STATE_OPTIONS = [
    { code: 'RJ', label: 'Rio de Janeiro (RJ)', fee: 612, display: 'Rio de Janeiro (RJ) — ~R$ 612' },
    { code: 'SP', label: 'São Paulo (SP)', fee: 560, display: 'São Paulo (SP) — ~R$ 560' },
    { code: 'MG', label: 'Minas Gerais (MG)', fee: 590, display: 'Minas Gerais (MG) — ~R$ 590' },
    { code: 'BR', label: 'Média Nacional (BR)', fee: 580, display: 'Outro Estado (Média BR) — ~R$ 580' },
];

const LESSON_PRESETS = [2, 6, 10, 20];

const PRICE_TIERS = [
    { value: 80, title: 'R$ 80', subtitle: 'Pacote econômico' },
    { value: 100, title: 'R$ 100', subtitle: 'Média de mercado' },
    { value: 130, title: 'R$ 130', subtitle: 'Automático / Especialista' },
];

function formatCurrency(val) {
    return val.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

function Pricing() {
    const [calcProfile, setCalcProfile] = useState('FIRST_CNH');
    const [selectedState, setSelectedState] = useState('RJ');
    const [lessonCount, setLessonCount] = useState(8);
    const [unitPrice, setUnitPrice] = useState(100);

    const stateObj = STATE_OPTIONS.find((s) => s.code === selectedState) || STATE_OPTIONS[0];
    const stateFee = calcProfile === 'FIRST_CNH' ? stateObj.fee : 0;
    const lessonsTotal = lessonCount * unitPrice;
    const grandTotal = stateFee + lessonsTotal;

    const traditionalMin = 2150;
    const traditionalMax = 2700;
    const traditionalMid = 2450;
    const estimatedSavings = calcProfile === 'FIRST_CNH' ? traditionalMid - grandTotal : 0;

    const handleProfileSwitch = (profile, defaultLessons) => {
        setCalcProfile(profile);
        setLessonCount(defaultLessons);
        trackVisitorEvent('calculator_used', { profile, lessons: defaultLessons, state: selectedState });
    };

    const targetProfileParam = calcProfile === 'LICENSED_FEAR' ? 'LICENSED_INACTIVE' : 'FIRST_CNH';

    return (
        <section id="calculadora" className={styles.pricingSection} aria-labelledby="calculadora-titulo">
            <div className={styles.container}>
                <header className={styles.sectionHeader}>
                    <span className={styles.eyebrow}>
                        <Calculator size={14} aria-hidden="true" />
                        CALCULADORA REAL DE CUSTO DA CNH 2026
                    </span>
                    <h2 id="calculadora-titulo" className={styles.heading}>
                        A conta separada: taxas públicas vs. aulas práticas
                    </h2>
                    <p className={styles.subheading}>
                        Simule em segundos o investimento real do seu objetivo — sem promessas irreais e sem pagar por aulas de que não precisa.
                    </p>
                </header>

                <div className={styles.calculatorCard}>
                    {/* Coluna Esquerda: Controles */}
                    <div className={styles.calcControls}>
                        <div className={styles.controlGroup}>
                            <span className={styles.groupLabel}>1. Seu Objetivo</span>
                            <div className={styles.pillsRow}>
                                <button
                                    type="button"
                                    className={`${styles.pillBtn} ${calcProfile === 'FIRST_CNH' ? styles.pillActive : ''}`}
                                    onClick={() => handleProfileSwitch('FIRST_CNH', 8)}
                                >
                                    1ª CNH do Zero
                                </button>
                                <button
                                    type="button"
                                    className={`${styles.pillBtn} ${calcProfile === 'RETEST_LADV' ? styles.pillActive : ''}`}
                                    onClick={() => handleProfileSwitch('RETEST_LADV', 4)}
                                >
                                    Pré-Prova / Reteste
                                </button>
                                <button
                                    type="button"
                                    className={`${styles.pillBtn} ${calcProfile === 'LICENSED_FEAR' ? styles.pillActive : ''}`}
                                    onClick={() => handleProfileSwitch('LICENSED_FEAR', 6)}
                                >
                                    Já Tenho CNH (Sob Medida)
                                </button>
                            </div>
                        </div>

                        {calcProfile === 'FIRST_CNH' && (
                            <div className={styles.controlGroup}>
                                <label htmlFor="calc-state" className={styles.groupLabel}>
                                    2. Seu Estado (para estimar taxas públicas)
                                </label>
                                <select
                                    id="calc-state"
                                    value={selectedState}
                                    onChange={(e) => setSelectedState(e.target.value)}
                                    className={styles.selectField}
                                >
                                    {STATE_OPTIONS.map((st) => (
                                        <option key={st.code} value={st.code}>
                                            {st.display}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        )}

                        <div className={styles.controlGroup}>
                            <div className={styles.sliderTop}>
                                <span className={styles.groupLabel}>
                                    {calcProfile === 'FIRST_CNH' ? '3.' : '2.'} Quantidade de Aulas Práticas
                                </span>
                                <strong className={styles.lessonBadge}>{lessonCount} aulas</strong>
                            </div>

                            <input
                                type="range"
                                min="2"
                                max="20"
                                step="1"
                                value={lessonCount}
                                onChange={(e) => setLessonCount(Number(e.target.value))}
                                className={styles.rangeInput}
                                aria-label="Quantidade de aulas práticas"
                            />

                            <div className={styles.presetRow}>
                                {LESSON_PRESETS.map((qty) => (
                                    <button
                                        key={qty}
                                        type="button"
                                        className={`${styles.presetBtn} ${lessonCount === qty ? styles.presetActive : ''}`}
                                        onClick={() => setLessonCount(qty)}
                                    >
                                        {qty} aulas
                                    </button>
                                ))}
                            </div>

                            {calcProfile === 'FIRST_CNH' && lessonCount === 2 && (
                                <div className={styles.infoNote}>
                                    <Info size={16} aria-hidden="true" />
                                    <span>
                                        Atenção à regra dos 120 minutos (Res. 1.020): 2 aulas precisam ter 60 min cheios (ou 3 aulas de 50 min).
                                    </span>
                                </div>
                            )}

                            {calcProfile === 'FIRST_CNH' && lessonCount >= 18 && (
                                <div className={styles.warnNote}>
                                    <AlertTriangle size={16} aria-hidden="true" />
                                    <span>
                                        Com 18–20 aulas avulsas o custo encosta no modelo antigo. Na BePilot você paga só pelas aulas cirúrgicas que realmente precisa.
                                    </span>
                                </div>
                            )}
                        </div>

                        <div className={styles.controlGroup}>
                            <span className={styles.groupLabel}>
                                {calcProfile === 'FIRST_CNH' ? '4.' : '3.'} Valor Estimado por Aula (Definido pelo Instrutor)
                            </span>
                            <div className={styles.priceTierGrid}>
                                {PRICE_TIERS.map((tier) => (
                                    <button
                                        key={tier.value}
                                        type="button"
                                        className={`${styles.tierBtn} ${unitPrice === tier.value ? styles.tierActive : ''}`}
                                        onClick={() => setUnitPrice(tier.value)}
                                    >
                                        <strong>{tier.title}</strong>
                                        <span>{tier.subtitle}</span>
                                    </button>
                                ))}
                            </div>
                            <p className={styles.disclaimerNote}>
                                A BePilot não tabela preço: cada instrutor define o seu valor e você escolhe conforme seu bolso.
                            </p>
                        </div>
                    </div>

                    {/* Coluna Direita: Recibo Transparente em 2 Blocos */}
                    <div className={styles.calcReceipt}>
                        <div className={styles.receiptBlock}>
                            <span className={styles.blockTitle}>Bloco 1 — Taxas e Exames do Estado</span>
                            <div className={styles.receiptLine}>
                                <span>Curso Teórico (App CNH do Brasil)</span>
                                <strong className={styles.freeValue}>R$ 0,00 (Grátis)</strong>
                            </div>
                            <div className={styles.receiptLine}>
                                <span>CNH Digital</span>
                                <strong className={styles.freeValue}>R$ 0,00 (Grátis)</strong>
                            </div>
                            {calcProfile === 'FIRST_CNH' && (
                                <div className={styles.receiptLine}>
                                    <span>Taxas Detran + Exames ({stateObj.label})</span>
                                    <strong>~{formatCurrency(stateObj.fee)}</strong>
                                </div>
                            )}
                            {calcProfile === 'RETEST_LADV' && (
                                <div className={styles.receiptLine}>
                                    <span>1º Reteste no RJ (Portaria 7.120, Art. 21)</span>
                                    <strong className={styles.freeValue}>R$ 0,00 (Isento de DUDA)</strong>
                                </div>
                            )}
                            {calcProfile === 'LICENSED_FEAR' && (
                                <div className={styles.receiptLine}>
                                    <span>Taxas de Detran</span>
                                    <strong className={styles.freeValue}>R$ 0,00 (Já habilitado)</strong>
                                </div>
                            )}
                        </div>

                        <div className={styles.receiptBlock}>
                            <span className={styles.blockTitle}>Bloco 2 — Só as Aulas Práticas</span>
                            <div className={styles.receiptLine}>
                                <span>
                                    {lessonCount} {lessonCount === 1 ? 'aula' : 'aulas'} × R$ {unitPrice} (valor livre do instrutor)
                                </span>
                                <strong>{formatCurrency(lessonsTotal)}</strong>
                            </div>
                        </div>

                        <div className={styles.totalContainer}>
                            <span className={styles.totalLabel}>Investimento Total Estimado</span>
                            <strong className={styles.totalAmount}>{formatCurrency(grandTotal)}</strong>

                            {calcProfile === 'FIRST_CNH' && estimatedSavings > 250 && (
                                <span className={styles.savingsPill}>
                                    Economia média de ~{formatCurrency(estimatedSavings)} vs. autoescola tradicional (R$ {traditionalMin.toLocaleString('pt-BR')} – R$ {traditionalMax.toLocaleString('pt-BR')}+)
                                </span>
                            )}
                        </div>

                        <Link
                            to={`/mapa-de-perfil?perfil=${targetProfileParam}&aulas=${lessonCount}&uf=${selectedState}`}
                            className={styles.receiptCta}
                        >
                            <span>Entrar na Fila de Pré-Lançamento + Mapear Perfil</span>
                            <ArrowRight size={17} aria-hidden="true" />
                        </Link>
                    </div>
                </div>
            </div>
        </section>
    );
}

export default Pricing;

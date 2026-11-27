import React from 'react';
import { Link } from 'react-router-dom';
import styles from './Footer.module.css';
import logoWhite from '../../assets/bepilot-logo-white.png';
import { Instagram, Facebook, Mail, MapPin, ShieldCheck, FileText } from 'lucide-react';
import { FaTiktok } from 'react-icons/fa';

const Footer = () => {
    return (
        <footer className={styles.footer}>
            <div className={styles.container}>
                {/* Coluna 1 — Marca */}
                <div className={styles.brandCol}>
                    <img src={logoWhite} alt="BePilot — Conecte. Aprenda. Pilote." className={styles.logo} />
                    <p className={styles.brandDesc}>
                        Conecte. Aprenda. Pilote. A infraestrutura segura que conecta alunos e motoristas habilitados a instrutores autônomos credenciados pelo Detran.
                    </p>
                    <div className={styles.trustBadge}>
                        <ShieldCheck size={16} aria-hidden="true" />
                        <span>Conformidade Portarias Detran-RJ 7.065, 7.082 e 7.120/2026</span>
                    </div>
                </div>

                {/* Coluna 2 — Para Alunos */}
                <div className={styles.col}>
                    <h4>Para Alunos</h4>
                    <Link to="/para-alunos">Para Alunos & Casos Atendidos</Link>
                    <Link to="/mapa-de-perfil">Mapear Meu Perfil</Link>
                    <Link to="/planos">Calculadora CNH 2026</Link>
                    <Link to="/como-funciona">Como Funciona (PIN)</Link>
                </div>

                {/* Coluna 3 — Para Instrutores */}
                <div className={styles.col}>
                    <h4>Para Instrutores</h4>
                    <Link to="/seja-instrutor">Área do Instrutor</Link>
                    <Link to="/mapa-de-perfil?perfil=ACTIVE_INSTRUCTOR">Pesquisa de Campo B2B</Link>
                    <Link to="/blog/como-se-credenciar-instrutor-autonomo-detran-rj-portaria-7082">
                        Guia Portaria 7.082/2026
                    </Link>
                    <Link to="/sobre">Sobre a BePilot</Link>
                </div>

                {/* Coluna 4 — Blog & Atendimento */}
                <div className={styles.col}>
                    <h4>Blog & Atendimento</h4>
                    <Link to="/blog">Blog BePilot (Notícias & Guias)</Link>
                    <Link to="/contato">Canais e Comunidades</Link>
                    <a href="mailto:atendimento@bepilot.com.br" className={styles.contactItem}>
                        <Mail size={16} aria-hidden="true" />
                        <span>atendimento@bepilot.com.br</span>
                    </a>
                    <p className={styles.contactItem}>
                        <MapPin size={16} aria-hidden="true" />
                        <span>Rio de Janeiro, RJ — 5 Polos Capital</span>
                    </p>
                    <a href="/llms.txt" target="_blank" rel="noopener noreferrer" className={styles.llmLink}>
                        <FileText size={14} aria-hidden="true" />
                        <span>Índice para IAs (/llms.txt)</span>
                    </a>

                    <div className={styles.socials}>
                        <a target="_blank" rel="noopener noreferrer" href="https://www.instagram.com/bepilot_br/" aria-label="Instagram da BePilot">
                            <Instagram size={18} />
                        </a>
                        <a target="_blank" rel="noopener noreferrer" href="https://www.tiktok.com/@bepilot_br" aria-label="TikTok da BePilot">
                            <FaTiktok size={16} />
                        </a>
                        <a target="_blank" rel="noopener noreferrer" href="https://www.facebook.com/bepilot_br" aria-label="Facebook da BePilot">
                            <Facebook size={18} />
                        </a>
                    </div>
                </div>
            </div>

            <div className={styles.copyright}>
                <div className={styles.copyrightInner}>
                    <span>&copy; 2026 BePilot Tecnologia. Todos os direitos reservados.</span>
                    <span>Operação Alpha — Rio de Janeiro (Capital) & Pesquisa Nacional.</span>
                </div>
            </div>
        </footer>
    );
};

export default Footer;

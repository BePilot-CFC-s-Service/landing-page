import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import styles from './Header.module.css';
import logo from '../../assets/bepilot-logo-navbar.png';

const Header = () => {
    const [isOpen, setIsOpen] = useState(false);
    const location = useLocation();

    const isInstructorPage = location.pathname.startsWith('/seja-instrutor');

    const isActive = (path) => {
        if (path === '/') return location.pathname === '/';
        if (path === '/blog') {
            return location.pathname.startsWith('/blog') || location.pathname.startsWith('/radar');
        }
        return location.pathname.startsWith(path);
    };

    const closeMenu = () => setIsOpen(false);

    useEffect(() => {
        setIsOpen(false);
    }, [location.pathname, location.hash]);

    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key === 'Escape') setIsOpen(false);
        };
        if (isOpen) {
            window.addEventListener('keydown', handleKeyDown);
        }
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isOpen]);

    const handleInstructorScroll = (e) => {
        closeMenu();
        if (isInstructorPage) {
            const target = document.getElementById('cadastro-instrutor');
            if (target) {
                e.preventDefault();
                target.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        }
    };

    const ctaHref = isInstructorPage ? '#cadastro-instrutor' : '/mapa-de-perfil';
    const ctaLabel = isInstructorPage ? 'Cadastrar Instrutor' : 'Mapear Meu Perfil';

    return (
        <>
            {isOpen && (
                <div
                    className={styles.backdrop}
                    onClick={closeMenu}
                    aria-hidden="true"
                />
            )}

            <div className={styles.headerShell}>
                <header className={styles.pillBar}>
                    <Link
                        to="/"
                        className={styles.logoLink}
                        onClick={closeMenu}
                        aria-label="BePilot Início"
                    >
                        <img
                            src={logo}
                            alt="BePilot — Conecte. Aprenda. Pilote."
                            className={styles.logo}
                        />
                    </Link>

                    <nav className={styles.desktopNav} aria-label="Navegação principal">
                        <Link
                            to="/para-alunos"
                            className={`${styles.navLink} ${isActive('/para-alunos') ? styles.active : ''}`}
                        >
                            Para Alunos
                        </Link>
                        <Link
                            to="/seja-instrutor"
                            className={`${styles.navLink} ${isActive('/seja-instrutor') ? styles.active : ''}`}
                        >
                            Para Instrutores
                        </Link>
                        <Link
                            to="/como-funciona"
                            className={`${styles.navLink} ${isActive('/como-funciona') ? styles.active : ''}`}
                        >
                            Como funciona
                        </Link>
                        <Link
                            to="/planos"
                            className={`${styles.navLink} ${isActive('/planos') ? styles.active : ''}`}
                        >
                            Calculadora
                        </Link>
                        <Link
                            to="/blog"
                            className={`${styles.navLink} ${isActive('/blog') ? styles.active : ''}`}
                        >
                            Blog
                        </Link>
                    </nav>

                    <div className={styles.rightCluster}>
                        {isInstructorPage ? (
                            <a
                                href={ctaHref}
                                onClick={handleInstructorScroll}
                                className={styles.desktopCta}
                            >
                                {ctaLabel}
                            </a>
                        ) : (
                            <Link to={ctaHref} className={styles.desktopCta}>
                                {ctaLabel}
                            </Link>
                        )}

                        <button
                            type="button"
                            className={styles.hamburger}
                            onClick={() => setIsOpen((prev) => !prev)}
                            aria-label={isOpen ? 'Fechar menu de navegação' : 'Abrir menu de navegação'}
                            aria-expanded={isOpen}
                        >
                            {isOpen ? <X size={22} /> : <Menu size={22} />}
                        </button>
                    </div>
                </header>

                {isOpen && (
                    <nav className={styles.mobileCard} aria-label="Menu mobile">
                        <div className={styles.mobileLinks}>
                            <Link
                                to="/para-alunos"
                                className={`${styles.mobileLink} ${isActive('/para-alunos') ? styles.mobileActive : ''}`}
                                onClick={closeMenu}
                            >
                                Para Alunos
                            </Link>
                            <Link
                                to="/seja-instrutor"
                                className={`${styles.mobileLink} ${isActive('/seja-instrutor') ? styles.mobileActive : ''}`}
                                onClick={closeMenu}
                            >
                                Para Instrutores
                            </Link>
                            <Link
                                to="/como-funciona"
                                className={`${styles.mobileLink} ${isActive('/como-funciona') ? styles.mobileActive : ''}`}
                                onClick={closeMenu}
                            >
                                Como funciona
                            </Link>
                            <Link
                                to="/planos"
                                className={`${styles.mobileLink} ${isActive('/planos') ? styles.mobileActive : ''}`}
                                onClick={closeMenu}
                            >
                                Calculadora CNH 2026
                            </Link>
                            <Link
                                to="/blog"
                                className={`${styles.mobileLink} ${isActive('/blog') ? styles.mobileActive : ''}`}
                                onClick={closeMenu}
                            >
                                Blog BePilot
                            </Link>
                        </div>

                        {isInstructorPage ? (
                            <a
                                href={ctaHref}
                                onClick={handleInstructorScroll}
                                className={styles.mobileCta}
                            >
                                {ctaLabel}
                            </a>
                        ) : (
                            <Link
                                to={ctaHref}
                                onClick={closeMenu}
                                className={styles.mobileCta}
                            >
                                {ctaLabel}
                            </Link>
                        )}
                    </nav>
                )}
            </div>
        </>
    );
};

export default Header;

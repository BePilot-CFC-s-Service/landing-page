import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import styles from './HomeFaqAndInstructorBanner.module.css';

const HomeFaqAndInstructorBanner = () => {
    return (
        <section className={styles.instructorBannerBand} aria-labelledby="banner-instrutor-titulo">
            <div className={styles.container}>
                <div className={styles.instructorCard}>
                    <div className={styles.instructorCopy}>
                        <span className={styles.instructorEyebrow}>ÁREA EXCLUSIVA PARA INSTRUTORES</span>
                        <h2 id="banner-instrutor-titulo">
                            É instrutor de trânsito credenciado (ou quer atuar como autônomo)?
                        </h2>
                        <p>
                            Receba alunos qualificados da sua região, defina sua agenda com autonomia e acompanhe seus ganhos no painel financeiro completo dentro do App do Instrutor.
                        </p>
                    </div>
                    <Link to="/seja-instrutor" className={styles.instructorBtn}>
                        <span>Acessar Área do Instrutor</span>
                        <ArrowRight size={17} aria-hidden="true" />
                    </Link>
                </div>
            </div>
        </section>
    );
};

export default HomeFaqAndInstructorBanner;

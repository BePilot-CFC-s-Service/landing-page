import React from 'react';
import { Routes, Route } from 'react-router-dom';
import './App.css';
import Home from './pages/Home/Home';
import NotFound from './pages/NotFound/NotFound';
import BePilotAmbassador from './pages/FormInstructor/BePilotAmbassador.jsx';
import BePilotStudent from './pages/FormStudent/FormStudent.jsx';
import StudentsPage from './pages/Students/StudentsPage.jsx';
import BePilotCFC from './pages/FormCFC/FormCFC.jsx';
import Plans from './pages/Plans/Plans.jsx';
import About from './pages/About/About.jsx';
import HowWork from './pages/HowWork/HowWork.jsx';
import BePilotInstructor from './pages/FormInstructor/BePilotInstructor.jsx';
import Contact from './pages/Contact/Contact.jsx';
import RadarPage from './pages/Radar/RadarPage.jsx';

function App() {
    return (
        <div>
            <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/para-alunos" element={<StudentsPage />} />
                <Route path="/blog" element={<RadarPage />} />
                <Route path="/blog/:slug" element={<RadarPage />} />
                <Route path="/radar" element={<RadarPage />} />
                <Route path="/radar/:slug" element={<RadarPage />} />
                <Route path="/seja-instrutor" element={<BePilotInstructor />} />
                <Route path="/seja-embaixador" element={<BePilotAmbassador />} />
                <Route path="/seja-aluno" element={<BePilotStudent />} />
                <Route path="/mapa-de-perfil" element={<BePilotStudent />} />
                <Route path="/seja-cfc" element={<BePilotCFC />} />
                <Route path="/planos" element={<Plans />} />
                <Route path="/calculadora" element={<Plans />} />
                <Route path="/sobre" element={<About />} />
                <Route path="/como-funciona" element={<HowWork />} />
                <Route path="/contato" element={<Contact />} />
                <Route path="*" element={<NotFound />} />
            </Routes>
        </div>
    );
}

export default App;

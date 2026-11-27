import React, { useEffect } from "react";
import Header from "../../components/Header/Header";
import Hero from "../../components/Hero/Hero";
import HowItWorksStrip from "../../components/HowItWorksStrip/HowItWorksStrip";
import Features from "../../components/Features/Features";
import HomeFaqAndInstructorBanner from "../../components/HomeFaqAndInstructorBanner/HomeFaqAndInstructorBanner";
import Footer from "../../components/Footer/Footer";
import { trackVisitorEvent } from "../../utils/telemetry";

function Home() {
    useEffect(() => {
        trackVisitorEvent("page_view", { page: "home" });
    }, []);

    return (
        <div>
            <Header />
            <main>
                <Hero />
                <HowItWorksStrip />
                <Features />
                <HomeFaqAndInstructorBanner />
            </main>
            <Footer />
        </div>
    );
}

export default Home;

import { Navbar } from "@/components/Navbar";
import { Hero } from "@/components/Hero";
import { Services } from "@/components/Services";
import { Work } from "@/components/Work";
import { Directors } from "@/components/Directors";
import { About } from "@/components/About";
import { FAQ } from "@/components/FAQ";
import { Contact } from "@/components/Contact";
import { Footer } from "@/components/Footer";
import { ChatBot } from "@/components/ChatBot";
import { Scroll3DSection } from "@/components/Scroll3DSection";
import { ScrollTunnel } from "@/components/ScrollTunnel";

const Index = () => {
  return (
    <div className="min-h-screen relative scroll-3d-container">
      <ScrollTunnel />
      <Navbar />
      
      <Scroll3DSection effect="zoomTunnel" intensity={0.6}>
        <Hero />
      </Scroll3DSection>
      
      <Scroll3DSection effect="rotateX" intensity={0.8}>
        <Services />
      </Scroll3DSection>
      
      <Scroll3DSection effect="tiltIn" intensity={0.7}>
        <Work />
      </Scroll3DSection>
      
      <Scroll3DSection effect="flipIn" intensity={0.5}>
        <Directors />
      </Scroll3DSection>
      
      <Scroll3DSection effect="rotateY" intensity={0.6}>
        <About />
      </Scroll3DSection>
      
      <Scroll3DSection effect="spiralIn" intensity={0.4}>
        <FAQ />
      </Scroll3DSection>
      
      <Scroll3DSection effect="zoomTunnel" intensity={0.5}>
        <Contact />
      </Scroll3DSection>
      
      <Footer />
      <ChatBot />
    </div>
  );
};

export default Index;

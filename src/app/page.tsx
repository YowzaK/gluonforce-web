import Cta from "@/components/Cta";
import Footer from "@/components/Footer";
import Hero from "@/components/Hero";
import Marquee from "@/components/Marquee";
import Process from "@/components/Process";
import Services from "@/components/Services";
import SriLanka from "@/components/SriLanka";

export default function Home() {
  return (
    <>
      <main>
        <Hero />
        <Marquee />
        <Services />
        <Process />
        <SriLanka />
        <Cta />
      </main>
      <Footer />
    </>
  );
}

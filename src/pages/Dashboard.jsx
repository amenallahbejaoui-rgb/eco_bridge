import { useEffect } from "react";
import Home from "./main/Home/Home";
import About from "./main/About/About";
import Services from "./main/Services/Services";
import Map from "./main/Map/Map";
import Feedback from "./main/Feedback/Feedback";
import Footer from "./main/Footer/Footer";

export default function Dashboard() {
  useEffect(() => {
    // Scroll-reveal observer for .reveal elements (matching EcoBridge_Merged behavior)
    const revEls = document.querySelectorAll(".reveal");
    if (revEls.length > 0) {
      const ro = new IntersectionObserver(
        (entries) => {
          entries.forEach((e, i) => {
            if (e.isIntersecting) {
              setTimeout(() => e.target.classList.add("in"), i * 65);
              ro.unobserve(e.target);
            }
          });
        },
        { threshold: 0.1 }
      );
      revEls.forEach((el) => ro.observe(el));
      return () => ro.disconnect();
    }
  }, []);

  return (
    <main>
      {/* Home renders #hero and #sponsors */}
      <Home />

      {/* Map section */}
      <section id="map">
        <Map />
      </section>

      {/* Services renders #how and #roles */}
      <Services />

      {/* Lifecycle + About */}
      <About />

      {/* Reviews + Contact */}
      <Feedback />

      {/* Lifecycle panel + CTA + Footer */}
      <Footer />
    </main>
  );
}

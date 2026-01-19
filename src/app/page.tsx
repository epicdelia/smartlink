import {
  Header,
  Hero,
  Features,
  Platforms,
  CTA,
  Footer,
} from "@/components/landing";

export default function Home() {
  return (
    <>
      <Header />
      <main className="pt-16">
        <Hero />
        <section id="features">
          <Features />
        </section>
        <section id="platforms">
          <Platforms />
        </section>
        <CTA />
      </main>
      <Footer />
    </>
  );
}

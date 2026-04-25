import Nav from "@/components/Nav";
import Hero from "@/components/Hero";
import Steps from "@/components/Steps";
import ModuleGrid from "@/components/ModuleGrid";
import Footer from "@/components/Footer";
import styles from "@/app/page.module.css";
import Link from "next/link";

export default function Home() {
  return (
    <>
      <Nav />
      <Hero />
      <Steps />
      <ModuleGrid />
      <div className={styles.ctaBand}>
        <h2>Pronto para começar?</h2>
        <p>Seu primeiro exercício leva menos de 5 minutos. Sem cadastro necessário.</p>
        <Link className={`btn-primary ripple-btn`} href="/learning">
          Comece agora — é grátis
        </Link>
      </div>
      <Footer />
    </>
  );
}

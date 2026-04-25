"use client";

import Link from "next/link";
import styles from "@/app/page.module.css";
import { useState } from "react";

export default function Hero() {
  const [runText, setRunText] = useState("▶ Executar");

  const handleRunClick = () => {
    setRunText("▶ 5");
    setTimeout(() => {
      setRunText("▶ Executar");
    }, 1500);
  };

  return (
    <section className={styles.hero}>
      <div className={styles.heroGlow}></div>
      <div className={styles.heroInner}>
        <div className={styles.heroEyebrow}>aprenda javascript</div>
        <h1 className={styles.heroH1}>
          Aprenda JavaScript<br />
          <span>fazendo.</span>
        </h1>
        <p className={styles.heroSub}>
          Exercícios práticos, do zero ao avançado. Sem vídeo, sem enrolação —
          só você e o código.
        </p>
        <div className={styles.heroActions}>
          <Link href="/learning" className="btn-primary ripple-btn">
            Comece agora
          </Link>
          <Link href="#modulos" className="btn-ghost ripple-btn">
            Ver módulos
          </Link>
        </div>
        <div className={styles.heroStat}>
          <div className={styles.stat}>
            <div className={styles.statVal}>120+</div>
            <div className={styles.statLbl}>exercícios</div>
          </div>
          <div className={styles.stat}>
            <div className={styles.statVal}>12</div>
            <div className={styles.statLbl}>módulos</div>
          </div>
          <div className={styles.stat}>
            <div className={styles.statVal}>0</div>
            <div className={styles.statLbl}>pré-requisitos</div>
          </div>
        </div>
        <div className={styles.heroCode}>
          <div className={styles.hcBar}>
            <div className={styles.hcDot} style={{ background: "#ff5f57" }}></div>
            <div className={styles.hcDot} style={{ background: "#febc2e" }}></div>
            <div className={styles.hcDot} style={{ background: "#28c840" }}></div>
            <span className={styles.hcTitle}>exercicio-01.js</span>
          </div>
          <div className={styles.hcBody}>
            <span className="cmt">// Escreva uma função que some dois números</span>
            <br />
            <span className="kw">function</span> <span className="fn">soma</span>
            <span className="pun">(</span>
            <span className="var">a</span>
            <span className="pun">,</span> <span className="var">b</span>
            <span className="pun">) {"{"}</span>
            <br />
            &nbsp;&nbsp;<span className="cmt">// seu código aqui</span>
            <br />
            &nbsp;&nbsp;<span className="kw">return</span> <span className="var">a</span>{" "}
            <span className="pun">+</span> <span className="var">b</span>
            <span className="pun">;</span>
            <br />
            <span className="pun">{"}"}</span>
          </div>
          <button className={styles.runBtn} onClick={handleRunClick}>
            {runText}
          </button>
        </div>
      </div>
    </section>
  );
}

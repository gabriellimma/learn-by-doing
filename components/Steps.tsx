import styles from "@/app/page.module.css";

export default function Steps() {
  return (
    <div id="como-funciona" style={{ borderTop: "1px solid #1e1e1e" }}>
      <div className={styles.section}>
        <div className={styles.sectionLabel}>como funciona</div>
        <div className={styles.sectionTitle}>Leia. Entenda. Code.</div>
        <div className={styles.sectionSub}>
          Cada exercício é pequeno e focado. Você lê a explicação, escreve o código, e vê o resultado na hora.
        </div>
        <div className={styles.steps}>
          <div className={styles.step}>
            <div className={styles.stepNum}>01</div>
            <div className={styles.stepTitle}>Leia o enunciado</div>
            <div className={styles.stepDesc}>
              Cada exercício explica o conceito com exemplos claros e concisos, sem enrolação.
            </div>
          </div>
          <div className={styles.step}>
            <div className={styles.stepNum}>02</div>
            <div className={styles.stepTitle}>Escreva o código</div>
            <div className={styles.stepDesc}>
              Uma IDE no browser, sem configuração. Escreva, edite e itere diretamente na tela.
            </div>
          </div>
          <div className={styles.step}>
            <div className={styles.stepNum}>03</div>
            <div className={styles.stepTitle}>Execute e avance</div>
            <div className={styles.stepDesc}>
              Seus testes rodam no instante. Acertou? Próximo. Errou? Entenda o erro e tente de novo.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

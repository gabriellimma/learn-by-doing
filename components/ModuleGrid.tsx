import styles from "@/app/page.module.css";

const MODULES = [
  {
    id: "01",
    name: "Fundamentos",
    description: "Variáveis, tipos de dados, operadores e estruturas básicas de controle.",
    exercises: 12,
    status: "Disponível",
    active: true
  },
  {
    id: "02",
    name: "Funções",
    description: "Declaração, expressão, arrow functions, escopo e closures.",
    exercises: 10,
    status: "Disponível",
    active: false
  },
  {
    id: "03",
    name: "Arrays",
    description: "map, filter, reduce, find e manipulação de listas.",
    exercises: 14,
    status: "Em breve",
    active: false
  },
  {
    id: "04",
    name: "Objetos",
    description: "Propriedades, métodos, desestruturação e spread.",
    exercises: 11,
    status: "Em breve",
    active: false
  },
  {
    id: "05",
    name: "Assíncrono",
    description: "Callbacks, Promises, async/await e tratamento de erros.",
    exercises: 9,
    status: "Em breve",
    active: false
  },
  {
    id: "06",
    name: "DOM",
    description: "Seleção de elementos, eventos e manipulação do HTML.",
    exercises: 13,
    status: "Em breve",
    active: false
  }
];

export default function ModuleGrid() {
  return (
    <div id="modulos" style={{ borderTop: "1px solid #1e1e1e", background: "var(--surface)" }}>
      <div className={styles.section}>
        <div className={styles.sectionLabel}>módulos</div>
        <div className={styles.sectionTitle}>Do zero ao avançado.</div>
        <div className={styles.sectionSub}>
          Cada módulo aprofunda um conceito. Siga a ordem ou pule para o que precisa.
        </div>
        <div className={styles.modulesGrid}>
          {MODULES.map((mod) => (
            <div key={mod.id} className={`${styles.modCard} ${mod.active ? styles.modCardActive : ""}`}>
              <div className={styles.modLabel}>Módulo {mod.id}</div>
              <div className={styles.modName}>{mod.name}</div>
              <div className={styles.modDesc}>{mod.description}</div>
              <div className={styles.modFooter}>
                <span className={`badge ${mod.status === "Disponível" ? styles.bGreen : styles.bGray}`}>
                  {mod.status}
                </span>
                <span className={styles.modCount}>{mod.exercises} exercícios</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

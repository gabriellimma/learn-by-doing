"use client";

import CodeMirror from "@uiw/react-codemirror";
import { javascript } from "@codemirror/lang-javascript";
import { EditorView } from "@codemirror/view";

const INITIAL_CODE = `// Exercício 03 — Funções básicas

function soma(a, b) {
  // seu código aqui
}

function multiplica(a, b) {
  // seu código aqui
}`;

const customTheme = EditorView.theme({
  "&": {
    backgroundColor: "transparent !important",
    color: "var(--fg)",
    height: "100%",
  },
  ".cm-content": {
    fontFamily: "var(--mono)",
    fontSize: "13px",
    lineHeight: "1.85",
    padding: "20px 20px 20px 0",
  },
  "&.cm-focused": {
    outline: "none"
  },
  ".cm-gutters": {
    backgroundColor: "transparent",
    color: "var(--fg-faint)",
    border: "none",
    fontFamily: "var(--mono)",
    fontSize: "13px",
    paddingTop: "20px",
    paddingRight: "16px",
    paddingLeft: "10px",
  },
  ".cm-activeLineGutter": {
    backgroundColor: "transparent",
    color: "var(--accent)"
  },
  ".cm-activeLine": {
    backgroundColor: "rgba(255, 255, 255, 0.03)"
  },
  ".cm-cursor": {
    borderLeftColor: "var(--accent)",
    borderLeftWidth: "2px"
  }
});

export default function CodeEditor() {
  return (
    <div style={{ flex: 1, overflow: "auto", position: "relative", minHeight: 0 }}>
      <CodeMirror
        value={INITIAL_CODE}
        height="100%"
        extensions={[javascript(), customTheme]}
        basicSetup={{
          lineNumbers: true,
          highlightActiveLineGutter: true,
          foldGutter: false,
          dropCursor: false,
          allowMultipleSelections: false,
          indentOnInput: true,
        }}
        theme="dark" // acts as a base for tokens
      />
    </div>
  );
}

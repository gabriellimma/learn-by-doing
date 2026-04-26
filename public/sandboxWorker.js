// /public/sandboxWorker.js

self.addEventListener("message", (e) => {
  const { code, testCases = [] } = e.data;

  if (!code) return;

  // Intercept console.log, console.warn, console.error
  const originalLog = console.log;
  const originalWarn = console.warn;
  const originalError = console.error;

  const logs = [];

  console.log = (...args) => {
    const text = args.map(a => typeof a === 'object' ? JSON.stringify(a) : String(a)).join(" ");
    self.postMessage({ type: "log", text });
    originalLog(...args);
  };

  console.warn = (...args) => {
    const text = args.map(a => typeof a === 'object' ? JSON.stringify(a) : String(a)).join(" ");
    self.postMessage({ type: "warn", text });
    originalWarn(...args);
  };

  console.error = (...args) => {
    const text = args.map(a => typeof a === 'object' ? JSON.stringify(a) : String(a)).join(" ");
    self.postMessage({ type: "error", text });
    originalError(...args);
  };

  try {
    let fullCode = code;
    
    // Inject test cases if they exist
    if (testCases && testCases.length > 0) {
      const testsArr = testCases.map(tc => `
        try {
          const res = ${tc};
          if (res === true) {
            __results.push({ passed: true });
          } else {
            __results.push({ passed: false, error: "Retornou valor incorreto." });
          }
        } catch(err) {
          __results.push({ passed: false, error: err.toString() });
        }
      `).join("");
      
      fullCode = `
        ${code}
        
        const __results = [];
        ${testsArr}
        return __results;
      `;
    }

    // We execute the code in the global scope of the worker
    // Using new Function prevents the code from having access to lexical scope of the worker,
    // but self is still accessible.
    const runCode = new Function(fullCode);
    const result = runCode();
    
    if (testCases && testCases.length > 0 && Array.isArray(result)) {
      self.postMessage({ type: "test_results", results: result });
    } else if (result !== undefined) {
      self.postMessage({ type: "return", text: String(result) });
    }
  } catch (err) {
    self.postMessage({ type: "error", text: err.toString() });
  } finally {
    // Restore original console just in case
    console.log = originalLog;
    console.warn = originalWarn;
    console.error = originalError;
    
    self.postMessage({ type: "done" });
  }
});

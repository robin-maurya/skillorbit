"use client";
import { Editor } from "@monaco-editor/react";
import { Check, Play, Save, Send } from "lucide-react";
import { useEffect, useState } from "react";

export default function CodingPage() {
  const [language, setLanguage] = useState("java");
  const [code, setCode] = useState("public class Main {\n  public static void main(String[] args) {\n    System.out.println(\"Hello, SkillOrbit!\");\n  }\n}");
  const [output, setOutput] = useState("");
  const [status, setStatus] = useState("Not started");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const savedCode = window.localStorage.getItem("devtrack-coding-code");
    const savedLanguage = window.localStorage.getItem("devtrack-coding-language");
    if (savedLanguage) setLanguage(savedLanguage);
    if (savedCode) {
      if (savedLanguage === "javascript" && savedCode.includes("public class Main")) {
        setCode("console.log(\"Hello, SkillOrbit!\");");
      } else if (savedLanguage === "java" && savedCode.includes("console.log")) {
        setCode("public class Main {\n  public static void main(String[] args) {\n    System.out.println(\"Hello, SkillOrbit!\");\n  }\n}");
      } else {
        setCode(savedCode);
      }
    }
  }, []);

  function changeLanguage(nextLanguage: string) {
    setLanguage(nextLanguage);
    window.localStorage.setItem("devtrack-coding-language", nextLanguage);
    const templates: Record<string, string> = {
      java: "public class Main {\n  public static void main(String[] args) {\n    System.out.println(\"Hello, SkillOrbit!\");\n  }\n}",
      javascript: "console.log(\"Hello, SkillOrbit!\");",
      typescript: "const message: string = \"Hello, SkillOrbit!\";\nconsole.log(message);",
      python: "print(\"Hello, SkillOrbit!\")",
      cpp: "#include <iostream>\n\nint main() {\n  std::cout << \"Hello, SkillOrbit!\";\n  return 0;\n}",
      c: "#include <stdio.h>\n\nint main() {\n  printf(\"Hello, SkillOrbit!\");\n  return 0;\n}",
    };
    setCode(templates[nextLanguage]);
    window.localStorage.setItem("devtrack-coding-code", templates[nextLanguage]);
  }

  function saveCode() {
    window.localStorage.setItem("devtrack-coding-code", code);
    window.localStorage.setItem("devtrack-coding-attempt", JSON.stringify({ language, code, date: new Date().toISOString() }));
    setSaved(true);
    setStatus("Attempted");
    window.setTimeout(() => setSaved(false), 1800);
  }

  function runCode() {
    setStatus("Attempted");
    if (language === "javascript") {
      const logs: string[] = [];
      try {
        const originalLog = console.log;
        console.log = (...items) => logs.push(items.map(String).join(" "));
        new Function(code)();
        console.log = originalLog;
        setOutput(logs.length ? logs.join("\n") : "Execution completed with no console output.");
      } catch (error) {
        setOutput(`Runtime error: ${error instanceof Error ? error.message : String(error)}`);
      }
    } else if (language === "typescript") {
      setOutput("TypeScript execution requires a configured Judge0 or TypeScript runtime. Source code saved locally.");
    } else if (language === "python") {
      setOutput("Python execution requires a configured Judge0 service. Source code saved locally.");
    } else if (language === "cpp" || language === "c") {
      setOutput("C/C++ execution requires a configured Judge0 service. Source code saved locally.");
    } else {
      setOutput("Java execution requires a configured Judge0 service. Source code saved locally.");
    }
  }

  function submitCode() {
    saveCode();
    setStatus("Solved");
    setOutput((current) => `${current}${current ? "\n" : ""}Attempt submitted locally.`);
  }

  return (
    <section className="page-container">
      <div className="mb-3 flex items-center justify-between">
        <div><h2 className="text-lg font-semibold">{language === "java" ? "Main.java" : `solution.${language === "cpp" ? "cpp" : language === "c" ? "c" : language}`}</h2><p className="text-xs text-zinc-500">{status}</p></div>
        <select value={language} onChange={(e) => changeLanguage(e.target.value)} className="rounded-lg border border-white/8 bg-[#10141c] px-3 py-2 text-sm"><option value="java">Java</option><option value="javascript">JavaScript</option><option value="typescript">TypeScript</option><option value="python">Python</option><option value="cpp">C++</option><option value="c">C</option></select>
      </div>
      <div className="overflow-hidden rounded-xl border border-white/7"><Editor height="520px" language={language} value={code} onChange={(value) => setCode(value ?? "")} theme="vs-dark" options={{ fontSize: 14, minimap: { enabled: false }, lineNumbers: "on", automaticLayout: true }} /></div>
      <div className="mt-3 rounded-xl border border-white/7 bg-[#10141c] p-4">
        <div className="mb-2 flex items-center justify-between"><p className="text-xs font-semibold">Output</p><p className="text-[10px] text-zinc-600">Attempt history is stored locally</p></div>
        <pre className="min-h-20 whitespace-pre-wrap text-sm text-zinc-300">{output || "Run code to see output."}</pre>
      </div>
      <div className="mt-3 flex justify-end gap-2">
        <button onClick={saveCode} className="flex items-center gap-2 rounded-lg border border-white/8 px-4 py-2.5 text-sm">{saved ? <Check className="size-4 text-emerald-400" /> : <Save className="size-4" />}{saved ? "Saved" : "Save"}</button>
        <button onClick={runCode} className="flex items-center gap-2 rounded-lg border border-violet-400/30 bg-violet-500/10 px-4 py-2.5 text-sm text-violet-300"><Play className="size-4" />Run code</button>
        <button onClick={submitCode} className="flex items-center gap-2 rounded-lg bg-violet-500 px-4 py-2.5 text-sm font-medium"><Send className="size-4" />Submit</button>
      </div>
    </section>
  );
}

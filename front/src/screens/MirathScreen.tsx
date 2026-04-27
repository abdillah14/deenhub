import { useState } from "react";
import { InputScreen } from "./mirathi/InputScreen";
import { ResultScreen } from "./mirathi/ResultScreen";
import { ExplanationScreen } from "./mirathi/ExplanationScreen";

type MirathView = "input" | "result" | "explanation";

export function MirathScreen() {
  const [view, setView] = useState<MirathView>("input");

  if (view === "explanation") {
    return (
      <ExplanationScreen onBack={() => setView("result")} />
    );
  }

  if (view === "result") {
    return (
      <ResultScreen
        onBack={() => setView("input")}
        onExplain={() => setView("explanation")}
      />
    );
  }

  return (
    <InputScreen onCalculate={() => setView("result")} />
  );
}

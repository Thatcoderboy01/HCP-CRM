import { useEffect, useState } from "react";

import { useAppSelector } from "./app/hooks";
import ChatAssistant from "./components/ChatAssistant";
import InteractionForm from "./components/InteractionForm";

const emptyForm = {
  hcp_name: "",
  interaction_type: "Meeting",
  date_time: "",
  topics_discussed: "",
  notes: "",
  materials_shared: "",
  samples_distributed: "",
  sentiment: "",
  outcomes: "",
  follow_up: ""
};

const joinList = (value) =>
  Array.isArray(value) ? value.filter(Boolean).join(", ") : value ? String(value) : "";

const toDateTimeLocal = (value) => {
  if (!value) {
    return "";
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "";
  }
  const offset = date.getTimezoneOffset() * 60000;
  const localDate = new Date(date.getTime() - offset);
  return localDate.toISOString().slice(0, 16);
};

export default function App() {
  const preview = useAppSelector((state) => state.chat.preview);
  const [formData, setFormData] = useState(emptyForm);

  useEffect(() => {
    if (!preview || !preview.extracted) {
      return;
    }
    const extracted = preview.extracted || {};
    setFormData((prev) => {
      const dateTime = toDateTimeLocal(extracted.date_time);
      return {
        hcp_name: extracted.hcp_name ?? prev.hcp_name ?? "",
        interaction_type: extracted.interaction_type ?? prev.interaction_type ?? "Meeting",
        date_time: dateTime,
        topics_discussed: joinList(extracted.topics_discussed) || prev.topics_discussed || "",
        notes: extracted.notes ?? prev.notes ?? "",
        materials_shared: joinList(extracted.materials_shared) || prev.materials_shared || "",
        samples_distributed:
          joinList(extracted.samples_distributed) || prev.samples_distributed || "",
        sentiment: preview.sentiment ?? "",
        outcomes: extracted.outcomes ?? prev.outcomes ?? "",
        follow_up: extracted.follow_up ?? preview.follow_up ?? prev.follow_up ?? ""
      };
    });
  }, [preview]);

  return (
    <div className="app-shell">
      <header className="app-header">
        <div>
          <p className="eyebrow">AI-First CRM</p>
          <h1>Log Interaction</h1>
          <p className="subtitle">
            Capture structured HCP engagement data with an AI assistant.
          </p>
        </div>
        <div className="header-pill">HCP Module</div>
      </header>
      <main className="app-main">
        <section className="panel panel-left">
          <InteractionForm formData={formData} setFormData={setFormData} />
        </section>
        <section className="panel panel-right">
          <ChatAssistant sentiment={formData.sentiment} />
        </section>
      </main>
    </div>
  );
}

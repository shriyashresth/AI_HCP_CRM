import InteractionForm from "./components/InteractionForm";
import AIChatPanel from "./components/AIChatPanel";
import AppHeader from "./components/AppHeader";
import Particles from "./components/Particles";
import Toast from "./components/Toast";
import { useState } from "react";
import "./App.css";

export default function App() {
  const [chatOpen, setChatOpen] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  return (
    <div className="app-wrapper">
      <Particles />
      <AppHeader />
      <div className="app-container">
        <InteractionForm onSaveSuccess={() => showToast("Interaction saved! 🌸")} />
      </div>
      <AIChatPanel open={chatOpen} onToggle={() => setChatOpen((o) => !o)} />
      {toast && <Toast message={toast.msg} type={toast.type} />}
    </div>
  );
}

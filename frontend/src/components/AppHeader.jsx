import "./AppHeader.css";

export default function AppHeader() {
  return (
    <header className="app-header">
      <div className="app-header-glow" />
      <div className="app-header-content">
        <h1 className="app-header-title">HCP Interaction CRM</h1>
        <p className="app-header-sub">AI-powered · Pharma field intelligence</p>
        <div className="app-header-deco">
          <div className="app-header-line" />
          <div className="app-header-dots">
            <span className="app-header-dot" />
            <span className="app-header-dot" />
            <span className="app-header-dot" />
          </div>
          <div className="app-header-line" />
        </div>
      </div>
    </header>
  );
}

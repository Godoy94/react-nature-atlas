interface HeaderProps {
  activeTab: "explore" | "notebook";
  notebookCount: number;
  onTabChange: (tab: "explore" | "notebook") => void;
}

export function Header({ activeTab, notebookCount, onTabChange }: HeaderProps) {
  return (
    <header className="atlas-header">
      <div className="container header-inner">
        <div className="brand">
          <span className="brand-emblem" aria-hidden="true">
            BIO
          </span>
          <div>
            <h1>Atlas da Natureza</h1>
            <p className="brand-subtitle">
              Observações de biodiversidade e vida selvagem via iNaturalist API
            </p>
          </div>
        </div>

        <nav className="tabs" aria-label="Navegação principal">
          <button
            type="button"
            className={activeTab === "explore" ? "tab-btn active" : "tab-btn"}
            aria-pressed={activeTab === "explore"}
            onClick={() => onTabChange("explore")}
          >
            Explorar Espécies
          </button>
          <button
            type="button"
            className={activeTab === "notebook" ? "tab-btn active" : "tab-btn"}
            aria-pressed={activeTab === "notebook"}
            onClick={() => onTabChange("notebook")}
          >
            Caderno de Campo
            <span className="tab-badge" aria-label={`${notebookCount} registros salvos`}>
              {notebookCount}
            </span>
          </button>
        </nav>
      </div>
    </header>
  );
}

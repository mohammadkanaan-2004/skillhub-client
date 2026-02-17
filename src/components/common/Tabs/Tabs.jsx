import "./Tabs.css";

function Tabs({ tabs, active, onChange }) {
  return (
    <div className="tabsBar">
      {tabs.map((tab) => (
        <button
          key={tab.key}
          type="button"
          className={`tabBtn ${active === tab.key ? "tabActive" : ""}`}
          onClick={() => onChange(tab.key)}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}

export default Tabs;

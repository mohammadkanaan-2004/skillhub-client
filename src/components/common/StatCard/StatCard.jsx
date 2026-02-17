import "./StatCard.css";

function StatCard({ label, value, subtext, iconBg, icon }) {
  return (
    <div className="statCard card">
      <div className="statCardTop">
        {iconBg && (
          <div className="statIconBox" style={{ background: iconBg }}>
            {icon && <span className="statIconEmoji">{icon}</span>}
          </div>
        )}
        <div className="statLabel">{label}</div>
      </div>
      <div className="statValue">{value}</div>
      {subtext && <div className="statSubtext">{subtext}</div>}
    </div>
  );
}

export default StatCard;

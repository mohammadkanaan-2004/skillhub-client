import "./ProgressBar.css";

function ProgressBar({ progress = 0, showLabel = true }) {
  const pct = Math.min(100, Math.max(0, Number(progress) || 0));
  return (
    <div className="progressBarWrap">
      <div className="progressTrack">
        <div className="progressFill" style={{ width: `${pct}%` }} />
      </div>
      {showLabel && <span className="progressLabel">{pct}%</span>}
    </div>
  );
}

export default ProgressBar;

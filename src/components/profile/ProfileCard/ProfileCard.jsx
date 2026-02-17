import "./ProfileCard.css";

function ProfileCard({ title, children }) {
  return (
    <div className="profileCard card">
      <div className="profileCardTitle">{title}</div>
      <div className="profileCardBody">{children}</div>
    </div>
  );
}

export default ProfileCard;

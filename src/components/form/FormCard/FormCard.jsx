import "./FormCard.css";

function FormCard({ title, children }) {
  return (
    <div className="formCard card">
      {title && <div className="formCardTitle">{title}</div>}
      <div className="formCardBody">{children}</div>
    </div>
  );
}

export default FormCard;

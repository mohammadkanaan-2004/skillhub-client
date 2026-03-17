import "./PrimaryButton.css";

function PrimaryButton({ children, onClick, type = "button", disabled, variant, className = "" }) {
  return (
    <button
      type={type}
      className={`primaryBtn ${variant || ""} ${className}`}
      onClick={onClick}
      disabled={disabled}
    >
      {children}
    </button>
  );
}

export default PrimaryButton;

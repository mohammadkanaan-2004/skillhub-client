import "./TextInput.css";

function TextInput({ label, name, value, onChange, type = "text", placeholder = "", required }) {
  return (
    <div className="textInputGroup">
      {label && <label className="fieldLabel" htmlFor={name}>{label}{required && " *"}</label>}
      <input
        id={name}
        name={name}
        type={type}
        value={value ?? ""}
        onChange={onChange}
        placeholder={placeholder}
        className="editInput"
      />
    </div>
  );
}

export default TextInput;

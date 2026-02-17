import "./SelectInput.css";

function SelectInput({ label, name, value, onChange, options = [] }) {
  return (
    <div className="selectInputGroup">
      {label && <label className="fieldLabel" htmlFor={name}>{label}</label>}
      <select id={name} name={name} value={value ?? ""} onChange={onChange} className="editInput selectEl">
        <option value="">— Select —</option>
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>{opt.label}</option>
        ))}
      </select>
    </div>
  );
}

export default SelectInput;

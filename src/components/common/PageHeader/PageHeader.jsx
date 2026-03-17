import "./PageHeader.css";

function PageHeader({ breadcrumb, title, subtitle }) {
  return (
    <div className="pageHeader section">
      {breadcrumb && <div className="breadcrumb">{breadcrumb}</div>}
      <h1 className="pageTitle">{title}</h1>
      {subtitle && <p className="pageSubtitle">{subtitle}</p>}
      <hr className="pageDivider" />
    </div>
  );
}

export default PageHeader;

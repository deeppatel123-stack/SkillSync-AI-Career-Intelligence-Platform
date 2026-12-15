export default function PageHeading({ title, description, children }) {
  return (
    <header className="workspace-page-heading">
      <div>
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      {children && <div className="workspace-page-actions">{children}</div>}
    </header>
  );
}

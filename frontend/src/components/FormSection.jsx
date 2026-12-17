import { useId } from 'react';

export default function FormSection({ title, icon, children, id }) {
  const heading = useId();
  return (
    <section className="editor-section" id={id} aria-labelledby={heading}>
      <div className="editor-section-layout">
        <h3 id={heading}><i className={'bi bi-' + icon} aria-hidden="true" />{title}</h3>
        <div className="editor-fields">{children}</div>
      </div>
    </section>
  );
}

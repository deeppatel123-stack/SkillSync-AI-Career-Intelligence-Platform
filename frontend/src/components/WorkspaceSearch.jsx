import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';

export default function WorkspaceSearch({ groups, onSectionChange }) {
  const [query, setQuery] = useState('');
  const dialog = useRef(null);
  const input = useRef(null);

  function openSearch() {
    const modal = dialog.current;
    if (!modal || modal.open) return;
    setQuery('');
    modal.showModal();
    input.current?.focus();
  }

  useEffect(() => {
    function handleShortcut(event) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        openSearch();
      }
    }
    document.addEventListener('keydown', handleShortcut);
    return () => document.removeEventListener('keydown', handleShortcut);
  }, []);

  const term = query.trim().toLowerCase();
  const results = groups.flatMap((group) => group.items.map((item) => ({ ...item, group: group.title })))
    .filter((item) => `${item.label} ${item.group}`.toLowerCase().includes(term));

  return (
    <>
      <button type="button" className="workspace-search-button" onClick={openSearch} aria-label="Find a page">
        <i className="bi bi-search" aria-hidden="true" /><span>Find a page…</span><kbd>Ctrl K</kbd>
      </button>
      <dialog className="workspace-search-dialog" ref={dialog} aria-labelledby="workspace-search-title">
        <div className="workspace-search-heading">
          <h2 id="workspace-search-title">Find a page</h2>
          <button type="button" className="workspace-icon-button" aria-label="Close page search" onClick={() => dialog.current.close()}>
            <i className="bi bi-x-lg" aria-hidden="true" />
          </button>
        </div>
        <div className="workspace-search-input">
          <i className="bi bi-search" aria-hidden="true" />
          <input ref={input} type="search" aria-label="Search workspace pages" placeholder="Search workspace pages…" value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => {
              const firstResult = dialog.current.querySelector('.workspace-search-results :is(a, button)');
              if (event.key === 'ArrowDown' && firstResult) {
                event.preventDefault();
                firstResult.focus();
              } else if (event.key === 'Enter' && firstResult) {
                event.preventDefault();
                firstResult.click();
              }
            }} />
        </div>
        {results.length ? <ul className="workspace-search-results" onKeyDown={(event) => {
          if (!['ArrowDown', 'ArrowUp'].includes(event.key)) return;
          const elements = Array.from(event.currentTarget.querySelectorAll('a, button'));
          const index = elements.indexOf(event.target);
          if (index < 0) return;
          event.preventDefault();
          if (event.key === 'ArrowUp' && index === 0) input.current.focus();
          else elements[Math.min(elements.length - 1, index + (event.key === 'ArrowDown' ? 1 : -1))].focus();
        }}>
          {results.map((item) => {
            const contents = <><i className={`bi bi-${item.icon}`} aria-hidden="true" /><span>{item.label}<small>{item.group}</small></span><i className="bi bi-arrow-right" aria-hidden="true" /></>;
            return (
              <li key={item.to || item.key}>
                {item.to ? <Link to={item.to} onClick={() => dialog.current.close()}>{contents}</Link> :
                  <button type="button" onClick={() => {
                    dialog.current.close();
                    onSectionChange?.(item.key);
                  }}>{contents}</button>}
              </li>
            );
          })}
        </ul> : <p className="workspace-search-empty" role="status">No matching pages.</p>}
      </dialog>
    </>
  );
}

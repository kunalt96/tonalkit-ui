import { Alert } from '@kuntiwar/tonalkit';
import { CodeBlock } from '../components/CodeBlock';
import { LiveExample } from '../components/LiveExample';
import { InlineMd } from '../components/InlineMd';
import { PropsTable } from '../components/PropsTable';
import { bySlug } from '../content';

export function scrollToId(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

export function ComponentPage({ slug }: { slug: string }) {
  const page = bySlug(slug);
  if (!page) return <Alert severity="warning" title="Page not found">There is no component called “{slug}”. Pick one from the sidebar.</Alert>;
  const toc = [
    ...page.examples.map((e, i) => ({ id: `ex-${i}`, label: e.title })),
    { id: 'api', label: 'API reference' },
    ...(page.accessibility ? [{ id: 'a11y', label: 'Accessibility' }] : []),
  ];
  return (
    <>
      <div className="docs-content">
        <p className="docs-eyebrow">{page.group}</p>
        <h1 className="docs-h1">{page.title}</h1>
        <p className="docs-lead"><InlineMd text={page.description} /></p>
        <CodeBlock label="Import" code={`import { ${page.imports.join(', ')} } from '@kuntiwar/tonalkit';`} />
        {page.notes?.length ? (
          <Alert severity="info" variant="outlined" style={{ marginBottom: 16 }}>
            <ul className="docs-list" style={{ margin: 0 }}>{page.notes.map((n, i) => <li key={i} style={{ font: 'inherit' }}><InlineMd text={n} /></li>)}</ul>
          </Alert>
        ) : null}
        <h2 className="docs-h2" id="examples">Examples</h2>
        {page.examples.map((e, i) => (
          <div key={e.title} id={`ex-${i}`} style={{ scrollMarginTop: 80 }}><LiveExample example={e} /></div>
        ))}
        <h2 className="docs-h2" id="api">API reference</h2>
        {page.api.map((t) => <PropsTable key={t.name} table={t} />)}
        {page.accessibility ? (
          <>
            <h2 className="docs-h2" id="a11y">Accessibility</h2>
            <ul className="docs-list">{page.accessibility.map((a, i) => <li key={i}><InlineMd text={a} /></li>)}</ul>
          </>
        ) : null}
      </div>
      <aside className="docs-toc" aria-label="On this page">
        <div className="docs-toc__title">On this page</div>
        {toc.map((t) => <button key={t.id} type="button" onClick={() => scrollToId(t.id)}>{t.label}</button>)}
      </aside>
    </>
  );
}

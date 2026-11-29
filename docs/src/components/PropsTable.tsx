import type { ApiTable } from '../content/types';
import { InlineMd } from './InlineMd';

export function PropsTable({ table }: { table: ApiTable }) {
  return (
    <div className="docs-api">
      <h3 className="docs-api__title"><code>{table.name}</code></h3>
      {table.description ? <p className="docs-example__desc"><InlineMd text={table.description} /></p> : null}
      <div className="docs-tablewrap">
        <table className="docs-table">
          <thead>
            <tr><th>Name</th><th>Type</th><th>Default</th><th>Description</th></tr>
          </thead>
          <tbody>
            {table.props.map((r) => (
              <tr key={r.name}>
                <td data-label="Name"><code className="docs-prop">{r.name}{r.required ? <abbr title="required"> *</abbr> : null}</code></td>
                <td data-label="Type"><code className="docs-type">{r.type}</code></td>
                <td data-label="Default">{r.default ? <code>{r.default}</code> : <span className="docs-dash">–</span>}</td>
                <td data-label="Description"><InlineMd text={r.description} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

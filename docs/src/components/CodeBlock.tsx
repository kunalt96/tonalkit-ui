import { useState } from 'react';
import { Icon, Tooltip } from '@kuntiwar/tonalkit';
import { highlight } from './highlight';

export function CopyButton({ text }: { text: string }) {
  const [done, setDone] = useState(false);
  return (
    <Tooltip content={done ? 'Copied!' : 'Copy'} placement="left">
      <button
        type="button"
        className="docs-iconbtn"
        aria-label="Copy code"
        onClick={() => {
          navigator.clipboard?.writeText(text).then(() => { setDone(true); setTimeout(() => setDone(false), 1500); });
        }}
      >
        <Icon name={done ? 'check' : 'copy'} size={18} />
      </button>
    </Tooltip>
  );
}

/** Static, highlighted code snippet with a copy button. */
export function CodeBlock({ code, label }: { code: string; label?: string }) {
  return (
    <div className="docs-code">
      <div className="docs-code__bar">
        <span>{label ?? ''}</span>
        <CopyButton text={code} />
      </div>
      <pre className="docs-code__pre"><code dangerouslySetInnerHTML={{ __html: highlight(code) }} /></pre>
    </div>
  );
}

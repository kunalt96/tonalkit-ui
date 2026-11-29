import React, { Component, Fragment, isValidElement, useCallback, useEffect, useMemo, useRef, useState, type ComponentType, type ReactElement, type ReactNode } from 'react';
import { transform } from 'sucrase';
import * as TK from '@kuntiwar/tonalkit';
import { Icon, Tooltip } from '@kuntiwar/tonalkit';
import type { Example } from '../content/types';
import { CopyButton } from './CodeBlock';
import { InlineMd } from './InlineMd';
import { highlight } from './highlight';

const scope: Record<string, unknown> = { React, Fragment, useState, useEffect, useRef, useMemo, useCallback, ...TK };
const scopeKeys = Object.keys(scope);
const scopeValues = scopeKeys.map((k) => scope[k]);

/** Compile an example (a single JSX expression or arrow function) into something renderable. */
export function compileExample(code: string): { node?: ReactNode; Comp?: ComponentType; error?: string } {
  try {
    const out = transform(code, { transforms: ['jsx'], production: true }).code.trim().replace(/;+$/, '');
    // eslint-disable-next-line @typescript-eslint/no-implied-eval
    const fn = new Function(...scopeKeys, `"use strict"; return (${out});`);
    const result = fn(...scopeValues);
    if (typeof result === 'function') return { Comp: result as ComponentType };
    return { node: result as ReactNode };
  } catch (e) {
    return { error: (e as Error).message };
  }
}

class Boundary extends Component<{ children: ReactNode; resetKey: string }, { error: string | null }> {
  state = { error: null as string | null };
  static getDerivedStateFromError(e: Error) { return { error: e.message }; }
  componentDidUpdate(prev: { resetKey: string }) { if (prev.resetKey !== this.props.resetKey && this.state.error) this.setState({ error: null }); }
  render() { return this.state.error ? <div className="docs-error" role="alert">{this.state.error}</div> : this.props.children; }
}

export function LiveExample({ example }: { example: Example }) {
  const [code, setCode] = useState(example.code);
  const [showCode, setShowCode] = useState(false);
  const [editing, setEditing] = useState(false);
  const compiled = useMemo(() => compileExample(code), [code]);
  const taRef = useRef<HTMLTextAreaElement>(null);
  useEffect(() => { setCode(example.code); }, [example.code]);

  let preview: ReactNode = null;
  if (compiled.error) preview = <div className="docs-error" role="alert">{compiled.error}</div>;
  else if (compiled.Comp) { const C = compiled.Comp; preview = <C />; }
  else if (isValidElement(compiled.node) || compiled.node != null) preview = compiled.node as ReactElement;

  return (
    <section className="docs-example">
      <h3 className="docs-example__title">{example.title}</h3>
      {example.description ? <p className="docs-example__desc"><InlineMd text={example.description} /></p> : null}
      <div className="docs-example__box">
        <div className={`docs-preview docs-preview--${example.layout ?? 'row'}`} style={example.minHeight ? { minHeight: example.minHeight } : undefined}>
          <Boundary resetKey={code}>{preview}</Boundary>
        </div>
        <div className="docs-example__actions">
          <Tooltip content={showCode ? 'Hide code' : 'Show code'} placement="top">
            <button type="button" className="docs-iconbtn" aria-label={showCode ? 'Hide code' : 'Show code'} aria-expanded={showCode} onClick={() => setShowCode((v) => !v)}>
              <Icon name="expand-more" size={20} style={{ transform: showCode ? 'rotate(180deg)' : undefined, transition: 'transform .2s' }} />
              <span className="docs-iconbtn__label">Code</span>
            </button>
          </Tooltip>
        </div>
        {showCode ? (
          <div className="docs-code docs-code--inset">
            <div className="docs-code__bar">
              <span>{editing ? 'Editing — changes render live' : 'JSX'}</span>
              <span className="docs-code__tools">
                <button type="button" className="docs-textbtn" onClick={() => { setEditing((v) => !v); setTimeout(() => taRef.current?.focus(), 0); }}>{editing ? 'Done' : 'Edit'}</button>
                {code !== example.code ? <button type="button" className="docs-textbtn" onClick={() => setCode(example.code)}>Reset</button> : null}
                <CopyButton text={code} />
              </span>
            </div>
            {editing ? (
              <textarea ref={taRef} className="docs-code__edit" value={code} spellCheck={false} onChange={(e) => setCode(e.target.value)} rows={Math.min(24, code.split('\n').length + 1)} aria-label="Edit example code" />
            ) : (
              <pre className="docs-code__pre"><code dangerouslySetInnerHTML={{ __html: highlight(code) }} /></pre>
            )}
          </div>
        ) : null}
      </div>
    </section>
  );
}

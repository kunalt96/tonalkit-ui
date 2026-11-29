import { forwardRef, useId, useRef, useState, type DragEvent, type HTMLAttributes, type KeyboardEvent, type ReactNode } from 'react';
import { useControllableState } from '../../hooks/useControllableState';
import { cx } from '../../utils/cx';
import { Button } from '../Button/Button';
import { Icon } from '../Icon/Icon';

export interface FileRejection { file: File; reason: 'type' | 'size' | 'count' }

export interface FileUploadProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue' | 'title'> {
  /** Accepted types, like the native `accept` attribute: `image/*,.pdf`. */
  accept?: string;
  multiple?: boolean;
  /** Maximum size per file in bytes. */
  maxSize?: number;
  /** Maximum number of files (when `multiple`). */
  maxFiles?: number;
  /** Controlled list of files. */
  value?: File[];
  defaultValue?: File[];
  onChange?: (files: File[]) => void;
  /** Called with files that were refused and why. */
  onReject?: (rejections: FileRejection[]) => void;
  disabled?: boolean;
  /** `dropzone` shows a drag-and-drop area; `button` just a button. Default `dropzone`. */
  variant?: 'dropzone' | 'button';
  /** Main text in the dropzone. */
  title?: ReactNode;
  /** Secondary text, e.g. allowed formats. */
  hint?: ReactNode;
  /** Show the selected files list. Default `true`. */
  showFileList?: boolean;
  error?: boolean;
  helperText?: ReactNode;
}

export function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  const units = ['KB', 'MB', 'GB'];
  let n = bytes / 1024;
  let i = 0;
  while (n >= 1024 && i < units.length - 1) { n /= 1024; i++; }
  return `${n.toFixed(n < 10 ? 1 : 0)} ${units[i]}`;
}

function matchesAccept(file: File, accept?: string) {
  if (!accept) return true;
  const rules = accept.split(',').map((s) => s.trim().toLowerCase()).filter(Boolean);
  const name = file.name.toLowerCase();
  const type = file.type.toLowerCase();
  return rules.some((r) => (r.startsWith('.') ? name.endsWith(r) : r.endsWith('/*') ? type.startsWith(r.slice(0, -1)) : type === r));
}

/** File picker with drag-and-drop, validation and a removable file list. */
export const FileUpload = forwardRef<HTMLDivElement, FileUploadProps>(function FileUpload(
  { accept, multiple, maxSize, maxFiles, value, defaultValue = [], onChange, onReject, disabled, variant = 'dropzone', title, hint, showFileList = true, error, helperText, className, ...rest },
  ref,
) {
  const [files, setFiles] = useControllableState<File[]>({ value, defaultValue, onChange });
  const [dragging, setDragging] = useState(false);
  const [rejections, setRejections] = useState<FileRejection[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const id = useId();

  const add = (incoming: File[]) => {
    if (disabled || incoming.length === 0) return;
    const rejected: FileRejection[] = [];
    let accepted: File[] = [];
    for (const f of incoming) {
      if (!matchesAccept(f, accept)) rejected.push({ file: f, reason: 'type' });
      else if (maxSize !== undefined && f.size > maxSize) rejected.push({ file: f, reason: 'size' });
      else accepted.push(f);
    }
    const base = multiple ? files : [];
    if (!multiple) accepted = accepted.slice(0, 1);
    if (maxFiles !== undefined) {
      const room = Math.max(0, maxFiles - base.length);
      for (const f of accepted.slice(room)) rejected.push({ file: f, reason: 'count' });
      accepted = accepted.slice(0, room);
    }
    setRejections(rejected);
    if (rejected.length) onReject?.(rejected);
    if (accepted.length) setFiles([...base, ...accepted]);
  };

  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setDragging(false);
    add(Array.from(e.dataTransfer.files));
  };
  const open = () => !disabled && inputRef.current?.click();
  const reasonText = (r: FileRejection) =>
    r.reason === 'type' ? 'file type not allowed' : r.reason === 'size' ? `larger than ${formatBytes(maxSize ?? 0)}` : `limit of ${maxFiles} files reached`;

  return (
    <div ref={ref} className={cx('tk-upload', disabled && 'tk-upload--disabled', error && 'tk-upload--error', className)} {...rest}>
      <input
        ref={inputRef}
        id={id}
        type="file"
        className="tk-visually-hidden"
        accept={accept}
        multiple={multiple}
        disabled={disabled}
        tabIndex={-1}
        onChange={(e) => { add(Array.from(e.target.files ?? [])); e.target.value = ''; }}
      />
      {variant === 'dropzone' ? (
        <div
          role="button"
          tabIndex={disabled ? -1 : 0}
          aria-disabled={disabled}
          className={cx('tk-upload__zone', dragging && 'tk-upload__zone--drag')}
          onClick={open}
          onKeyDown={(e: KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } }}
          onDragOver={(e) => { e.preventDefault(); if (!disabled) setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
        >
          <Icon name="upload" size={32} className="tk-upload__icon" />
          <div className="tk-upload__title">{title ?? (<><span className="tk-upload__link">Click to upload</span> or drag and drop</>)}</div>
          {hint ? <div className="tk-upload__hint">{hint}</div> : null}
        </div>
      ) : (
        <div className="tk-upload__button-row">
          <Button variant="outlined" startIcon={<Icon name="upload" />} disabled={disabled} onClick={open}>{title ?? 'Choose file'}</Button>
          {hint ? <span className="tk-upload__hint">{hint}</span> : null}
        </div>
      )}
      {helperText ? <div className="tk-upload__helper">{helperText}</div> : null}
      {rejections.length > 0 ? (
        <ul className="tk-upload__errors" role="alert">
          {rejections.map((r, i) => <li key={i}>{r.file.name}: {reasonText(r)}</li>)}
        </ul>
      ) : null}
      {showFileList && files.length > 0 ? (
        <ul className="tk-upload__list">
          {files.map((f, i) => (
            <li key={`${f.name}-${i}`} className="tk-upload__item">
              <Icon name="file" className="tk-upload__file-icon" />
              <span className="tk-upload__name">{f.name}</span>
              <span className="tk-upload__size">{formatBytes(f.size)}</span>
              <button type="button" className="tk-upload__remove" aria-label={`Remove ${f.name}`} disabled={disabled} onClick={() => setFiles(files.filter((_, j) => j !== i))}>
                <Icon name="close" size={18} />
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
});

import {
  forwardRef,
  useCallback,
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type CSSProperties,
  type HTMLAttributes,
  type KeyboardEvent,
  type ReactElement,
  type ReactNode,
  type Ref,
} from 'react';
import { useControllableState } from '../../hooks/useControllableState';
import { cx } from '../../utils/cx';
import { Alert } from '../Alert/Alert';
import { Avatar } from '../Avatar/Avatar';
import { Button } from '../Button/Button';
import { Chip } from '../Chip/Chip';
import { Icon } from '../Icon/Icon';
import { ProgressBar } from '../Progress/Progress';
import { Tooltip } from '../Tooltip/Tooltip';

export type ChatRole = 'user' | 'assistant' | 'system';
export type ChatMessageStatus = 'sending' | 'sent' | 'streaming' | 'error';
export type ChatFeedback = 'up' | 'down' | null;

export interface ChatAttachment {
  id: string;
  name: string;
  url?: string;
  size?: number;
  type?: string;
}

export interface ChatAction {
  id: string;
  label: string;
  value?: string;
}

export interface ChatMessage<T = unknown> {
  id: string;
  role: ChatRole;
  content: ReactNode;
  timestamp?: string | number | Date;
  senderName?: string;
  avatar?: ReactNode;
  status?: ChatMessageStatus;
  attachments?: ChatAttachment[];
  /** Quick-reply chips rendered below assistant messages. */
  actions?: ChatAction[];
  feedback?: ChatFeedback;
  data?: T;
}

export interface ChatSendContext {
  text: string;
  attachments: File[];
  /** Aborted when the user clicks Stop or the component unmounts. */
  signal: AbortSignal;
  /** Stream text chunks into the assistant response bubble (AI streaming). */
  appendChunk: (delta: string) => void;
}

export interface ChatBotProps<T = unknown>
  extends Omit<HTMLAttributes<HTMLDivElement>, 'title' | 'children'> {
  /** Controlled message list (server/store state). */
  messages?: ChatMessage<T>[];
  /** Initial message list (uncontrolled). */
  defaultMessages?: ChatMessage<T>[];
  /** Called whenever messages are added, streamed, or updated. */
  onMessagesChange?: (messages: ChatMessage<T>[]) => void;
  /**
   * Transport-agnostic send handler. Plug in REST `fetch`, SSE streaming (`appendChunk`),
   * native `WebSocket`, `socket.io-client`, or a non-AI bot response.
   */
  onSend?: (ctx: ChatSendContext) => Promise<void | string | ChatMessage<T>> | void;
  /** Called when the user clicks Stop during streaming. */
  onStop?: () => void;
  /** Called when retrying a failed message. */
  onRetry?: (message: ChatMessage<T>) => void;
  /** Called when regenerating an assistant message. */
  onRegenerate?: (message: ChatMessage<T>) => void;
  /** Called when the user gives thumbs-up / thumbs-down feedback. */
  onFeedback?: (message: ChatMessage<T>, feedback: ChatFeedback) => void;
  /** Called when a quick-reply `ChatAction` chip is clicked. */
  onActionClick?: (action: ChatAction, message: ChatMessage<T>) => void;
  /** Called when clearing conversation history. */
  onClear?: () => void;
  /** Header title. Default `'Chat'`. */
  title?: ReactNode;
  /** Header subtitle (e.g. `'AI Assistant'` or `'Online'`). */
  subtitle?: ReactNode;
  /** Extra buttons/controls in the header. */
  headerActions?: ReactNode;
  /** Default assistant/agent avatar. */
  avatar?: ReactNode;
  /** Default user avatar. */
  userAvatar?: ReactNode;
  /** Connection/presence indicator in the header. */
  status?: 'online' | 'offline' | 'connecting';
  /** Starter prompt chips shown when there are no messages. */
  suggestions?: string[];
  /** Show external typing/thinking indicator (e.g. from WebSocket / Socket.IO). */
  typing?: boolean;
  /** Label shown beside the typing indicator. Default `'Thinking…'`. */
  typingText?: string;
  /** Enable file attachment button and previews in the composer. Default `false`. */
  allowAttachments?: boolean;
  /** Accepted file MIME types / extensions when `allowAttachments` is true. */
  accept?: string;
  /** Show formatted timestamps on messages. Default `true`. */
  showTimestamps?: boolean;
  /** Show copy / regenerate / feedback action buttons on assistant messages. Default `true`. */
  showMessageActions?: boolean;
  /** Input placeholder. Default `'Type a message…'`. */
  placeholder?: string;
  /** Welcome heading shown when empty. Default `'How can I help?'`. */
  welcomeTitle?: ReactNode;
  /** Welcome supporting text. */
  welcomeSubtitle?: ReactNode;
  /** Inline error banner message (with optional Retry button). */
  error?: ReactNode | boolean;
  /** Disable sending/composing. */
  disabled?: boolean;
  /** Render inline panel or floating bottom-right launcher widget. Default `'inline'`. */
  variant?: 'inline' | 'floating';
  /** Controlled open state for `variant="floating"`. */
  open?: boolean;
  /** Initial open state for `variant="floating"`. Default `false`. */
  defaultOpen?: boolean;
  /** Called when floating widget opens/closes. */
  onOpenChange?: (open: boolean) => void;
  /** Panel height (CSS length or px number). Default `560`. */
  height?: number | string;
  /** Optional max character length for the composer. */
  maxLength?: number;
  /** Custom renderer for message body content. */
  renderMessage?: (message: ChatMessage<T>) => ReactNode;
  /** Accessible label for the chat container. Default `'Chat bot'`. */
  'aria-label'?: string;
}

function makeId(prefix = 'msg'): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function formatTime(ts?: string | number | Date): string {
  if (!ts) return '';
  const d = ts instanceof Date ? ts : new Date(ts);
  if (Number.isNaN(d.getTime())) return String(ts);
  return d.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });
}

function formatSize(bytes?: number): string {
  if (bytes === undefined) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function ChatBotInner<T = unknown>(
  {
    messages: messagesProp,
    defaultMessages = [],
    onMessagesChange,
    onSend,
    onStop,
    onRetry,
    onRegenerate,
    onFeedback,
    onActionClick,
    onClear,
    title = 'Chat',
    subtitle,
    headerActions,
    avatar,
    userAvatar,
    status = 'online',
    suggestions,
    typing = false,
    typingText = 'Thinking…',
    allowAttachments = false,
    accept,
    showTimestamps = true,
    showMessageActions = true,
    placeholder = 'Type a message…',
    welcomeTitle = 'How can I help?',
    welcomeSubtitle = 'Send a message to get started.',
    error,
    disabled = false,
    variant = 'inline',
    open: openProp,
    defaultOpen = false,
    onOpenChange,
    height = 560,
    maxLength,
    renderMessage,
    className,
    style,
    'aria-label': ariaLabel = 'Chat bot',
    ...rest
  }: ChatBotProps<T>,
  ref: Ref<HTMLDivElement>,
) {
  const [messages, setMessages] = useControllableState<ChatMessage<T>[]>({
    value: messagesProp,
    defaultValue: defaultMessages,
    onChange: onMessagesChange,
  });
  const [isOpen, setOpen] = useControllableState<boolean>({
    value: openProp,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  });

  const [input, setInput] = useState('');
  const [files, setFiles] = useState<File[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [showScrollBtn, setShowScrollBtn] = useState(false);

  const messagesRef = useRef(messages);
  messagesRef.current = messages;
  const abortRef = useRef<AbortController | null>(null);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const stickToBottomRef = useRef(true);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  const scrollToBottom = useCallback((behavior: ScrollBehavior = 'smooth') => {
    const el = listRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior });
    stickToBottomRef.current = true;
    setShowScrollBtn(false);
  }, []);

  useEffect(() => {
    if (stickToBottomRef.current) {
      const el = listRef.current;
      if (el) el.scrollTop = el.scrollHeight;
    }
  }, [messages, typing, isGenerating]);

  const handleScroll = () => {
    const el = listRef.current;
    if (!el) return;
    const distance = el.scrollHeight - (el.scrollTop + el.clientHeight);
    const nearBottom = distance < 72;
    stickToBottomRef.current = nearBottom;
    setShowScrollBtn(!nearBottom);
  };

  const updateMessages = (updater: (prev: ChatMessage<T>[]) => ChatMessage<T>[]) => {
    const next = updater(messagesRef.current);
    messagesRef.current = next;
    setMessages(next);
  };

  const handleStop = () => {
    abortRef.current?.abort();
    abortRef.current = null;
    setIsGenerating(false);
    updateMessages((prev) =>
      prev.map((m) => (m.status === 'streaming' ? { ...m, status: 'sent' } : m)),
    );
    onStop?.();
  };

  const sendText = async (overrideText?: string) => {
    const text = (overrideText ?? input).trim();
    const outgoingFiles = overrideText === undefined ? files : [];
    if ((!text && outgoingFiles.length === 0) || disabled || isGenerating) return;

    const userMsg: ChatMessage<T> = {
      id: makeId('user'),
      role: 'user',
      content: text,
      timestamp: new Date(),
      status: 'sent',
      attachments: outgoingFiles.map((f, i) => ({
        id: makeId(`att-${i}`),
        name: f.name,
        size: f.size,
        type: f.type,
      })),
    };

    if (overrideText === undefined) {
      setInput('');
      setFiles([]);
      if (textareaRef.current) textareaRef.current.style.height = 'auto';
    }
    stickToBottomRef.current = true;
    updateMessages((prev) => [...prev, userMsg]);

    if (!onSend) return;

    const controller = new AbortController();
    abortRef.current = controller;
    setIsGenerating(true);

    let streamId: string | null = null;
    let streamText = '';

    const appendChunk = (delta: string) => {
      if (controller.signal.aborted) return;
      streamText += delta;
      if (!streamId) {
        streamId = makeId('bot');
        const createdId = streamId;
        const textSnapshot = streamText;
        updateMessages((prev) => [
          ...prev,
          {
            id: createdId,
            role: 'assistant',
            content: textSnapshot,
            timestamp: new Date(),
            status: 'streaming',
          },
        ]);
      } else {
        const targetId = streamId;
        const textSnapshot = streamText;
        updateMessages((prev) =>
          prev.map((m) => (m.id === targetId ? { ...m, content: textSnapshot, status: 'streaming' } : m)),
        );
      }
    };

    try {
      const result = await onSend({
        text,
        attachments: outgoingFiles,
        signal: controller.signal,
        appendChunk,
      });

      if (controller.signal.aborted) return;

      if (streamId) {
        const targetId = streamId;
        updateMessages((prev) =>
          prev.map((m) => (m.id === targetId ? { ...m, status: 'sent' } : m)),
        );
      } else if (typeof result === 'string') {
        updateMessages((prev) => [
          ...prev,
          {
            id: makeId('bot'),
            role: 'assistant',
            content: result,
            timestamp: new Date(),
            status: 'sent',
          },
        ]);
      } else if (result && typeof result === 'object') {
        updateMessages((prev) => [...prev, result]);
      }
    } catch (err) {
      if (controller.signal.aborted) return;
      const errText = err instanceof Error ? err.message : 'Failed to send message';
      updateMessages((prev) => [
        ...prev,
        {
          id: makeId('err'),
          role: 'assistant',
          content: errText,
          timestamp: new Date(),
          status: 'error',
        },
      ]);
    } finally {
      if (abortRef.current === controller) abortRef.current = null;
      setIsGenerating(false);
    }
  };

  const handleClear = () => {
    if (abortRef.current) {
      abortRef.current.abort();
      abortRef.current = null;
    }
    setIsGenerating(false);
    onClear?.();
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      void sendText();
    }
  };

  const handleTextareaChange = (e: ChangeEvent<HTMLTextAreaElement>) => {
    setInput(e.target.value);
    const el = e.target;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 140)}px`;
  };

  const handleCopy = (msg: ChatMessage<T>) => {
    const text = typeof msg.content === 'string' ? msg.content : '';
    if (!text || typeof navigator === 'undefined' || !navigator.clipboard) return;
    navigator.clipboard.writeText(text).then(
      () => {
        setCopiedId(msg.id);
        if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
        copyTimerRef.current = setTimeout(() => setCopiedId(null), 1500);
      },
      () => { /* clipboard permission denied */ },
    );
  };

  const handleFeedback = (msg: ChatMessage<T>, value: 'up' | 'down') => {
    const next: ChatFeedback = msg.feedback === value ? null : value;
    updateMessages((prev) => prev.map((m) => (m.id === msg.id ? { ...m, feedback: next } : m)));
    onFeedback?.(msg, next);
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const picked = Array.from(e.target.files ?? []);
    if (picked.length) setFiles((prev) => [...prev, ...picked]);
    e.target.value = '';
  };

  const panelHeight = typeof height === 'number' ? `${height}px` : height;

  const panel = (
    <div
      ref={ref}
      role="region"
      aria-label={ariaLabel}
      className={cx('tk-chat', variant === 'floating' && 'tk-chat--floating', className)}
      style={{ height: panelHeight, ...style } as CSSProperties}
      {...rest}
    >
      {/* Header */}
      <div className="tk-chat__header">
        <div className="tk-chat__header-info">
          {avatar ? (
            <span className="tk-chat__header-avatar">{avatar}</span>
          ) : (
            <Avatar name={typeof title === 'string' ? title : 'C'} size="sm" status={status === 'connecting' ? 'away' : status} />
          )}
          <div className="tk-chat__titles">
            <div className="tk-chat__title">{title}</div>
            {subtitle ? <div className="tk-chat__subtitle">{subtitle}</div> : null}
          </div>
        </div>
        <div className="tk-chat__header-actions">
          {headerActions}
          {onClear && messages.length > 0 ? (
            <Tooltip content="Clear chat" placement="bottom">
              <Button iconOnly size="sm" variant="text" aria-label="Clear chat" onClick={handleClear}>
                <Icon name="delete" size={18} />
              </Button>
            </Tooltip>
          ) : null}
          {variant === 'floating' ? (
            <Tooltip content="Close" placement="bottom">
              <Button iconOnly size="sm" variant="text" aria-label="Close chat" onClick={() => setOpen(false)}>
                <Icon name="close" size={18} />
              </Button>
            </Tooltip>
          ) : null}
        </div>
      </div>

      {status === 'connecting' ? <ProgressBar indeterminate size="sm" label="Connecting" /> : null}

      {/* Messages */}
      <div ref={listRef} className="tk-chat__list" role="log" aria-live="polite" onScroll={handleScroll}>
        {messages.length === 0 ? (
          <div className="tk-chat__welcome">
            <div className="tk-chat__welcome-title">{welcomeTitle}</div>
            {welcomeSubtitle ? <div className="tk-chat__welcome-sub">{welcomeSubtitle}</div> : null}
            {suggestions?.length ? (
              <div className="tk-chat__suggestions">
                {suggestions.map((s) => (
                  <Chip key={s} variant="assist" onClick={() => void sendText(s)}>
                    {s}
                  </Chip>
                ))}
              </div>
            ) : null}
          </div>
        ) : (
          messages.map((msg) => {
            if (msg.role === 'system') {
              return (
                <div key={msg.id} className="tk-chat__system">
                  {msg.content}
                </div>
              );
            }
            const isUser = msg.role === 'user';
            const msgAvatar = msg.avatar ?? (isUser ? userAvatar : avatar);
            return (
              <div
                key={msg.id}
                className={cx(
                  'tk-chat__msg',
                  isUser ? 'tk-chat__msg--user' : 'tk-chat__msg--assistant',
                  msg.status === 'error' && 'tk-chat__msg--error',
                )}
              >
                {!isUser ? (
                  <span className="tk-chat__avatar">
                    {msgAvatar ?? <Avatar name={msg.senderName ?? 'AI'} size="sm" />}
                  </span>
                ) : null}
                <div className="tk-chat__bubble-col">
                  {msg.senderName ? <span className="tk-chat__sender">{msg.senderName}</span> : null}
                  <div className="tk-chat__bubble">
                    {renderMessage ? renderMessage(msg) : msg.content}
                    {msg.attachments?.length ? (
                      <div className="tk-chat__attachments">
                        {msg.attachments.map((att) => (
                          <span key={att.id} className="tk-chat__att">
                            <Icon name="file" size={14} />
                            <span>{att.name}</span>
                            {att.size !== undefined ? <small>{formatSize(att.size)}</small> : null}
                          </span>
                        ))}
                      </div>
                    ) : null}
                  </div>
                  {msg.actions?.length ? (
                    <div className="tk-chat__quick-actions">
                      {msg.actions.map((act) => (
                        <Chip
                          key={act.id}
                          variant="suggestion"
                          size="sm"
                          onClick={() => {
                            onActionClick?.(act, msg);
                            if (act.value !== undefined) void sendText(act.value);
                          }}
                        >
                          {act.label}
                        </Chip>
                      ))}
                    </div>
                  ) : null}
                  <div className="tk-chat__meta">
                    {showTimestamps && msg.timestamp ? (
                      <span className="tk-chat__time">{formatTime(msg.timestamp)}</span>
                    ) : null}
                    {msg.status === 'error' && onRetry ? (
                      <Button size="sm" variant="text" color="error" onClick={() => onRetry(msg)}>
                        Retry
                      </Button>
                    ) : null}
                    {showMessageActions && !isUser && msg.status !== 'streaming' && msg.status !== 'error' ? (
                      <div className="tk-chat__msg-actions">
                        {typeof msg.content === 'string' ? (
                          <Tooltip content={copiedId === msg.id ? 'Copied!' : 'Copy'} placement="top">
                            <Button
                              iconOnly
                              size="sm"
                              variant="text"
                              className="tk-chat__icon-btn"
                              aria-label="Copy message"
                              onClick={() => handleCopy(msg)}
                            >
                              <Icon name={copiedId === msg.id ? 'check' : 'copy'} size={14} />
                            </Button>
                          </Tooltip>
                        ) : null}
                        {onRegenerate ? (
                          <Tooltip content="Regenerate" placement="top">
                            <Button
                              iconOnly
                              size="sm"
                              variant="text"
                              className="tk-chat__icon-btn"
                              aria-label="Regenerate response"
                              onClick={() => onRegenerate(msg)}
                            >
                              <Icon name="refresh" size={14} />
                            </Button>
                          </Tooltip>
                        ) : null}
                        {onFeedback ? (
                          <>
                            <Tooltip content="Helpful" placement="top">
                              <Button
                                iconOnly
                                size="sm"
                                variant="text"
                                selected={msg.feedback === 'up'}
                                className={cx('tk-chat__icon-btn', msg.feedback === 'up' && 'tk-chat__icon-btn--active')}
                                aria-label="Thumbs up"
                                onClick={() => handleFeedback(msg, 'up')}
                              >
                                <Icon name="thumb-up" size={14} />
                              </Button>
                            </Tooltip>
                            <Tooltip content="Not helpful" placement="top">
                              <Button
                                iconOnly
                                size="sm"
                                variant="text"
                                selected={msg.feedback === 'down'}
                                className={cx('tk-chat__icon-btn', 'tk-chat__thumb-down', msg.feedback === 'down' && 'tk-chat__icon-btn--active')}
                                aria-label="Thumbs down"
                                onClick={() => handleFeedback(msg, 'down')}
                              >
                                <Icon name="thumb-up" size={14} />
                              </Button>
                            </Tooltip>
                          </>
                        ) : null}
                      </div>
                    ) : null}
                  </div>
                </div>
                {isUser && msgAvatar ? <span className="tk-chat__avatar">{msgAvatar}</span> : null}
              </div>
            );
          })
        )}

        {(typing || (isGenerating && messages[messages.length - 1]?.status !== 'streaming')) ? (
          <div className="tk-chat__typing" aria-live="polite">
            <span className="tk-chat__dots" aria-hidden="true">
              <span /><span /><span />
            </span>
            <span>{typingText}</span>
          </div>
        ) : null}
      </div>

      {showScrollBtn ? (
        <Button
          iconOnly
          size="sm"
          variant="elevated"
          className="tk-chat__scroll-btn"
          aria-label="Jump to latest messages"
          onClick={() => scrollToBottom('smooth')}
        >
          <Icon name="expand-more" size={18} />
        </Button>
      ) : null}

      {error ? (
        <div className="tk-chat__error">
          <Alert severity="error" variant="outlined">
            {typeof error === 'boolean' ? 'Connection error. Please try again.' : error}
          </Alert>
        </div>
      ) : null}

      {/* Composer */}
      <div className="tk-chat__composer">
        {files.length > 0 ? (
          <div className="tk-chat__file-strip">
            {files.map((f, idx) => (
              <Chip
                key={`${f.name}-${idx}`}
                size="sm"
                variant="input"
                onDelete={() => setFiles((prev) => prev.filter((_, i) => i !== idx))}
              >
                {f.name}
              </Chip>
            ))}
          </div>
        ) : null}
        <div className="tk-chat__input-row">
          {allowAttachments ? (
            <>
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept={accept}
                hidden
                onChange={handleFileChange}
              />
              <Tooltip content="Attach file" placement="top">
                <Button
                  iconOnly
                  size="sm"
                  variant="text"
                  aria-label="Attach file"
                  disabled={disabled}
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Icon name="upload" size={18} />
                </Button>
              </Tooltip>
            </>
          ) : null}
          <textarea
            ref={textareaRef}
            rows={1}
            className="tk-chat__textarea"
            placeholder={placeholder}
            value={input}
            maxLength={maxLength}
            disabled={disabled}
            onChange={handleTextareaChange}
            onKeyDown={handleKeyDown}
            aria-label={placeholder}
          />
          {isGenerating ? (
            <Tooltip content="Stop generating" placement="top">
              <Button iconOnly size="sm" variant="tonal" color="error" aria-label="Stop generating" onClick={handleStop}>
                <Icon name="close" size={18} />
              </Button>
            </Tooltip>
          ) : (
            <Tooltip content="Send (Enter)" placement="top">
              <Button
                iconOnly
                size="sm"
                variant="filled"
                aria-label="Send message"
                disabled={disabled || (!input.trim() && files.length === 0)}
                onClick={() => void sendText()}
              >
                <Icon name="send" size={18} />
              </Button>
            </Tooltip>
          )}
        </div>
      </div>
    </div>
  );

  if (variant === 'floating') {
    return (
      <div className="tk-chat-widget">
        {isOpen ? panel : null}
        <Button
          size="lg"
          variant="filled"
          className="tk-chat-fab"
          aria-label={isOpen ? 'Close chat' : 'Open chat'}
          aria-expanded={isOpen}
          onClick={() => setOpen(!isOpen)}
        >
          <Icon name={isOpen ? 'close' : 'mail'} size={22} />
        </Button>
      </div>
    );
  }

  return panel;
}

/**
 * Generic, transport-agnostic ChatBot built from TonalKit components.
 * Supports AI streaming, non-AI support/bot flows, attachments, quick replies, feedback, and floating widget mode.
 */
export const ChatBot = forwardRef(ChatBotInner) as <T = unknown>(
  props: ChatBotProps<T> & { ref?: Ref<HTMLDivElement> },
) => ReactElement | null;

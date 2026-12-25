import { ReactNode, useState } from 'react';
import { Check, Copy } from 'lucide-react';

function CopyCodeBlock({ lang, code }: { lang: string; code: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="ai-code-block" onPointerDown={(e) => e.stopPropagation()}>
      <div className="ai-code-head">
        <span className="ai-code-lang">{lang || 'code'}</span>
        <button
          type="button"
          className="ai-code-copy"
          onClick={(e) => {
            e.stopPropagation();
            void handleCopy();
          }}
        >
          {copied ? <Check size={11} /> : <Copy size={11} />}
          <span>{copied ? 'Copied' : 'Copy'}</span>
        </button>
      </div>
      <pre>
        <code>{code}</code>
      </pre>
    </div>
  );
}

// Lightweight safe inline markdown parser (zero dangerouslySetInnerHTML).
function renderInline(line: string, keyPrefix: string): ReactNode[] {
  const tokenRe = /(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*|https?:\/\/[^\s)]+)/g;
  const parts: ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let i = 0;

  while ((match = tokenRe.exec(line)) !== null) {
    if (match.index > lastIndex) {
      parts.push(line.slice(lastIndex, match.index));
    }
    const token = match[0];
    if (token.startsWith('`') && token.endsWith('`')) {
      parts.push(
        <code key={`${keyPrefix}-${i++}`} className="ai-inline-code">
          {token.slice(1, -1)}
        </code>
      );
    } else if (token.startsWith('**') && token.endsWith('**')) {
      parts.push(<strong key={`${keyPrefix}-${i++}`}>{token.slice(2, -2)}</strong>);
    } else if (token.startsWith('*') && token.endsWith('*')) {
      parts.push(<em key={`${keyPrefix}-${i++}`}>{token.slice(1, -1)}</em>);
    } else if (token.startsWith('http://') || token.startsWith('https://')) {
      parts.push(
        <a
          key={`${keyPrefix}-${i++}`}
          href={token}
          target="_blank"
          rel="noreferrer"
          className="ai-link"
          onClick={(e) => e.stopPropagation()}
        >
          {token}
        </a>
      );
    }
    lastIndex = match.index + token.length;
  }

  if (lastIndex < line.length) {
    parts.push(line.slice(lastIndex));
  }
  return parts;
}

function renderProse(prose: string, keyPrefix: string): ReactNode[] {
  const lines = prose.split('\n');
  const nodes: ReactNode[] = [];
  let listItems: ReactNode[] = [];
  let listOrdered = false;

  const flushList = (key: string) => {
    if (!listItems.length) return;
    nodes.push(
      listOrdered ? (
        <ol key={`${key}-ol`} className="ai-list">
          {listItems}
        </ol>
      ) : (
        <ul key={`${key}-ul`} className="ai-list">
          {listItems}
        </ul>
      )
    );
    listItems = [];
  };

  lines.forEach((rawLine, idx) => {
    const line = rawLine.trimEnd();
    if (!line.trim()) {
      flushList(`${keyPrefix}-${idx}`);
      return;
    }

    if (line.startsWith('### ')) {
      flushList(`${keyPrefix}-${idx}`);
      nodes.push(
        <div key={`${keyPrefix}-h-${idx}`} className="ai-heading">
          {renderInline(line.slice(4), `${keyPrefix}-hi-${idx}`)}
        </div>
      );
      return;
    }

    const bulletMatch = line.match(/^[-*]\s+(.*)$/);
    if (bulletMatch) {
      if (listItems.length && listOrdered) flushList(`${keyPrefix}-sw-${idx}`);
      listOrdered = false;
      listItems.push(
        <li key={`${keyPrefix}-li-${idx}`}>{renderInline(bulletMatch[1], `${keyPrefix}-bi-${idx}`)}</li>
      );
      return;
    }

    const orderedMatch = line.match(/^\d+\.\s+(.*)$/);
    if (orderedMatch) {
      if (listItems.length && !listOrdered) flushList(`${keyPrefix}-sw-${idx}`);
      listOrdered = true;
      listItems.push(
        <li key={`${keyPrefix}-oi-${idx}`}>{renderInline(orderedMatch[1], `${keyPrefix}-ni-${idx}`)}</li>
      );
      return;
    }

    flushList(`${keyPrefix}-${idx}`);
    nodes.push(
      <p key={`${keyPrefix}-p-${idx}`}>{renderInline(line, `${keyPrefix}-pi-${idx}`)}</p>
    );
  });

  flushList(`${keyPrefix}-end`);
  return nodes;
}

export function AIMessageContent({ text }: { text: string }) {
  const segments: ReactNode[] = [];
  const fenceRe = /```([\w-]*)\n([\s\S]*?)```/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let segIdx = 0;

  while ((match = fenceRe.exec(text)) !== null) {
    if (match.index > lastIndex) {
      const prose = text.slice(lastIndex, match.index);
      segments.push(...renderProse(prose, `p-${segIdx++}`));
    }
    segments.push(
      <CopyCodeBlock key={`c-${segIdx++}`} lang={match[1]} code={match[2].replace(/\n$/, '')} />
    );
    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < text.length) {
    segments.push(...renderProse(text.slice(lastIndex), `p-${segIdx++}`));
  }

  return <div className="ai-msg-content">{segments}</div>;
}

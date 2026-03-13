/**
 * Simple rich text editor using contentEditable.
 * Supports bold, italic, lists, links. No external deps.
 */
import { useRef, useEffect } from 'react';

export function RichTextEditor({ value, onChange, placeholder, minHeight = 120 }) {
  const ref = useRef(null);

  useEffect(() => {
    if (!ref.current) return;
    if (ref.current.innerHTML !== value) {
      ref.current.innerHTML = value || '';
    }
  }, [value]);

  const handleInput = () => {
    onChange?.(ref.current?.innerHTML || '');
  };

  return (
    <div className="rich-text-editor border border-slate-200 rounded-lg overflow-hidden focus-within:ring-2 focus-within:ring-stackit-primary/20 focus-within:border-stackit-primary">
      <Toolbar containerRef={ref} />
      <div
        ref={ref}
        contentEditable
        data-placeholder={placeholder}
        onInput={handleInput}
        className="prose-editor p-4 outline-none min-h-[120px] text-slate-700"
        style={{ minHeight }}
        suppressContentEditableWarning
      />
    </div>
  );
}

function Toolbar({ containerRef }) {
  const exec = (cmd, value = null) => {
    containerRef.current?.focus();
    document.execCommand(cmd, false, value);
  };

  return (
    <div className="flex flex-wrap gap-1 p-2 border-b border-slate-200 bg-slate-50">
      <button
        type="button"
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => exec('bold')}
        className="p-2 rounded hover:bg-slate-200"
        title="Bold"
      >
        <strong>B</strong>
      </button>
      <button
        type="button"
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => exec('italic')}
        className="p-2 rounded hover:bg-slate-200"
        title="Italic"
      >
        <em>I</em>
      </button>
      <button
        type="button"
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => exec('insertUnorderedList')}
        className="p-2 rounded hover:bg-slate-200"
        title="Bullet list"
      >
        •
      </button>
      <button
        type="button"
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => exec('insertOrderedList')}
        className="p-2 rounded hover:bg-slate-200"
        title="Numbered list"
      >
        1.
      </button>
      <button
        type="button"
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => {
          const url = window.prompt('Enter URL:');
          if (url) exec('createLink', url);
        }}
        className="p-2 rounded hover:bg-slate-200"
        title="Link"
      >
        🔗
      </button>
    </div>
  );
}

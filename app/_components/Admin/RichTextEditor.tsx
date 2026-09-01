"use client";

import { useEffect, useRef } from "react";

interface RichTextEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
}

export default function RichTextEditor({
  value,
  onChange,
  placeholder = "Write something...",
  className = "",
}: RichTextEditorProps) {
  const editorRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!editorRef.current) return;

    if (editorRef.current.innerHTML !== value) {
      editorRef.current.innerHTML = value || "";
    }
  }, [value]);

  const emitChange = () => {
    onChange(editorRef.current?.innerHTML ?? "");
  };

  const execCommand = (command: string, arg?: string) => {
    if (!editorRef.current) return;

    editorRef.current.focus();
    document.execCommand(command, false, arg);
    emitChange();
  };

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2 rounded-md border border-strong bg-background p-2">
        <button
          type="button"
          onClick={() => execCommand("bold")}
          className="rounded border border-strong bg-accent px-2 py-1 text-xs font-semibold text-strong hover:bg-secondary"
        >
          Bold
        </button>
        <button
          type="button"
          onClick={() => execCommand("italic")}
          className="rounded border border-strong bg-accent px-2 py-1 text-xs font-semibold text-strong hover:bg-secondary"
        >
          Italic
        </button>
        <button
          type="button"
          onClick={() => execCommand("underline")}
          className="rounded border border-strong bg-accent px-2 py-1 text-xs font-semibold text-strong hover:bg-secondary"
        >
          Underline
        </button>
        <button
          type="button"
          onClick={() => execCommand("insertUnorderedList")}
          className="rounded border border-strong bg-accent px-2 py-1 text-xs font-semibold text-strong hover:bg-secondary"
        >
          Bullets
        </button>
        <button
          type="button"
          onClick={() => execCommand("insertOrderedList")}
          className="rounded border border-strong bg-accent px-2 py-1 text-xs font-semibold text-strong hover:bg-secondary"
        >
          Numbered
        </button>
        <button
          type="button"
          onClick={() => {
            execCommand("formatBlock", "p");
          }}
          className="rounded border border-strong bg-accent px-2 py-1 text-xs font-semibold text-strong hover:bg-secondary"
        >
          Paragraph
        </button>
      </div>

      <div
        ref={editorRef}
        contentEditable
        suppressContentEditableWarning
        onInput={emitChange}
        onBlur={emitChange}
        data-placeholder={placeholder}
        className={[
          "min-h-[150px] w-full rounded-md border border-strong bg-background px-3 py-2 text-sm text-strong focus:outline-none focus:ring-2 focus:ring-primary",
          className,
        ].join(" ")}
        style={{
          whiteSpace: "pre-wrap",
        }}
      />
    </div>
  );
}

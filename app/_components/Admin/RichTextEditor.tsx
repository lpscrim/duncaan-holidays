"use client";

import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Placeholder from "@tiptap/extension-placeholder";
import { useEffect } from "react";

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
  const editor = useEditor({
    extensions: [
      StarterKit,
      Placeholder.configure({
        placeholder,
      }),
    ],
    content: value || "",
    editorProps: {
      attributes: {
        class: [
          "min-h-[150px] w-full rounded-md border border-strong bg-background px-3 py-2 text-sm text-strong focus:outline-none focus:ring-2 focus:ring-primary",
          className,
        ].join(" "),
      },
    },
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML());
    },
  });

  useEffect(() => {
    if (!editor) return;

    const next = value || "";
    if (editor.getHTML() !== next) {
      editor.commands.setContent(next, { emitUpdate: false });
    }
  }, [editor, value]);

  if (!editor) return null;

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2 rounded-md border border-strong bg-surface-muted p-2">
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBold().run()}
          className={`rounded border border-strong px-2 py-1 text-xs font-semibold transition-colors ${editor.isActive("bold") ? "bg-primary text-foreground" : "bg-background text-strong hover:bg-secondary"}`}
        >
          Bold
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleItalic().run()}
          className={`rounded border border-strong px-2 py-1 text-xs font-semibold transition-colors ${editor.isActive("italic") ? "bg-primary text-foreground" : "bg-background text-strong hover:bg-secondary"}`}
        >
          Italic
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          className={`rounded border border-strong px-2 py-1 text-xs font-semibold transition-colors ${editor.isActive("bulletList") ? "bg-primary text-foreground" : "bg-background text-strong hover:bg-secondary"}`}
        >
          Bullets
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          className={`rounded border border-strong px-2 py-1 text-xs font-semibold transition-colors ${editor.isActive("orderedList") ? "bg-primary text-foreground" : "bg-background text-strong hover:bg-secondary"}`}
        >
          Numbered
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().setParagraph().run()}
          className="rounded border border-strong bg-background px-2 py-1 text-xs font-semibold text-strong transition-colors hover:bg-secondary"
        >
          Paragraph
        </button>
      </div>

      <div className="rounded-md border border-strong bg-background p-1">
        <EditorContent editor={editor} />
      </div>
    </div>
  );
}

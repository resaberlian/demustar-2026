"use client";

import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Placeholder from "@tiptap/extension-placeholder";
import { useRef } from "react";

interface RichTextEditorProps {
  /** Isi awal. Setelah itu editor menyimpan isinya sendiri. */
  content: string;
  onChange: (content: string) => void;
  placeholder?: string;
  label?: string;
}

export default function RichTextEditor({
  content,
  onChange,
  placeholder = "Tulis sesuatu...",
  label,
}: RichTextEditorProps) {
  // Editor merapikan HTML saat dibuka. Selama tidak ada yang diketik, isi aslinya yang dipakai.
  const isiAwal = useRef("");

  const editor = useEditor({
    extensions: [
      StarterKit,
      Placeholder.configure({
        placeholder,
      }),
    ],
    content,
    onCreate: ({ editor }) => {
      isiAwal.current = editor.getHTML();
    },
    onUpdate: ({ editor }) => {
      const html = editor.getHTML();
      onChange(html === isiAwal.current ? content : html);
    },
    editorProps: {
      attributes: {
        role: "textbox",
        "aria-multiline": "true",
        "aria-label": label ?? placeholder,
        class: "prose prose-invert max-w-none focus:outline-none min-h-[150px] p-4 break-words",
      },
    },
    immediatelyRender: false, // ← FIX: Disable SSR rendering
  });

  if (!editor) return null;

  return (
    <div className="overflow-hidden rounded-lg border border-zinc-700 bg-zinc-950 transition focus-within:border-yellow-500" suppressHydrationWarning>
      {/* Toolbar */}
      <div className="flex flex-wrap gap-1 border-b border-zinc-700 bg-zinc-900 p-2 sm:gap-2">
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBold().run()}
          className={`min-h-11 min-w-11 px-3 rounded text-sm lg:min-h-8 lg:min-w-0 font-semibold ${
            editor.isActive("bold")
              ? "bg-yellow-500 text-black"
              : "bg-zinc-800 text-white hover:bg-zinc-700"
          }`}
        >
          B
        </button>

        <button
          type="button"
          onClick={() => editor.chain().focus().toggleItalic().run()}
          className={`min-h-11 min-w-11 px-3 rounded text-sm lg:min-h-8 lg:min-w-0 italic ${
            editor.isActive("italic")
              ? "bg-yellow-500 text-black"
              : "bg-zinc-800 text-white hover:bg-zinc-700"
          }`}
        >
          I
        </button>

        <button
          type="button"
          onClick={() => editor.chain().focus().toggleStrike().run()}
          className={`min-h-11 min-w-11 px-3 rounded text-sm lg:min-h-8 lg:min-w-0 line-through ${
            editor.isActive("strike")
              ? "bg-yellow-500 text-black"
              : "bg-zinc-800 text-white hover:bg-zinc-700"
          }`}
        >
          S
        </button>

        <div className="hidden w-px bg-zinc-700 sm:block" />

        <button
          type="button"
          onClick={() =>
            editor.chain().focus().toggleHeading({ level: 2 }).run()
          }
          className={`min-h-11 min-w-11 px-3 rounded text-sm lg:min-h-8 lg:min-w-0 font-bold ${
            editor.isActive("heading", { level: 2 })
              ? "bg-yellow-500 text-black"
              : "bg-zinc-800 text-white hover:bg-zinc-700"
          }`}
        >
          H2
        </button>

        <button
          type="button"
          onClick={() =>
            editor.chain().focus().toggleHeading({ level: 3 }).run()
          }
          className={`min-h-11 min-w-11 px-3 rounded text-sm lg:min-h-8 lg:min-w-0 font-bold ${
            editor.isActive("heading", { level: 3 })
              ? "bg-yellow-500 text-black"
              : "bg-zinc-800 text-white hover:bg-zinc-700"
          }`}
        >
          H3
        </button>

        <div className="hidden w-px bg-zinc-700 sm:block" />

        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          className={`min-h-11 min-w-11 px-3 rounded text-sm lg:min-h-8 lg:min-w-0 ${
            editor.isActive("bulletList")
              ? "bg-yellow-500 text-black"
              : "bg-zinc-800 text-white hover:bg-zinc-700"
          }`}
        >
          • List
        </button>

        <button
          type="button"
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          className={`min-h-11 min-w-11 px-3 rounded text-sm lg:min-h-8 lg:min-w-0 ${
            editor.isActive("orderedList")
              ? "bg-yellow-500 text-black"
              : "bg-zinc-800 text-white hover:bg-zinc-700"
          }`}
        >
          1. List
        </button>

        <div className="hidden w-px bg-zinc-700 sm:block" />

        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
          className={`min-h-11 min-w-11 px-3 rounded text-sm lg:min-h-8 lg:min-w-0 ${
            editor.isActive("blockquote")
              ? "bg-yellow-500 text-black"
              : "bg-zinc-800 text-white hover:bg-zinc-700"
          }`}
        >
          &ldquo; Quote
        </button>

        <div className="hidden w-px bg-zinc-700 sm:block" />

        <button
          type="button"
          onClick={() => editor.chain().focus().setHorizontalRule().run()}
          className="min-h-11 min-w-11 px-3 rounded text-sm lg:min-h-8 lg:min-w-0 bg-zinc-800 text-white hover:bg-zinc-700"
        >
          ―
        </button>

        <button
          type="button"
          onClick={() => editor.chain().focus().undo().run()}
          disabled={!editor.can().undo()}
          className="min-h-11 min-w-11 px-3 rounded text-sm lg:min-h-8 lg:min-w-0 bg-zinc-800 text-white hover:bg-zinc-700 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          ↶ Undo
        </button>

        <button
          type="button"
          onClick={() => editor.chain().focus().redo().run()}
          disabled={!editor.can().redo()}
          className="min-h-11 min-w-11 px-3 rounded text-sm lg:min-h-8 lg:min-w-0 bg-zinc-800 text-white hover:bg-zinc-700 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          ↷ Redo
        </button>
      </div>

      {/* Editor */}
      <EditorContent editor={editor} />
    </div>
  );
}
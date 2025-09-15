"use client";

import { useEditor } from "../../hooks/useEditor";
import Toolbar from "./Toolbar/Toolbar";

interface ProseMirrorEditorProps {
  onContentChange?: (html: string) => void;
  className?: string;
}

export default function ProseMirrorEditor({ onContentChange, className }: ProseMirrorEditorProps) {
  const { editorRef, editorView, isReady } = useEditor(onContentChange);

  return (
    <div className={`prosemirror-editor ${className || ""}`}>
      <Toolbar editorView={editorView} />
      <div
        ref={editorRef}
        className="editor-content min-h-[400px] p-4 border border-gray-200 border-t-0 rounded-b-lg focus-within:ring-2 focus-within:ring-blue-500 focus-within:border-transparent"
        style={{
          outline: "none",
        }}
      />
      {!isReady && (
        <div className="absolute inset-0 flex items-center justify-center bg-white bg-opacity-75">
          <div className="text-gray-500">에디터를 로딩 중...</div>
        </div>
      )}
      <style jsx global>{`
        .ProseMirror {
          outline: none;
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
          line-height: 1.6;
        }

        .ProseMirror h1,
        .ProseMirror h2,
        .ProseMirror h3,
        .ProseMirror h4,
        .ProseMirror h5,
        .ProseMirror h6 {
          font-weight: bold;
          margin: 1em 0 0.5em 0;
        }

        .ProseMirror h1 {
          font-size: 2em;
        }

        .ProseMirror h2 {
          font-size: 1.5em;
        }

        .ProseMirror h3 {
          font-size: 1.25em;
        }

        .ProseMirror p {
          margin: 0.5em 0;
        }

        .ProseMirror ul,
        .ProseMirror ol {
          margin: 0.5em 0;
          padding-left: 2em;
        }

        .ProseMirror li {
          margin: 0.25em 0;
        }

        .ProseMirror blockquote {
          border-left: 4px solid #ddd;
          margin: 1em 0;
          padding-left: 1em;
          color: #666;
        }

        .ProseMirror code {
          background-color: #f5f5f5;
          padding: 0.2em 0.4em;
          border-radius: 3px;
          font-family: "Courier New", monospace;
        }

        .ProseMirror pre {
          background-color: #f5f5f5;
          padding: 1em;
          border-radius: 5px;
          overflow-x: auto;
        }

        .ProseMirror strong {
          font-weight: bold;
        }

        .ProseMirror em {
          font-style: italic;
        }

        .ProseMirror u {
          text-decoration: underline;
        }

        .ProseMirror s {
          text-decoration: line-through;
        }

        .ProseMirror a {
          color: #0066cc;
          text-decoration: underline;
        }

        .ProseMirror hr {
          border: none;
          border-top: 2px solid #ddd;
          margin: 1em 0;
        }

        /* Table Styles - Based on actual DOM structure */
        .prosemirror-editor table,
        .editor-content table {
          border-collapse: collapse !important;
          table-layout: fixed !important;
          width: 100% !important;
          overflow: hidden !important;
          margin: 1em 0 !important;
          border: 2px solid #ddd !important;
          background: white !important;
        }

        .prosemirror-editor td,
        .prosemirror-editor th,
        .editor-content td,
        .editor-content th {
          vertical-align: top !important;
          box-sizing: border-box !important;
          position: relative !important;
          border: 1px solid #ddd !important;
          padding: 12px !important;
          min-width: 80px !important;
          background: white !important;
        }

        .prosemirror-editor th,
        .editor-content th {
          font-weight: bold !important;
          text-align: left !important;
          background-color: #f8f9fa !important;
          border-bottom: 2px solid #ddd !important;
        }

        .prosemirror-editor .ProseMirror .column-resize-handle {
          position: absolute !important;
          right: -2px !important;
          top: 0 !important;
          bottom: 0 !important;
          width: 4px !important;
          z-index: 20 !important;
          background-color: #3b82f6 !important;
          pointer-events: none !important;
        }

        .prosemirror-editor .ProseMirror .tableWrapper {
          margin: 1em 0 !important;
          overflow-x: auto !important;
          border: 1px solid #e5e7eb !important;
          border-radius: 6px !important;
        }

        .prosemirror-editor .ProseMirror .resize-cursor {
          cursor: ew-resize !important;
          cursor: col-resize !important;
        }

        /* Table selection styles */
        .prosemirror-editor .ProseMirror .selectedCell {
          background-color: #dbeafe !important;
        }

        .prosemirror-editor .ProseMirror table .column-resize-handle {
          background-color: #3b82f6 !important;
          opacity: 0 !important;
          transition: opacity 0.2s !important;
        }

        .prosemirror-editor .ProseMirror table:hover .column-resize-handle {
          opacity: 1 !important;
        }

        /* Universal table styles - override everything */
        div table,
        .prosemirror-editor table,
        .editor-content table,
        .ProseMirror table {
          border-collapse: collapse !important;
          table-layout: fixed !important;
          width: 100% !important;
          margin: 1em 0 !important;
          border: 2px solid #ddd !important;
          background: white !important;
          font-size: inherit !important;
        }

        div td,
        div th,
        .prosemirror-editor td,
        .prosemirror-editor th,
        .editor-content td,
        .editor-content th,
        .ProseMirror td,
        .ProseMirror th {
          border: 1px solid #ddd !important;
          padding: 12px !important;
          min-width: 80px !important;
          background: white !important;
          vertical-align: top !important;
          text-align: left !important;
          box-sizing: border-box !important;
        }

        div th,
        .prosemirror-editor th,
        .editor-content th,
        .ProseMirror th {
          background-color: #f8f9fa !important;
          font-weight: bold !important;
          border-bottom: 2px solid #ddd !important;
        }

        /* Tailwind CSS reset prevention */
        div table,
        div tbody,
        div thead,
        div tr,
        div td,
        div th {
          all: revert !important;
        }

        /* Image Styles */
        .ProseMirror img {
          max-width: 100%;
          height: auto;
          cursor: default;
          margin: 0.5em 0;
        }

        .ProseMirror img[data-align="left"] {
          float: left;
          margin: 0.5em 1em 0.5em 0;
        }

        .ProseMirror img[data-align="right"] {
          float: right;
          margin: 0.5em 0 0.5em 1em;
        }

        .ProseMirror img[data-align="center"] {
          display: block;
          margin: 0.5em auto;
        }

        .ProseMirror .ProseMirror-selectednode {
          outline: 2px solid #8cf;
        }
      `}</style>
    </div>
  );
}
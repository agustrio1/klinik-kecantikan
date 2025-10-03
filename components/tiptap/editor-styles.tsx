'use client'

export const EditorStyles = () => {
  return (
    <style jsx global>{`
      .ProseMirror {
        min-height: 300px;
        padding: 1rem;
      }

      .ProseMirror > * + * {
        margin-top: 0.75em;
      }

      .ProseMirror h1 {
        font-size: 2em;
        font-weight: bold;
        line-height: 1.2;
      }

      .ProseMirror h2 {
        font-size: 1.5em;
        font-weight: bold;
        line-height: 1.3;
      }

      .ProseMirror h3 {
        font-size: 1.25em;
        font-weight: bold;
        line-height: 1.4;
      }

      .ProseMirror h4 {
        font-size: 1.125em;
        font-weight: bold;
        line-height: 1.4;
      }

      .ProseMirror h5 {
        font-size: 1em;
        font-weight: bold;
        line-height: 1.5;
      }

      .ProseMirror h6 {
        font-size: 0.875em;
        font-weight: bold;
        line-height: 1.5;
        text-transform: uppercase;
        letter-spacing: 0.05em;
      }

      .ProseMirror ul,
      .ProseMirror ol {
        padding-left: 1.5em;
      }

      .ProseMirror ul li {
        list-style-type: disc;
      }

      .ProseMirror ol li {
        list-style-type: decimal;
      }

      .ProseMirror blockquote {
        border-left: 4px solid #e5e7eb;
        padding-left: 1em;
        color: #6b7280;
        font-style: italic;
      }

      .ProseMirror code {
        background-color: #f3f4f6;
        border-radius: 0.25em;
        padding: 0.125em 0.25em;
        font-family: 'Monaco', 'Courier New', monospace;
        font-size: 0.9em;
        color: #dc2626;
      }

      .ProseMirror pre {
        background-color: #1f2937;
        color: #f9fafb;
        border-radius: 0.5em;
        padding: 1em;
        overflow-x: auto;
        font-family: 'Monaco', 'Courier New', monospace;
      }

      .ProseMirror pre code {
        background-color: transparent;
        color: inherit;
        padding: 0;
      }

      .ProseMirror a {
        color: #2563eb;
        text-decoration: underline;
        cursor: pointer;
      }

      .ProseMirror a:hover {
        color: #1e40af;
      }

      .ProseMirror img {
        max-width: 100%;
        height: auto;
        border-radius: 0.5em;
        margin: 1em 0;
      }

      .ProseMirror hr {
        border: none;
        border-top: 2px solid #e5e7eb;
        margin: 2em 0;
      }

      .ProseMirror mark {
        background-color: #fef08a;
        border-radius: 0.125em;
        padding: 0.125em 0.25em;
      }

      .ProseMirror u {
        text-decoration: underline;
      }

      /* Table Styles */
      .ProseMirror table {
        border-collapse: collapse;
        table-layout: fixed;
        width: 100%;
        margin: 1em 0;
        overflow: hidden;
      }

      .ProseMirror td,
      .ProseMirror th {
        min-width: 1em;
        border: 2px solid #e5e7eb;
        padding: 0.5em;
        vertical-align: top;
        box-sizing: border-box;
        position: relative;
      }

      .ProseMirror th {
        font-weight: bold;
        text-align: left;
        background-color: #f9fafb;
      }

      .ProseMirror .selectedCell:after {
        z-index: 2;
        position: absolute;
        content: "";
        left: 0; right: 0; top: 0; bottom: 0;
        background: rgba(200, 200, 255, 0.4);
        pointer-events: none;
      }

      .ProseMirror .column-resize-handle {
        position: absolute;
        right: -2px;
        top: 0;
        bottom: -2px;
        width: 4px;
        background-color: #3b82f6;
        pointer-events: none;
      }

      .ProseMirror p.is-editor-empty:first-child::before {
        content: attr(data-placeholder);
        float: left;
        color: #9ca3af;
        pointer-events: none;
        height: 0;
      }

      /* Responsive adjustments */
      @media (max-width: 640px) {
        .ProseMirror {
          padding: 0.75rem;
          font-size: 0.95em;
        }

        .ProseMirror h1 {
          font-size: 1.75em;
        }

        .ProseMirror h2 {
          font-size: 1.375em;
        }

        .ProseMirror table {
          font-size: 0.875em;
        }

        .ProseMirror td,
        .ProseMirror th {
          padding: 0.375em;
        }
      }
    `}</style>
  )
}
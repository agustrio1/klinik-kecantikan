'use client'

import StarterKit from '@tiptap/starter-kit'
import Link from '@tiptap/extension-link'
import TextAlign from '@tiptap/extension-text-align'
import Underline from '@tiptap/extension-underline'
import TextStyle from '@tiptap/extension-text-style'
import { Color } from '@tiptap/extension-color'
import Highlight from '@tiptap/extension-highlight'
import Subscript from '@tiptap/extension-subscript'
import Superscript from '@tiptap/extension-superscript'
import Image from '@tiptap/extension-image'
import { Table } from '@tiptap/extension-table'
import { TableRow } from '@tiptap/extension-table-row'
import { TableCell } from '@tiptap/extension-table-cell'
import { TableHeader } from '@tiptap/extension-table-header'

export const editorExtensions = [
  StarterKit.configure({
    heading: {
      levels: [1, 2, 3, 4, 5, 6],
    },
  }),
  Link.configure({
    openOnClick: false,
    HTMLAttributes: {
      class: 'text-blue-600 underline hover:text-blue-800',
    },
  }),
  TextAlign.configure({
    types: ['heading', 'paragraph'],
    alignments: ['left', 'center', 'right', 'justify'],
  }),
  Underline,
  TextStyle,
  Color,
  Highlight.configure({
    multicolor: true,
  }),
  Subscript,
  Superscript,
  Image.configure({
    inline: true,
    allowBase64: true,
    HTMLAttributes: {
      class: 'rounded-lg max-w-full h-auto',
    },
  }),
  Table.configure({
    resizable: true,
    HTMLAttributes: {
      class: 'border-collapse table-auto w-full my-4',
    },
  }),
  TableRow.configure({
    HTMLAttributes: {
      class: 'border border-gray-300',
    },
  }),
  TableCell.configure({
    HTMLAttributes: {
      class: 'border border-gray-300 px-3 py-2 min-w-[100px]',
    },
  }),
  TableHeader.configure({
    HTMLAttributes: {
      class: 'border border-gray-300 px-3 py-2 bg-gray-100 font-bold min-w-[100px]',
    },
  }),
]

export const editorContent = `
  <h1>Welcome to Advanced Tiptap Editor! 🎉</h1>
  <p>This is a <strong>modern</strong>, <em>responsive</em>, and <u>feature-rich</u> text editor built with <strong>Tiptap v3</strong> and <strong>Next.js</strong>.</p>
  
  <h2>🎨 Text Formatting</h2>
  <p>You can make text <strong>bold</strong>, <em>italic</em>, <u>underlined</u>, <s>strikethrough</s>, or <code>inline code</code>.</p>
  <p>Use <sup>superscript</sup> for math like E=mc<sup>2</sup> or <sub>subscript</sub> for chemical formulas like H<sub>2</sub>O.</p>
  
  <h2>📐 Text Alignment</h2>
  <p style="text-align: left">← Left aligned text (default)</p>
  <p style="text-align: center">Center aligned text</p>
  <p style="text-align: right">Right aligned text →</p>
  <p style="text-align: justify">Justified text distributes content evenly across the line width for a clean, professional look.</p>
  
  <h2>📝 All Heading Levels</h2>
  <h3>This is Heading 3</h3>
  <h4>This is Heading 4</h4>
  <h5>This is Heading 5</h5>
  <h6>This is Heading 6</h6>
  
  <h2>📋 Lists & Quotes</h2>
  <ul>
    <li>Bullet list item 1</li>
    <li>Bullet list item 2</li>
    <li>Bullet list item 3</li>
  </ul>
  
  <ol>
    <li>Numbered list item 1</li>
    <li>Numbered list item 2</li>
    <li>Numbered list item 3</li>
  </ol>
  
  <blockquote>
    <p>"This is a beautiful blockquote. Perfect for highlighting important quotes or testimonials!" 💬</p>
  </blockquote>
  
  <h2>💻 Code Blocks</h2>
  <pre><code>function greet(name) {
  console.log('Hello, ' + name + '!');
}

greet('World');</code></pre>
  
  <h2>📊 Tables</h2>
  <table>
    <tbody>
      <tr>
        <th>Feature</th>
        <th>Status</th>
        <th>Notes</th>
      </tr>
      <tr>
        <td>Text Formatting</td>
        <td>✅ Complete</td>
        <td>Bold, italic, underline, etc.</td>
      </tr>
      <tr>
        <td>Alignment</td>
        <td>✅ Complete</td>
        <td>Left, center, right, justify</td>
      </tr>
      <tr>
        <td>Tables</td>
        <td>✅ Complete</td>
        <td>Fully functional tables</td>
      </tr>
    </tbody>
  </table>
  
  <hr>
  
  <h2>✨ More Features</h2>
  <ul>
    <li><mark>Highlight text</mark> with custom colors</li>
    <li>Add <a href="https://tiptap.dev">hyperlinks</a> to any text</li>
    <li>Insert images from URLs</li>
    <li>Create complex tables</li>
    <li>Horizontal rules for section breaks</li>
    <li>Clear formatting with one click</li>
    <li>Full undo/redo support</li>
  </ul>
  
  <p style="text-align: center"><strong>Start editing and explore all the features! 🚀</strong></p>
`

export const editorProps = {
  attributes: {
    class: 'prose prose-sm sm:prose lg:prose-lg focus:outline-none max-w-none min-h-[400px] p-4',
  },
}
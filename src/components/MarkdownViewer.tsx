'use client'

import Markdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import rehypeRaw from 'rehype-raw'
import rehypeSanitize from 'rehype-sanitize'
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter'
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism'

interface MarkdownViewerProps {
  content: string
  className?: string
}

export default function MarkdownViewer({ content, className }: MarkdownViewerProps) {
  return (
    <div
      className={[
        'text-gray-800 text-sm leading-relaxed',
        '[&_*]:break-words',
        '[&_*]:min-w-0',
        className || '',
      ].join(' ')}
      data-testid="markdown-viewer"
    >
      <Markdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeRaw, rehypeSanitize]}
        components={{
          a({ href, children, ...props }) {
            return (
              <a
                {...props}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:underline"
              >
                {children}
              </a>
            )
          },
          code({ className, children, ...props }) {
            const match = /language-(\w+)/.exec(className || '')
            const code = String(children).replace(/\n$/, '')

            if (match) {
              return (
                <SyntaxHighlighter
                  PreTag="div"
                  language={match[1]}
                  style={oneDark}
                  wrapLongLines
                  customStyle={{
                    margin: 0,
                    borderRadius: '0.5rem',
                    padding: '0.75rem',
                    fontSize: '0.875rem',
                  }}
                >
                  {code}
                </SyntaxHighlighter>
              )
            }

            return (
              <code
                {...props}
                className={[
                  'px-1 py-0.5 rounded bg-gray-100 text-gray-900',
                  className || '',
                ].join(' ')}
              >
                {children}
              </code>
            )
          },
          table({ children, ...props }) {
            return (
              <div className="overflow-x-auto">
                <table
                  {...props}
                  className="min-w-full border border-gray-200 text-sm"
                >
                  {children}
                </table>
              </div>
            )
          },
          th({ children, ...props }) {
            return (
              <th
                {...props}
                className="border border-gray-200 bg-gray-50 px-3 py-2 text-left font-medium"
              >
                {children}
              </th>
            )
          },
          td({ children, ...props }) {
            return (
              <td {...props} className="border border-gray-200 px-3 py-2">
                {children}
              </td>
            )
          },
          blockquote({ children, ...props }) {
            return (
              <blockquote
                {...props}
                className="border-l-4 border-gray-200 pl-4 text-gray-700 my-3"
              >
                {children}
              </blockquote>
            )
          },
          ul({ children, ...props }) {
            return (
              <ul {...props} className="list-disc pl-5 my-3 space-y-1">
                {children}
              </ul>
            )
          },
          ol({ children, ...props }) {
            return (
              <ol {...props} className="list-decimal pl-5 my-3 space-y-1">
                {children}
              </ol>
            )
          },
          p({ children, ...props }) {
            return (
              <p {...props} className="my-3">
                {children}
              </p>
            )
          },
        }}
      >
        {content}
      </Markdown>
    </div>
  )
}


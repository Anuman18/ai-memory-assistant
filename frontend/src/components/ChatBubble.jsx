import ReactMarkdown from "react-markdown";

import { Prism as SyntaxHighlighter }
from "react-syntax-highlighter";

import { oneDark }
from "react-syntax-highlighter/dist/esm/styles/prism";

function ChatBubble({ role, content }) {

  return (

    <div
      className={`flex mb-4 ${
        role === "user"
          ? "justify-end"
          : "justify-start"
      }`}
    >

      <div
        className={`
          max-w-[75%]
          px-4
          py-3
          rounded-xl
          whitespace-pre-wrap
          overflow-x-auto
          ${
            role === "user"
              ? "bg-blue-600 text-white"
              : "bg-slate-800 text-white"
          }
        `}
      >

        <ReactMarkdown
          components={{
            code({
              inline,
              className,
              children,
              ...props
            }) {

              const match =
                /language-(\w+)/.exec(
                  className || ""
                );

              return !inline && match ? (

                <SyntaxHighlighter
                  style={oneDark}
                  language={match[1]}
                  PreTag="div"
                  {...props}
                >

                  {String(children).replace(/\n$/, "")}

                </SyntaxHighlighter>

              ) : (

                <code
                  className="bg-slate-900 px-1 py-0.5 rounded"
                  {...props}
                >

                  {children}

                </code>
              );
            },
          }}
        >

          {content}

        </ReactMarkdown>

      </div>

    </div>
  );
}

export default ChatBubble;
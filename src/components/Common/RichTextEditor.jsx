import React, { useState, useRef } from 'react';

const RichTextEditor = ({ value, onChange, placeholder = "Enter description..." }) => {
    const editorRef = useRef(null);
    const [activeFormats, setActiveFormats] = useState({});

    const execCommand = (command, value = null) => {
        document.execCommand(command, false, value);
        editorRef.current?.focus();
        updateActiveFormats();
    };

    const updateActiveFormats = () => {
        setActiveFormats({
            bold: document.queryCommandState('bold'),
            italic: document.queryCommandState('italic'),
            underline: document.queryCommandState('underline'),
            insertUnorderedList: document.queryCommandState('insertUnorderedList'),
            insertOrderedList: document.queryCommandState('insertOrderedList'),
        });
    };

    const handleInput = () => {
        const html = editorRef.current?.innerHTML || '';
        onChange(html);
        updateActiveFormats();
    };

    const insertLink = () => {
        const url = prompt('Enter URL:');
        if (url) {
            execCommand('createLink', url);
        }
    };

    const formatBlock = (tag) => {
        execCommand('formatBlock', tag);
    };

    return (
        <div className="border border-gray-300 rounded-lg overflow-hidden bg-white">
            {/* Toolbar */}
            <div className="flex flex-wrap items-center gap-1 p-2 bg-gray-50 border-b border-gray-200">
                {/* Headings */}
                <button
                    onMouseDown={(e) => { e.preventDefault(); formatBlock('h1'); }}
                    className="px-3 py-1.5 text-sm font-medium border border-gray-300 rounded hover:bg-gray-100 transition-colors"
                    title="Heading 1"
                    type="button"
                >
                    H1
                </button>
                <button
                    onMouseDown={(e) => { e.preventDefault(); formatBlock('h2'); }}
                    className="px-3 py-1.5 text-sm font-medium border border-gray-300 rounded hover:bg-gray-100 transition-colors"
                    title="Heading 2"
                    type="button"
                >
                    H2
                </button>
                <button
                    onMouseDown={(e) => { e.preventDefault(); formatBlock('h3'); }}
                    className="px-3 py-1.5 text-sm font-medium border border-gray-300 rounded hover:bg-gray-100 transition-colors"
                    title="Heading 3"
                    type="button"
                >
                    H3
                </button>

                <div className="w-px h-6 bg-gray-300 mx-1" />

                {/* Text Formatting */}
                <button
                    onMouseDown={(e) => { e.preventDefault(); execCommand('bold'); }}
                    className={`px-3 py-1.5 text-sm font-bold border rounded transition-colors ${activeFormats.bold
                            ? 'bg-blue-600 text-white border-blue-600'
                            : 'border-gray-300 hover:bg-gray-100'
                        }`}
                    title="Bold"
                    type="button"
                >
                    B
                </button>
                <button
                    onMouseDown={(e) => { e.preventDefault(); execCommand('italic'); }}
                    className={`px-3 py-1.5 text-sm italic border rounded transition-colors ${activeFormats.italic
                            ? 'bg-blue-600 text-white border-blue-600'
                            : 'border-gray-300 hover:bg-gray-100'
                        }`}
                    title="Italic"
                    type="button"
                >
                    I
                </button>
                <button
                    onMouseDown={(e) => { e.preventDefault(); execCommand('underline'); }}
                    className={`px-3 py-1.5 text-sm underline border rounded transition-colors ${activeFormats.underline
                            ? 'bg-blue-600 text-white border-blue-600'
                            : 'border-gray-300 hover:bg-gray-100'
                        }`}
                    title="Underline"
                    type="button"
                >
                    U
                </button>

                <div className="w-px h-6 bg-gray-300 mx-1" />

                {/* Lists */}
                <button
                    onMouseDown={(e) => { e.preventDefault(); execCommand('insertUnorderedList'); }}
                    className={`px-3 py-1.5 text-sm border rounded transition-colors ${activeFormats.insertUnorderedList
                            ? 'bg-blue-600 text-white border-blue-600'
                            : 'border-gray-300 hover:bg-gray-100'
                        }`}
                    title="Bullet List"
                    type="button"
                >
                    • List
                </button>
                <button
                    onMouseDown={(e) => { e.preventDefault(); execCommand('insertOrderedList'); }}
                    className={`px-3 py-1.5 text-sm border rounded transition-colors ${activeFormats.insertOrderedList
                            ? 'bg-blue-600 text-white border-blue-600'
                            : 'border-gray-300 hover:bg-gray-100'
                        }`}
                    title="Numbered List"
                    type="button"
                >
                    1. List
                </button>

                <div className="w-px h-6 bg-gray-300 mx-1" />

                {/* Link */}
                <button
                    onMouseDown={(e) => { e.preventDefault(); insertLink(); }}
                    className="px-3 py-1.5 text-sm border border-gray-300 rounded hover:bg-gray-100 transition-colors"
                    title="Insert Link"
                    type="button"
                >
                    🔗 Link
                </button>

                {/* Clear Formatting */}
                <button
                    onMouseDown={(e) => { e.preventDefault(); execCommand('removeFormat'); }}
                    className="px-3 py-1.5 text-sm border border-gray-300 rounded hover:bg-gray-100 transition-colors"
                    title="Clear Formatting"
                    type="button"
                >
                    ✕ Clear
                </button>
            </div>

            {/* Editor */}
            <div
                ref={editorRef}
                contentEditable
                onInput={handleInput}
                onMouseUp={updateActiveFormats}
                onKeyUp={updateActiveFormats}
                dangerouslySetInnerHTML={{ __html: value }}
                dir="ltr"
                className="min-h-[200px] p-3 outline-none text-sm leading-relaxed prose max-w-none focus:ring-2 focus:ring-blue-500 focus:ring-inset"
                data-placeholder={placeholder}
            />

            <style>{`
        [contenteditable]:empty:before {
          content: attr(data-placeholder);
          color: #9ca3af;
          font-style: italic;
        }
        [contenteditable] h1 {
          font-size: 1.5rem;
          font-weight: bold;
          margin: 1rem 0 0.5rem 0;
        }
        [contenteditable] h2 {
          font-size: 1.25rem;
          font-weight: bold;
          margin: 0.875rem 0 0.4375rem 0;
        }
        [contenteditable] h3 {
          font-size: 1rem;
          font-weight: bold;
          margin: 0.75rem 0 0.375rem 0;
        }
        [contenteditable] ul, [contenteditable] ol {
          margin: 0.5rem 0;
          padding-left: 1.5rem;
        }
        [contenteditable] li {
          margin: 0.25rem 0;
        }
        [contenteditable] a {
          color: #2563eb;
          text-decoration: underline;
        }
      `}</style>
        </div>
    );
};

export default RichTextEditor;
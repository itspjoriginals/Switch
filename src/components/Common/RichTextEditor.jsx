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

    const buttonStyle = (isActive) => ({
        padding: '6px 12px',
        margin: '2px',
        border: '1px solid #ddd',
        borderRadius: '4px',
        backgroundColor: isActive ? '#2557a7' : 'white',
        color: isActive ? 'white' : '#333',
        cursor: 'pointer',
        fontSize: '14px',
        fontWeight: isActive ? 'bold' : 'normal',
    });

    return (
        <div style={{ border: '1px solid #ddd', borderRadius: '4px', overflow: 'hidden' }}>
            {/* Toolbar */}
            <div style={{
                padding: '8px',
                backgroundColor: '#f5f5f5',
                borderBottom: '1px solid #ddd',
                display: 'flex',
                flexWrap: 'wrap',
                gap: '4px'
            }}>
                {/* Text Formatting */}
                <button
                    onMouseDown={(e) => { e.preventDefault(); formatBlock('h1'); }}
                    style={buttonStyle(false)}
                    title="Heading 1"
                >
                    H1
                </button>
                <button
                    onMouseDown={(e) => { e.preventDefault(); formatBlock('h2'); }}
                    style={buttonStyle(false)}
                    title="Heading 2"
                >
                    H2
                </button>
                <button
                    onMouseDown={(e) => { e.preventDefault(); formatBlock('h3'); }}
                    style={buttonStyle(false)}
                    title="Heading 3"
                >
                    H3
                </button>

                <div style={{ width: '1px', height: '30px', backgroundColor: '#ddd', margin: '0 4px' }} />

                <button
                    onMouseDown={(e) => { e.preventDefault(); execCommand('bold'); }}
                    style={buttonStyle(activeFormats.bold)}
                    title="Bold"
                >
                    <strong>B</strong>
                </button>
                <button
                    onMouseDown={(e) => { e.preventDefault(); execCommand('italic'); }}
                    style={buttonStyle(activeFormats.italic)}
                    title="Italic"
                >
                    <em>I</em>
                </button>
                <button
                    onMouseDown={(e) => { e.preventDefault(); execCommand('underline'); }}
                    style={buttonStyle(activeFormats.underline)}
                    title="Underline"
                >
                    <u>U</u>
                </button>

                <div style={{ width: '1px', height: '30px', backgroundColor: '#ddd', margin: '0 4px' }} />

                {/* Lists */}
                <button
                    onMouseDown={(e) => { e.preventDefault(); execCommand('insertUnorderedList'); }}
                    style={buttonStyle(activeFormats.insertUnorderedList)}
                    title="Bullet List"
                >
                    • List
                </button>
                <button
                    onMouseDown={(e) => { e.preventDefault(); execCommand('insertOrderedList'); }}
                    style={buttonStyle(activeFormats.insertOrderedList)}
                    title="Numbered List"
                >
                    1. List
                </button>

                <div style={{ width: '1px', height: '30px', backgroundColor: '#ddd', margin: '0 4px' }} />

                {/* Link */}
                <button
                    onMouseDown={(e) => { e.preventDefault(); insertLink(); }}
                    style={buttonStyle(false)}
                    title="Insert Link"
                >
                    🔗 Link
                </button>

                {/* Clear Formatting */}
                <button
                    onMouseDown={(e) => { e.preventDefault(); execCommand('removeFormat'); }}
                    style={buttonStyle(false)}
                    title="Clear Formatting"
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
                style={{
                    minHeight: '200px',
                    padding: '12px',
                    outline: 'none',
                    fontSize: '14px',
                    lineHeight: '1.6',
                    fontFamily: 'Arial, sans-serif'
                }}
                data-placeholder={placeholder}
            />

            <style>{`
        [contenteditable]:empty:before {
          content: attr(data-placeholder);
          color: #999;
          font-style: italic;
        }
        [contenteditable] h1 {
          font-size: 24px;
          margin: 16px 0 8px 0;
        }
        [contenteditable] h2 {
          font-size: 20px;
          margin: 14px 0 7px 0;
        }
        [contenteditable] h3 {
          font-size: 16px;
          margin: 12px 0 6px 0;
        }
        [contenteditable] ul, [contenteditable] ol {
          margin: 8px 0;
          padding-left: 24px;
        }
        [contenteditable] li {
          margin: 4px 0;
        }
        [contenteditable] a {
          color: #2557a7;
          text-decoration: underline;
        }
      `}</style>
        </div>
    );
};

export default RichTextEditor;
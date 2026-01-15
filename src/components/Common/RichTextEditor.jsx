import React, { useRef, useEffect, useState } from "react";

const RichTextEditor = ({ value, onChange, placeholder }) => {
    const editorRef = useRef(null);
    const [isFocused, setIsFocused] = useState(false);

    useEffect(() => {
        if (editorRef.current && editorRef.current.innerHTML !== value) {
            editorRef.current.innerHTML = value || "";
        }
    }, [value]);

    const exec = (command, value = null) => {
        editorRef.current.focus();
        document.execCommand(command, false, value);
        onChange(editorRef.current.innerHTML);
    };

    return (
        <div className="border border-gray-300 rounded-xl overflow-hidden bg-white">
            {/* Toolbar */}
            <div className="flex flex-wrap gap-1 p-2 border-b bg-gray-50">
                <button type="button" onMouseDown={(e) => { e.preventDefault(); exec("bold") }} className="toolbar-btn font-bold">B</button>
                <button type="button" onMouseDown={(e) => { e.preventDefault(); exec("italic") }} className="toolbar-btn italic">I</button>
                <button type="button" onMouseDown={(e) => { e.preventDefault(); exec("underline") }} className="toolbar-btn underline">U</button>

                <span className="w-px bg-gray-300 mx-1" />

                <button type="button" onMouseDown={(e) => { e.preventDefault(); exec("insertUnorderedList") }} className="toolbar-btn">
                    • List
                </button>
                <button type="button" onMouseDown={(e) => { e.preventDefault(); exec("insertOrderedList") }} className="toolbar-btn">
                    1. List
                </button>

                <span className="w-px bg-gray-300 mx-1" />

                <button type="button" onMouseDown={(e) => { e.preventDefault(); exec("removeFormat") }} className="toolbar-btn">
                    Clear
                </button>
            </div>

            {/* Editor */}
            <div
                ref={editorRef}
                contentEditable
                dir="ltr"
                suppressContentEditableWarning
                onInput={(e) => onChange(e.currentTarget.innerHTML)}
                onFocus={() => setIsFocused(true)}
                onBlur={() => setIsFocused(false)}
                className="min-h-[220px] p-4 text-sm leading-relaxed outline-none prose max-w-none"
                data-placeholder={placeholder}
            />

            <style>{`
        .toolbar-btn {
          padding: 0.35rem 0.6rem;
          border: 1px solid #d1d5db;
          border-radius: 0.5rem;
          font-size: 0.85rem;
          background: white;
        }
        .toolbar-btn:hover {
          background: #f3f4f6;
        }

        [contenteditable]:empty:before {
          content: attr(data-placeholder);
          color: #9ca3af;
        }

        [contenteditable] ul {
          list-style-type: disc;
          padding-left: 1.5rem;
        }
        [contenteditable] ol {
          list-style-type: decimal;
          padding-left: 1.5rem;
        }
        [contenteditable] li {
          margin: 0.25rem 0;
        }
      `}</style>
        </div>
    );
};

export default RichTextEditor;

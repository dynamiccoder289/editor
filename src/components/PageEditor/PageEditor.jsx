import React, { useEffect, useRef, useState, useCallback } from 'react';
import { useLexicalComposerContext } from '@lexical/react/LexicalComposerContext';
import { $getRoot, $createParagraphNode } from 'lexical';
import './PageEditor.css';

const PageEditor = ({ children, showPageNumbers = true }) => {
  const [editor] = useLexicalComposerContext();
  const [pages, setPages] = useState([{ id: 1, content: null }]);
  const containerRef = useRef(null);
  const pageRefs = useRef({});
  const resizeObserverRef = useRef(null);

  // Calculate if content needs pagination
  const calculatePagination = useCallback(() => {
    if (!containerRef.current) return;

    const pageElements = containerRef.current.querySelectorAll('.page-content');
    const newPages = [];

    pageElements.forEach((pageElement, index) => {
      const pageHeight = pageElement.offsetHeight;
      const maxPageHeight = 9 * 96; // 9 inches in pixels (96 DPI)
      
      if (pageHeight > maxPageHeight && index === pageElements.length - 1) {
        // Content overflows, need new page
        newPages.push({ id: pages.length + 1, content: null });
      }
    });

    if (newPages.length > 0) {
      setPages(prev => [...prev, ...newPages]);
    }
  }, [pages.length]);

  // Handle content changes and pagination
  useEffect(() => {
    const unregister = editor.registerUpdateListener(({ editorState }) => {
      // Delay pagination calculation to allow DOM updates
      setTimeout(calculatePagination, 100);
    });

    return unregister;
  }, [editor, calculatePagination]);

  // Set up resize observer for responsive pagination
  useEffect(() => {
    if (containerRef.current) {
      resizeObserverRef.current = new ResizeObserver(() => {
        calculatePagination();
      });
      
      resizeObserverRef.current.observe(containerRef.current);
    }

    return () => {
      if (resizeObserverRef.current) {
        resizeObserverRef.current.disconnect();
      }
    };
  }, [calculatePagination]);

  // Add new page when needed
  const addNewPage = useCallback(() => {
    setPages(prev => [...prev, { id: prev.length + 1, content: null }]);
  }, []);

  // Handle page break insertion
  const insertPageBreak = useCallback(() => {
    editor.update(() => {
      const root = $getRoot();
      const pageBreakDiv = document.createElement('div');
      pageBreakDiv.className = 'page-break-indicator';
      pageBreakDiv.style.pageBreakBefore = 'always';
      
      // Insert page break and add new page
      addNewPage();
    });
  }, [editor, addNewPage]);

  return (
    <div className="page-editor-container" ref={containerRef}>
      <div className="page-editor-content">
        {pages.map((page, index) => (
          <div 
            key={page.id} 
            className="page"
            ref={el => pageRefs.current[page.id] = el}
          >
            <div className="page-content">
              {index === 0 ? children : (
                <div className="additional-page-content">
                  {/* Additional page content will be handled by Lexical's natural flow */}
                </div>
              )}
            </div>
            {showPageNumbers && (
              <div className="page-number">
                Page {page.id}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default PageEditor;
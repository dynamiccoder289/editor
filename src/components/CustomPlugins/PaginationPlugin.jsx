import { useEffect, useRef, useCallback } from 'react';
import { useLexicalComposerContext } from '@lexical/react/LexicalComposerContext';
import { $getRoot, $createParagraphNode } from 'lexical';
import { $createPageBreakNode } from '../CustomNodes/PageBreakNode';

const PaginationPlugin = ({ onPageChange }) => {
  const [editor] = useLexicalComposerContext();
  const lastContentHeight = useRef(0);
  const pageHeight = 9 * 96; // 9 inches in pixels (96 DPI)

  const checkPagination = useCallback(() => {
    const rootElement = editor.getRootElement();
    if (!rootElement) return;

    const contentHeight = rootElement.scrollHeight;
    
    // If content height has changed significantly
    if (Math.abs(contentHeight - lastContentHeight.current) > 50) {
      lastContentHeight.current = contentHeight;
      
      // Calculate number of pages needed
      const pagesNeeded = Math.ceil(contentHeight / pageHeight);
      
      if (onPageChange) {
        onPageChange(pagesNeeded);
      }
    }
  }, [editor, onPageChange, pageHeight]);

  useEffect(() => {
    const unregister = editor.registerUpdateListener(() => {
      // Delay check to allow DOM updates
      setTimeout(checkPagination, 100);
    });

    // Initial check
    setTimeout(checkPagination, 500);

    return unregister;
  }, [editor, checkPagination]);

  // Handle automatic page breaks
  useEffect(() => {
    const handleScroll = () => {
      checkPagination();
    };

    const rootElement = editor.getRootElement();
    if (rootElement) {
      rootElement.addEventListener('scroll', handleScroll);
      return () => rootElement.removeEventListener('scroll', handleScroll);
    }
  }, [editor, checkPagination]);

  return null;
};

export default PaginationPlugin;
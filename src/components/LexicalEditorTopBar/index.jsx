
import { Button, Divider, Grid, Box, Popover, CircularProgress } from "@mui/material";
import toolbarIconsList from "./toolbarIconsList";
import { useLexicalComposerContext } from "@lexical/react/LexicalComposerContext";
import useOnClickListener from "./useOnClickListener";
import { createPortal } from "react-dom";
import FloatingLinkEditor from "./FloatingLinkEditor";
import { InsertImageDialog } from "../CustomPlugins/ImagePlugin";
import { useState } from "react";
import { TwitterPicker } from "react-color";
import { eventTypes } from "./toolbarIconsList";
import ColorPlugin from "../CustomPlugins/ColorPlugin";
import InsertTableButton from "../InsertTableButton";
import { $getRoot } from "lexical";
import { $generateNodesFromDOM } from "@lexical/html";
import { renderAsync } from "docx-preview";
import TablePlugin from "../CustomPlugins/TablePlugin";
import FontPlugin from "../CustomPlugins/FontPlugin";
import PageBreakPlugin from "../CustomPlugins/PageBreakPlugin";
const LexicalEditorTopBar = ({ onDownloadDocx }) => {
  const { onClick, selectedEventTypes, blockType, isLink, editor, modal } =
    useOnClickListener();
  const [textColorAnchorEl, setTextColorAnchorEl] = useState(null);
  const [bgColorAnchorEl, setBgColorAnchorEl] = useState(null);
  const [selectedTextColor, setSelectedTextColor] = useState("");
  const [selectedBgColor, setSelectedBgColor] = useState("");
  const [isImporting, setIsImporting] = useState(false);

  const isIconSelected = (plugin) =>
    selectedEventTypes.includes(plugin.event) ||
    blockType.includes(plugin.event);

  const handleTextColorClick = (event) => {
    setTextColorAnchorEl(event.currentTarget);
  };

  const handleBgColorClick = (event) => {
    setBgColorAnchorEl(event.currentTarget);
  };

  const handleTextColorChange = (color) => {
    setSelectedTextColor(color.hex);
    onClick(eventTypes.textColor, color.hex);
    setTextColorAnchorEl(null);
  };

  const handleBgColorChange = (color) => {
    setSelectedBgColor(color.hex);
    onClick(eventTypes.backgroundColor, color.hex);
    setBgColorAnchorEl(null);
  };
const handleImportDocx = async (event) => {
  const file = event.target.files[0];
  if (!file) return;
  
  setIsImporting(true); 
  
  try {
    const arrayBuffer = await file.arrayBuffer();
    const container = document.createElement("div");
    container.className = "imported-content";
    
    // Use better rendering options
    await renderAsync(arrayBuffer, container, undefined, { 
      inWrapper: false, 
      useBase64URL: true,
      ignoreLastRenderedPageBreak: true,
      experimental: true,
      className: "imported-docx-content"
    });

    container.style.position = "absolute";
    container.style.left = "-99999px";
    container.style.top = "-99999px";
    document.body.appendChild(container);
    
    // Comprehensive style preservation
    const inlineProps = [
      "fontFamily",
      "fontSize",
      "lineHeight",
      "color",
      "backgroundColor",
      "textAlign",
      "fontWeight",
      "fontStyle",
      "textDecoration",
      "textDecorationLine",
      "marginTop",
      "marginBottom",
      "marginLeft",
      "marginRight",
      "paddingTop",
      "paddingBottom", 
      "paddingLeft",
      "paddingRight",
      "textIndent",
      "letterSpacing",
      "wordSpacing",
      "verticalAlign",
      "borderTop",
      "borderBottom", 
      "borderLeft",
      "borderRight",
      "borderColor",
      "borderStyle",
      "borderWidth",
      "width",
      "height",
      "maxWidth",
      "maxHeight",
      "minWidth",
      "minHeight"
    ];
 
    const targets = container.querySelectorAll(
      "p, span, div, li, td, th, h1, h2, h3, h4, h5, h6, img, strong, em, u, s, b, i, table, tr, ol, ul, blockquote, pre, code"
    );
    
    targets.forEach((el) => {
      const cs = window.getComputedStyle(el);
      const tagName = el.tagName.toLowerCase();
      
      // Add a data attribute to preserve original styling
      el.setAttribute('data-original-element', tagName);
    
      // Apply inline styles for text and containers
      inlineProps.forEach((prop) => {
        const cssVal = cs[prop];
        // Skip empty, default, or zero values but preserve important ones
        if (!cssVal || 
            (cssVal === 'normal' && prop !== 'fontWeight') || 
            (cssVal === '0px' && !['fontSize', 'lineHeight'].includes(prop)) || 
            (cssVal === 'none' && !['textDecoration'].includes(prop))) return;
        
        const styleProp = prop.replace(/[A-Z]/g, (m) => "-" + m.toLowerCase());
        const finalProp = prop === "textDecorationLine" ? "text-decoration" : styleProp;
        
        // Always apply critical styles for proper rendering
        if (['fontSize', 'color', 'fontFamily', 'fontWeight', 'fontStyle', 'textAlign', 'lineHeight', 'backgroundColor'].includes(prop)) {
          el.style.setProperty(finalProp, cssVal);
        } 
        // For other properties, only apply if not already set
        else if (!el.style[prop]) {
          el.style.setProperty(finalProp, cssVal);
        }
      });
      
      // Preserve spacing and layout
      const marginTop = cs.marginTop;
      const marginBottom = cs.marginBottom;
      const paddingTop = cs.paddingTop;
      const paddingBottom = cs.paddingBottom;
      
      if (marginTop && marginTop !== '0px') {
        el.style.marginTop = marginTop;
      }
      if (marginBottom && marginBottom !== '0px') {
        el.style.marginBottom = marginBottom;
      }
      if (paddingTop && paddingTop !== '0px') {
        el.style.paddingTop = paddingTop;
      }
      if (paddingBottom && paddingBottom !== '0px') {
        el.style.paddingBottom = paddingBottom;
      }
    
      // Handle text formatting elements specifically
      if (tagName === 'strong' || tagName === 'b') {
        el.style.fontWeight = 'bold';
      }
      if (tagName === 'em' || tagName === 'i') {
        el.style.fontStyle = 'italic';
      }
      if (tagName === 'u') {
        el.style.textDecoration = 'underline';
      }
      if (tagName === 's') {
        el.style.textDecoration = 'line-through';
      }
      
      // Handle list elements
      if (tagName === 'ol' || tagName === 'ul') {
        el.style.listStyleType = cs.listStyleType || (tagName === 'ol' ? 'decimal' : 'disc');
        el.style.paddingLeft = cs.paddingLeft || '40px';
      }
      
      // Handle table elements
      if (tagName === 'table') {
        el.style.borderCollapse = cs.borderCollapse || 'collapse';
        el.style.width = cs.width || '100%';
      }
      
      if (tagName === 'td' || tagName === 'th') {
        el.style.border = cs.border || '1px solid #000';
        el.style.padding = cs.padding || '8px';
        el.style.textAlign = cs.textAlign || 'left';
        el.style.verticalAlign = cs.verticalAlign || 'top';
      }
    
      // Special case for images
      if (tagName === "img") {
        const naturalWidth = el.naturalWidth || parseInt(cs.width) || null;
        const naturalHeight = el.naturalHeight || parseInt(cs.height) || null;
        
        // Apply explicit width/height (Word usually provides them in px)
        if (cs.width && cs.width !== 'auto') {
          el.setAttribute("width", parseInt(cs.width));
          el.style.width = cs.width;
        } else if (naturalWidth) {
          el.setAttribute("width", naturalWidth);
          el.style.width = naturalWidth + 'px';
        }
    
        if (cs.height && cs.height !== 'auto') {
          el.setAttribute("height", parseInt(cs.height));
          el.style.height = cs.height;
        } else if (naturalHeight) {
          el.setAttribute("height", naturalHeight);
          el.style.height = naturalHeight + 'px';
        }
    
        // Ensure proper image display
        el.style.maxWidth = "100%";
        el.style.display = "block";
        el.style.margin = cs.margin || "0";
      }
    });
    
    // Enhanced processing for Word-specific formatting
    const spans = container.querySelectorAll('span');
    spans.forEach(span => {
      const cs = window.getComputedStyle(span);
      
      // Preserve all span styling
      if (cs.fontSize && cs.fontSize !== '16px' && cs.fontSize !== 'medium') {
        span.style.fontSize = cs.fontSize;
      }
      if (cs.color && cs.color !== 'rgb(0, 0, 0)' && cs.color !== 'black') {
        span.style.color = cs.color;
      }
      if (cs.fontWeight && cs.fontWeight !== '400' && cs.fontWeight !== 'normal') {
        span.style.fontWeight = cs.fontWeight;
      }
      if (cs.fontFamily && cs.fontFamily !== 'Times New Roman') {
        span.style.fontFamily = cs.fontFamily;
      }
      if (cs.backgroundColor && cs.backgroundColor !== 'rgba(0, 0, 0, 0)' && cs.backgroundColor !== 'transparent') {
        span.style.backgroundColor = cs.backgroundColor;
      }
      if (cs.textDecoration && cs.textDecoration !== 'none') {
        span.style.textDecoration = cs.textDecoration;
      }
    });
    
    // Fix paragraphs and preserve their formatting
    const paragraphs = container.querySelectorAll('p, div');
    paragraphs.forEach(p => {
      const cs = window.getComputedStyle(p);
      
      // Preserve paragraph-level formatting
      if (cs.textAlign && cs.textAlign !== 'start' && cs.textAlign !== 'left') {
        p.style.textAlign = cs.textAlign;
      }
      if (cs.lineHeight && cs.lineHeight !== 'normal') {
        p.style.lineHeight = cs.lineHeight;
      }
      if (cs.marginTop && cs.marginTop !== '0px') {
        p.style.marginTop = cs.marginTop;
      }
      if (cs.marginBottom && cs.marginBottom !== '0px') {
        p.style.marginBottom = cs.marginBottom;
      }
      if (cs.textIndent && cs.textIndent !== '0px') {
        p.style.textIndent = cs.textIndent;
      }
      
      const fontSize = parseFloat(cs.fontSize);
      
      // Convert large paragraphs to headings based on font size
      if (fontSize >= 18 && p.tagName.toLowerCase() === 'p') {
        let headingLevel = 3;
        if (fontSize >= 28) headingLevel = 1;
        else if (fontSize >= 24) headingLevel = 2;
        else if (fontSize >= 20) headingLevel = 3;
        else if (fontSize >= 18) headingLevel = 4;
        
        const heading = document.createElement(`h${headingLevel}`);
        heading.innerHTML = p.innerHTML;
        heading.style.cssText = p.style.cssText;
        heading.style.fontSize = cs.fontSize;
        heading.style.fontWeight = cs.fontWeight || 'bold';
        heading.style.color = cs.color;
        heading.style.fontFamily = cs.fontFamily;
        heading.style.textAlign = cs.textAlign;
        heading.style.marginTop = cs.marginTop;
        heading.style.marginBottom = cs.marginBottom;
        
        p.parentNode.replaceChild(heading, p);
      }
    });
    
    // Handle tables with proper styling
    const tables = container.querySelectorAll('table');
    tables.forEach(table => {
      const cs = window.getComputedStyle(table);
      table.style.borderCollapse = 'collapse';
      table.style.width = cs.width || '100%';
      table.style.margin = cs.margin || '16px 0';
      
      // Style table cells
      const cells = table.querySelectorAll('td, th');
      cells.forEach(cell => {
        const cellCs = window.getComputedStyle(cell);
        cell.style.border = cellCs.border || '1px solid #000';
        cell.style.padding = cellCs.padding || '8px';
        cell.style.textAlign = cellCs.textAlign || 'left';
        cell.style.verticalAlign = cellCs.verticalAlign || 'top';
        if (cellCs.backgroundColor && cellCs.backgroundColor !== 'rgba(0, 0, 0, 0)') {
          cell.style.backgroundColor = cellCs.backgroundColor;
        }
      });
    });
    
    // Handle lists with proper indentation
    const lists = container.querySelectorAll('ol, ul');
    lists.forEach(list => {
      const cs = window.getComputedStyle(list);
      list.style.paddingLeft = cs.paddingLeft || '40px';
      list.style.margin = cs.margin || '16px 0';
      
      const listItems = list.querySelectorAll('li');
      listItems.forEach(li => {
        const liCs = window.getComputedStyle(li);
        li.style.marginBottom = liCs.marginBottom || '4px';
        if (liCs.textAlign && liCs.textAlign !== 'start') {
          li.style.textAlign = liCs.textAlign;
        }
      });
    });
    
    // Preserve block quotes
    const blockquotes = container.querySelectorAll('blockquote');
    blockquotes.forEach(bq => {
      const cs = window.getComputedStyle(bq);
      bq.style.marginLeft = cs.marginLeft || '40px';
      bq.style.paddingLeft = cs.paddingLeft || '16px';
      bq.style.borderLeft = cs.borderLeft || '4px solid #ccc';
      bq.style.fontStyle = cs.fontStyle || 'italic';
      bq.style.color = cs.color || '#666';
    });
    
    // Handle page breaks
    const pageBreaks = container.querySelectorAll(
      'div[style*="page-break-before"], div[style*="break-before"], .page-break, br[style*="page-break"]'
    );
    
    pageBreaks.forEach((el) => {
      const replacement = document.createElement("div");
      replacement.className = "page-break";
      replacement.style.pageBreakBefore = "always";
      replacement.style.breakBefore = "page";
      replacement.setAttribute('data-lexical-page-break', 'true');
      el.parentNode.replaceChild(replacement, el);
    });
    
    // Final cleanup - ensure all elements have proper styling
    const allElements = container.querySelectorAll('*');
    allElements.forEach(el => {
      // Add class for CSS targeting
      el.classList.add('imported-content');
      
      // Ensure critical styles are preserved
      const cs = window.getComputedStyle(el);
      if (cs.fontSize && cs.fontSize !== '16px' && cs.fontSize !== 'medium') {
          span.style.fontSize = cs.fontSize;
        }
      if (cs.color && cs.color !== 'rgb(0, 0, 0)' && cs.color !== 'black') {
          span.style.color = cs.color;
        }
      if (cs.fontWeight && cs.fontWeight !== '400' && cs.fontWeight !== 'normal') {
          span.style.fontWeight = cs.fontWeight;
        }
      if (cs.fontFamily && !cs.fontFamily.includes('Times')) {
          span.style.fontFamily = cs.fontFamily;
        }
    });
   
    document.body.removeChild(container);

    const html = container.innerHTML;
    
    console.log("Converted HTML:", html);
 
    editor.update(() => {
      const parser = new DOMParser();
      const dom = parser.parseFromString(html, "text/html");
      const nodes = $generateNodesFromDOM(editor, dom);
      const root = $getRoot();
      root.clear();
      if (Array.isArray(nodes) && nodes.length > 0) {
        root.append(...nodes);
      }
    });
  } catch (error) {
    console.error("Error importing DOCX:", error);
    alert("Error importing DOCX file. Please try again.");
  } finally {
    setIsImporting(false); 
    event.target.value = "";
  }
};
  return (
    <>
      {/* Top toolbar row */}
      <Grid
        container
        justifyContent="space-between"
        spacing={2}
        alignItems="center"
        sx={{ background: "white", py: 1.5, px: 0.5 }}
      >
        {/* Import/Export buttons on the left side */}
        <Grid
          item
          sx={{ display: "flex", gap: 1, justifyContent: "flex-end", ml: "auto" }}
        >
          <Button 
            variant="outlined" 
            component="label"
            disabled={isImporting} 
          >
            {isImporting ? (
              <CircularProgress size={20} sx={{ mr: 1 }} />
            ) : null}
            Import DOCX
            <input
              type="file"
              accept=".docx"
              hidden
              onChange={handleImportDocx}
              disabled={isImporting} 
            />
          </Button>
          <Button 
            variant="contained" 
            onClick={() => onDownloadDocx(editor)}
            disabled={isImporting} 
          >
            Export DOCX
          </Button>
        </Grid>

        {/* Toolbar icons */}
        <Grid item sx={{ display: "flex", gap: 1 }}>
          {toolbarIconsList.map((plugin) => (
            <Grid
              key={plugin.id}
              sx={{ cursor: "pointer" }}
              item
            >
              {plugin.event === eventTypes.textColor ? (
                <>
                  <plugin.Icon
                    sx={{ fontSize: 24 }}
                    onClick={handleTextColorClick}
                    color={isIconSelected(plugin) ? "secondary" : undefined}
                  />
                  <Popover
                    open={Boolean(textColorAnchorEl)}
                    anchorEl={textColorAnchorEl}
                    onClose={() => setTextColorAnchorEl(null)}
                    anchorOrigin={{
                      vertical: "bottom",
                      horizontal: "left",
                    }}
                  >
                    <TwitterPicker
                      color={selectedTextColor}
                      onChangeComplete={handleTextColorChange}
                    />
                  </Popover>
                </>
              ) : plugin.event === eventTypes.backgroundColor ? (
                <>
                  <plugin.Icon
                    sx={{ fontSize: 24 }}
                    onClick={handleBgColorClick}
                    color={isIconSelected(plugin) ? "secondary" : undefined}
                  />
                  <Popover
                    open={Boolean(bgColorAnchorEl)}
                    anchorEl={bgColorAnchorEl}
                    onClose={() => setBgColorAnchorEl(null)}
                    anchorOrigin={{
                      vertical: "bottom",
                      horizontal: "left",
                    }}
                  >
                    <TwitterPicker
                      color={selectedBgColor}
                      onChangeComplete={handleBgColorChange}
                    />
                  </Popover>
                </>
              ) : (
                <plugin.Icon
                  sx={{ fontSize: 24 }}
                  onClick={() => onClick(plugin.event)}
                  color={isIconSelected(plugin) ? "secondary" : undefined}
                />
              )}
            </Grid>
          ))}
          <FontPlugin />
        </Grid>

        {modal}
        {isLink && createPortal(<FloatingLinkEditor editor={editor} />, document.body)}
      </Grid>

      {/* Second row: Color + Table */}
      <Grid
        container
        spacing={2}
        alignItems="center"
        sx={{ background: "white", py: 1, px: 0.5 }}
      >
        <Grid item>
          <ColorPlugin />
          <TablePlugin />
          <PageBreakPlugin />
        </Grid>
      </Grid>
      
      {/* Global loading overlay */}
      {isImporting && (
        <Box
          sx={{
            position: "fixed",
            top: 0,
            left: 0,
            width: "100%",
            height: "100%",
            backgroundColor: "rgba(0, 0, 0, 0.5)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            zIndex: 9999,
          }}
        >
          <Box
            sx={{
              backgroundColor: "white",
              padding: 3,
              borderRadius: 2,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
            }}
          >
            <CircularProgress size={40} sx={{ mb: 2 }} />
            <div>Importing DOCX file...</div>
          </Box>
        </Box>
      )}
    </>
  );
};

export default LexicalEditorTopBar;
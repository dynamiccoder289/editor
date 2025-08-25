import styled from "@emotion/styled";
import { ContentEditable } from "@lexical/react/LexicalContentEditable";

export const MuiContentEditable = styled(ContentEditable)({
  minHeight: "9in", // Standard page height minus margins
  width: "100%",
  padding: 0,
  borderRadius: 5,
  paddingTop: 0,
  paddingLeft: 0,
  position: "relative",
  outline: "none",
  lineHeight: 1.4,
  fontSize: "15px",
  fontFamily: "Arial, sans-serif",
  background: "transparent",
  border: "none",
  resize: "none",
  overflow: "visible",
  
  // Preserve all imported formatting
  "& *": {
    color: "inherit !important",
    fontFamily: "inherit !important",
    fontSize: "inherit !important",
    fontWeight: "inherit !important",
    fontStyle: "inherit !important",
    textDecoration: "inherit !important",
    backgroundColor: "inherit !important",
    margin: "inherit !important",
    padding: "inherit !important",
    lineHeight: "inherit !important",
    textAlign: "inherit !important",
  },
  
  "& [style]": {
    all: "revert !important",
  },
  
  "& img": {
    maxWidth: "100% !important",
    height: "auto !important",
    display: "block !important",
  },
  
  "& table": {
    borderCollapse: "collapse !important",
    width: "100% !important",
  },
  
  "& td, & th": {
    border: "inherit !important",
    padding: "inherit !important",
    textAlign: "inherit !important",
    verticalAlign: "inherit !important",
  },
});

export const placeHolderSx = {
  position: "absolute",
  top: 20,
  left: 0,
  userSelect: "none",
  display: "inline-block",
  pointerEvents: "none",
  fontSize: "15px",
  lineHeight: 1.4,
  color: "#999",
};

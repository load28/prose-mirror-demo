"use client";

import { useEffect, useRef, useState } from "react";
import { EditorState } from "prosemirror-state";
import { EditorView } from "prosemirror-view";
import { Node as ProsemirrorNode } from "prosemirror-model";
import { schema, editorPlugins, defaultContent } from "../components/Editor/editorConfig";

export function useEditor(onContentChange?: (html: string) => void) {
  const editorRef = useRef<HTMLDivElement>(null);
  const editorViewRef = useRef<EditorView | null>(null);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    if (!editorRef.current) return;

    let state;
    let initialDoc;

    try {
      // Create initial state
      initialDoc = schema.nodeFromJSON(defaultContent);

      state = EditorState.create({
        doc: initialDoc,
        plugins: editorPlugins,
      });
    } catch (error) {
      console.error('Error creating editor state:', error);
      return;
    }

    // Create editor view
    const view = new EditorView(editorRef.current, {
      state,
      dispatchTransaction(transaction) {
        const newState = view.state.apply(transaction);
        view.updateState(newState);

        // Convert to HTML and notify parent
        if (onContentChange && transaction.docChanged) {
          const html = nodeToHTML(newState.doc);
          onContentChange(html);
        }
      },
    });

    editorViewRef.current = view;
    setIsReady(true);

    // Initial HTML content
    if (onContentChange) {
      const html = nodeToHTML(initialDoc);
      onContentChange(html);
    }

    return () => {
      view.destroy();
      editorViewRef.current = null;
      setIsReady(false);
    };
  }, [onContentChange]);

  return {
    editorRef,
    editorView: editorViewRef.current,
    isReady,
  };
}

// Helper function to convert ProseMirror node to HTML
function nodeToHTML(node: ProsemirrorNode): string {
  const div = document.createElement("div");
  const dom = node.type.spec.toDOM ? node.type.spec.toDOM(node) : ["div"];

  function createDOMNode(spec: any): HTMLElement {
    if (typeof spec === "string") {
      return document.createTextNode(spec) as any;
    }

    if (Array.isArray(spec)) {
      const [tag, attrs, ...children] = spec;
      const element = document.createElement(tag);

      if (attrs && typeof attrs === "object" && !Array.isArray(attrs)) {
        Object.entries(attrs).forEach(([key, value]) => {
          element.setAttribute(key, value as string);
        });
      }

      children.forEach((child: any) => {
        if (typeof child === "string") {
          element.appendChild(document.createTextNode(child));
        } else if (child) {
          element.appendChild(createDOMNode(child));
        }
      });

      return element;
    }

    return spec;
  }

  // Recursively convert node to HTML
  function convertNode(node: ProsemirrorNode): HTMLElement {
    const element = document.createElement(getHTMLTag(node));

    // Apply attributes
    if (node.attrs) {
      Object.entries(node.attrs).forEach(([key, value]) => {
        if (value !== null && value !== undefined) {
          element.setAttribute(key, String(value));
        }
      });
    }

    // Handle text nodes
    if (node.isText) {
      let text = node.text || "";

      // Apply marks (formatting)
      if (node.marks && node.marks.length > 0) {
        let currentElement = document.createTextNode(text) as any;

        node.marks.forEach((mark) => {
          const markElement = document.createElement(getMarkHTMLTag(mark.type.name));
          markElement.appendChild(currentElement);
          currentElement = markElement;
        });

        return currentElement;
      } else {
        return document.createTextNode(text) as any;
      }
    }

    // Handle content nodes
    if (node.content) {
      node.content.forEach((child) => {
        element.appendChild(convertNode(child));
      });
    }

    return element;
  }

  const htmlElement = convertNode(node);
  div.appendChild(htmlElement);
  return div.innerHTML;
}

function getHTMLTag(node: ProsemirrorNode): string {
  switch (node.type.name) {
    case "doc":
      return "div";
    case "paragraph":
      return "p";
    case "heading":
      return `h${node.attrs.level || 1}`;
    case "bullet_list":
      return "ul";
    case "ordered_list":
      return "ol";
    case "list_item":
      return "li";
    case "blockquote":
      return "blockquote";
    case "code_block":
      return "pre";
    case "horizontal_rule":
      return "hr";
    case "table":
      return "table";
    case "table_row":
      return "tr";
    case "table_cell":
      return "td";
    case "table_header":
      return "th";
    case "image":
      return "img";
    default:
      return "div";
  }
}

function getMarkHTMLTag(markName: string): string {
  switch (markName) {
    case "strong":
      return "strong";
    case "em":
      return "em";
    case "underline":
      return "u";
    case "strikethrough":
      return "s";
    case "code":
      return "code";
    case "link":
      return "a";
    default:
      return "span";
  }
}
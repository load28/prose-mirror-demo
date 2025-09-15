import { Schema, Mark, Node as ProsemirrorNode } from "prosemirror-model";
import { schema as basicSchema } from "prosemirror-schema-basic";
import { addListNodes } from "prosemirror-schema-list";
import { keymap } from "prosemirror-keymap";
import { history, undo, redo } from "prosemirror-history";
import { baseKeymap, toggleMark, setBlockType, wrapIn, chainCommands, exitCode } from "prosemirror-commands";
import { splitListItem, liftListItem, sinkListItem } from "prosemirror-schema-list";
import { EditorState, Transaction } from "prosemirror-state";
import { tableNodes, tablePlugins, tableCommands, insertTable } from "./plugins/tablePlugin";
import { columnResizing, tableEditing, fixTables } from 'prosemirror-tables';
import { imageNodeSpec, imagePlugin, imageCommands } from "./plugins/imagePlugin";

// Start with basic schema and add features incrementally
const baseNodesWithLists = addListNodes(basicSchema.spec.nodes, "paragraph block*", "block");

// Add table nodes safely
const tableNodesSpec = tableNodes({
  tableGroup: "block",
  cellContent: "block+",
  cellAttributes: {}
});

const nodesWithTables = baseNodesWithLists.append(tableNodesSpec);
const allNodes = nodesWithTables.append(imageNodeSpec);

export const schema = new Schema({
  nodes: allNodes,
  marks: basicSchema.spec.marks.append({
    strikethrough: {
      parseDOM: [
        { tag: "s" },
        { tag: "del" },
        { tag: "strike" },
        { style: "text-decoration=line-through" },
      ],
      toDOM() {
        return ["s", 0];
      },
    },
    underline: {
      parseDOM: [
        { tag: "u" },
        { style: "text-decoration=underline" },
      ],
      toDOM() {
        return ["u", 0];
      },
    },
  }),
});

// Custom commands
export const insertHorizontalRule = (state: EditorState, dispatch?: (tr: Transaction) => void) => {
  const { $from } = state.selection;
  if (!$from.parent.canReplaceWith($from.index(), $from.index(), schema.nodes.horizontal_rule)) {
    return false;
  }
  if (dispatch) {
    dispatch(state.tr.replaceSelectionWith(schema.nodes.horizontal_rule.create()));
  }
  return true;
};

// Editor keymap configuration
export const editorKeymap = keymap({
  // Basic editing
  "Mod-z": undo,
  "Mod-y": redo,
  "Mod-Shift-z": redo,

  // Text formatting
  "Mod-b": toggleMark(schema.marks.strong),
  "Mod-i": toggleMark(schema.marks.em),
  "Mod-u": toggleMark(schema.marks.underline),
  "Mod-Shift-x": toggleMark(schema.marks.strikethrough),
  "Mod-`": toggleMark(schema.marks.code),

  // Block formatting
  "Mod-Shift-0": setBlockType(schema.nodes.paragraph),
  "Mod-Shift-1": setBlockType(schema.nodes.heading, { level: 1 }),
  "Mod-Shift-2": setBlockType(schema.nodes.heading, { level: 2 }),
  "Mod-Shift-3": setBlockType(schema.nodes.heading, { level: 3 }),
  "Mod-Shift-4": setBlockType(schema.nodes.heading, { level: 4 }),
  "Mod-Shift-5": setBlockType(schema.nodes.heading, { level: 5 }),
  "Mod-Shift-6": setBlockType(schema.nodes.heading, { level: 6 }),
  "Mod-Shift-.": wrapIn(schema.nodes.blockquote),
  "Mod-Shift-\\": setBlockType(schema.nodes.code_block),

  // Lists
  "Mod-Shift-8": wrapIn(schema.nodes.bullet_list),
  "Mod-Shift-9": wrapIn(schema.nodes.ordered_list),
  "Enter": splitListItem(schema.nodes.list_item),
  "Mod-[": liftListItem(schema.nodes.list_item),
  "Mod-]": sinkListItem(schema.nodes.list_item),

  // Horizontal rule
  "Mod-Shift-Minus": insertHorizontalRule,

  // Basic keymap
  ...baseKeymap,
});

// Editor commands for toolbar
export const editorCommands = {
  // Text formatting
  toggleBold: () => toggleMark(schema.marks.strong),
  toggleItalic: () => toggleMark(schema.marks.em),
  toggleUnderline: () => toggleMark(schema.marks.underline),
  toggleStrikethrough: () => toggleMark(schema.marks.strikethrough),
  toggleCode: () => toggleMark(schema.marks.code),

  // Block formatting
  setParagraph: () => setBlockType(schema.nodes.paragraph),
  setHeading: (level: number) => setBlockType(schema.nodes.heading, { level }),
  setBlockquote: () => wrapIn(schema.nodes.blockquote),
  setCodeBlock: () => setBlockType(schema.nodes.code_block),

  // Lists
  toggleBulletList: () => wrapIn(schema.nodes.bullet_list),
  toggleOrderedList: () => wrapIn(schema.nodes.ordered_list),
  liftListItem: () => liftListItem(schema.nodes.list_item),
  sinkListItem: () => sinkListItem(schema.nodes.list_item),

  // Tables
  insertTable: (rows?: number, cols?: number) => insertTable(rows, cols),
  addRowAfter: () => tableCommands.addRowAfter(),
  addRowBefore: () => tableCommands.addRowBefore(),
  deleteRow: () => tableCommands.deleteRow(),
  addColumnAfter: () => tableCommands.addColumnAfter(),
  addColumnBefore: () => tableCommands.addColumnBefore(),
  deleteColumn: () => tableCommands.deleteColumn(),
  mergeCells: () => tableCommands.mergeCells(),
  splitCell: () => tableCommands.splitCell(),
  toggleHeaderRow: () => tableCommands.toggleHeaderRow(),
  toggleHeaderColumn: () => tableCommands.toggleHeaderColumn(),
  deleteTable: () => tableCommands.deleteTable(),

  // Images
  insertImage: (src: string, alt?: string, title?: string) => imageCommands.insertImage(src, alt, title),
  setImageAlignment: (align: 'left' | 'center' | 'right' | null) => imageCommands.setImageAlignment(align),
  resizeImage: (width: string | null, height: string | null) => imageCommands.resizeImage(width, height),

  // Other
  insertHorizontalRule: () => insertHorizontalRule,
  undo: () => undo,
  redo: () => redo,
};

// Helper function to check if a mark is active
export const isMarkActive = (state: EditorState, markType: any) => {
  const { from, $from, to, empty } = state.selection;
  if (empty) {
    return !!markType.isInSet(state.storedMarks || $from.marks());
  } else {
    return state.doc.rangeHasMark(from, to, markType);
  }
};

// Helper function to check if a block type is active
export const isBlockActive = (state: EditorState, nodeType: any, attrs?: any) => {
  const { $from } = state.selection;
  return $from.parent.hasMarkup(nodeType, attrs);
};

// Helper function to check if cursor is in table
export const isInTable = (state: EditorState): boolean => {
  const { $from } = state.selection;
  for (let d = $from.depth; d > 0; d--) {
    let node = $from.node(d);
    if (node.type.name === 'table') {
      return true;
    }
  }
  return false;
};

// Helper function to check if image is selected
export const isImageSelected = (state: EditorState): boolean => {
  const { selection } = state;
  const { $from } = selection;
  const node = state.doc.nodeAt($from.pos);
  return node?.type.name === 'image';
};

// Plugin configuration - stable table plugins without fixTables
export const editorPlugins = [
  history(),
  editorKeymap,
  imagePlugin,
  // Stable table plugins
  columnResizing(),  // Working
  tableEditing(),    // Working
  // fixTables causes errors, skip it
];

// Default content
export const defaultContent = {
  type: "doc",
  content: [
    {
      type: "heading",
      attrs: { level: 1 },
      content: [{ type: "text", text: "ProseMirror Editor" }],
    },
    {
      type: "paragraph",
      content: [
        { type: "text", text: "이 에디터에서 텍스트를 편집해보세요. " },
        { type: "text", marks: [{ type: "strong" }], text: "굵은 글씨" },
        { type: "text", text: ", " },
        { type: "text", marks: [{ type: "em" }], text: "기울임" },
        { type: "text", text: " 등을 사용할 수 있습니다." },
      ],
    },
    {
      type: "bullet_list",
      content: [
        {
          type: "list_item",
          content: [{ type: "paragraph", content: [{ type: "text", text: "첫 번째 항목" }] }],
        },
        {
          type: "list_item",
          content: [{ type: "paragraph", content: [{ type: "text", text: "두 번째 항목" }] }],
        },
      ],
    },
  ],
};
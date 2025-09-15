import { tableEditing, columnResizing, tableNodes, fixTables } from 'prosemirror-tables';
import { EditorState, Transaction } from 'prosemirror-state';
import {
  addRowAfter,
  addRowBefore,
  deleteRow,
  addColumnAfter,
  addColumnBefore,
  deleteColumn,
  mergeCells,
  splitCell,
  toggleHeaderRow,
  toggleHeaderColumn,
  toggleHeaderCell,
  deleteTable,
  goToNextCell
} from 'prosemirror-tables';

// Export table nodes for schema
export { tableNodes };

// Table plugins
export const tablePlugins = [
  columnResizing(),
  tableEditing(),
  fixTables
];

// Table commands
export const tableCommands = {
  // Row operations
  addRowAfter: () => addRowAfter,
  addRowBefore: () => addRowBefore,
  deleteRow: () => deleteRow,

  // Column operations
  addColumnAfter: () => addColumnAfter,
  addColumnBefore: () => addColumnBefore,
  deleteColumn: () => deleteColumn,

  // Cell operations
  mergeCells: () => mergeCells,
  splitCell: () => splitCell,

  // Header operations
  toggleHeaderRow: () => toggleHeaderRow,
  toggleHeaderColumn: () => toggleHeaderColumn,
  toggleHeaderCell: () => toggleHeaderCell,

  // Table operations
  deleteTable: () => deleteTable,
  goToNextCell: () => goToNextCell,
};

// Helper function to insert a table
export const insertTable = (rows: number = 3, cols: number = 3) => {
  return (state: EditorState, dispatch?: (tr: Transaction) => void) => {
    const { schema } = state;
    const { table, table_row, table_cell } = schema.nodes;

    if (!table || !table_row || !table_cell) {
      return false;
    }

    const cells = [];
    for (let i = 0; i < cols; i++) {
      const cell = table_cell.createAndFill();
      if (cell) cells.push(cell);
    }

    const rows_content = [];
    for (let i = 0; i < rows; i++) {
      rows_content.push(table_row.create(null, cells));
    }

    const tableNode = table.create(null, rows_content);

    if (dispatch) {
      const tr = state.tr.replaceSelectionWith(tableNode);
      dispatch(tr);
    }

    return true;
  };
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

// Helper function to get table info
export const getTableInfo = (state: EditorState) => {
  const { $from } = state.selection;

  for (let d = $from.depth; d > 0; d--) {
    let node = $from.node(d);
    if (node.type.name === 'table') {
      return {
        table: node,
        tablePos: $from.before(d),
        depth: d
      };
    }
  }

  return null;
};
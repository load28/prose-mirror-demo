import { EditorView } from 'prosemirror-view';
import { EditorState } from 'prosemirror-state';
import { useCallback, useEffect, useState } from 'react';
import ToolbarButton, { ToolbarDropdown, ToolbarDropdownItem, ToolbarSeparator } from './ToolbarButton';
import {
  BoldIcon,
  ItalicIcon,
  UnderlineIcon,
  StrikethroughIcon,
  CodeIcon,
  HeadingIcon,
  QuoteIcon,
  ListBulletIcon,
  ListNumberedIcon,
  LinkIcon,
  HorizontalRuleIcon,
  UndoIcon,
  RedoIcon,
  CodeBlockIcon,
  TableIcon,
  TableRowAddIcon,
  TableColumnAddIcon,
  TableDeleteIcon,
  TableMergeCellsIcon,
  ImageIcon,
  ImageLeftIcon,
  ImageCenterIcon,
  ImageRightIcon,
} from './icons';
import { schema, editorCommands, isMarkActive, isBlockActive, isInTable, isImageSelected } from '../editorConfig';
import ImageModal from './modals/ImageModal';
import TableModal from './modals/TableModal';

interface ToolbarProps {
  editorView: EditorView | null;
}

export default function Toolbar({ editorView }: ToolbarProps) {
  const [editorState, setEditorState] = useState<EditorState | null>(null);
  const [isImageModalOpen, setIsImageModalOpen] = useState(false);
  const [isTableModalOpen, setIsTableModalOpen] = useState(false);

  // Update editor state when view changes
  useEffect(() => {
    if (!editorView) return;

    const updateState = () => {
      setEditorState(editorView.state);
    };

    updateState();

    // Listen for state changes
    const originalDispatch = editorView.dispatch;
    editorView.dispatch = (tr) => {
      originalDispatch.call(editorView, tr);
      updateState();
    };

    return () => {
      editorView.dispatch = originalDispatch;
    };
  }, [editorView]);

  const executeCommand = useCallback((command: any) => {
    if (!editorView || !command) return;

    const result = command(editorView.state, editorView.dispatch);
    if (result) {
      editorView.focus();
    }
  }, [editorView]);

  const handleImageInsert = useCallback((src: string, alt?: string, title?: string) => {
    if (!editorView) return;
    const command = editorCommands.insertImage(src, alt, title);
    executeCommand(command);
  }, [editorView, executeCommand]);

  const handleTableInsert = useCallback((rows: number, cols: number) => {
    if (!editorView) return;
    const command = editorCommands.insertTable(rows, cols);
    executeCommand(command);
  }, [editorView, executeCommand]);

  if (!editorView || !editorState) {
    return null;
  }

  // Check active states
  const isBoldActive = isMarkActive(editorState, schema.marks.strong);
  const isItalicActive = isMarkActive(editorState, schema.marks.em);
  const isUnderlineActive = isMarkActive(editorState, schema.marks.underline);
  const isStrikethroughActive = isMarkActive(editorState, schema.marks.strikethrough);
  const isCodeActive = isMarkActive(editorState, schema.marks.code);

  const isParagraphActive = isBlockActive(editorState, schema.nodes.paragraph);
  const isH1Active = isBlockActive(editorState, schema.nodes.heading, { level: 1 });
  const isH2Active = isBlockActive(editorState, schema.nodes.heading, { level: 2 });
  const isH3Active = isBlockActive(editorState, schema.nodes.heading, { level: 3 });
  const isH4Active = isBlockActive(editorState, schema.nodes.heading, { level: 4 });
  const isH5Active = isBlockActive(editorState, schema.nodes.heading, { level: 5 });
  const isH6Active = isBlockActive(editorState, schema.nodes.heading, { level: 6 });
  const isBlockquoteActive = isBlockActive(editorState, schema.nodes.blockquote);
  const isCodeBlockActive = isBlockActive(editorState, schema.nodes.code_block);

  const isBulletListActive = isBlockActive(editorState, schema.nodes.bullet_list);
  const isOrderedListActive = isBlockActive(editorState, schema.nodes.ordered_list);

  // Table and image states
  const isTableActive = isInTable(editorState);
  const isImageActive = isImageSelected(editorState);

  return (
    <div className="border-b border-gray-200 bg-white p-2 flex flex-wrap items-center gap-1">
      {/* History */}
      <div className="flex items-center">
        <ToolbarButton
          onClick={() => executeCommand(editorCommands.undo())}
          title="실행취소 (Ctrl+Z)"
        >
          <UndoIcon />
        </ToolbarButton>
        <ToolbarButton
          onClick={() => executeCommand(editorCommands.redo())}
          title="다시실행 (Ctrl+Y)"
        >
          <RedoIcon />
        </ToolbarButton>
      </div>

      <ToolbarSeparator />

      {/* Text Formatting */}
      <div className="flex items-center">
        <ToolbarButton
          onClick={() => executeCommand(editorCommands.toggleBold())}
          active={isBoldActive}
          title="굵게 (Ctrl+B)"
        >
          <BoldIcon />
        </ToolbarButton>
        <ToolbarButton
          onClick={() => executeCommand(editorCommands.toggleItalic())}
          active={isItalicActive}
          title="기울임 (Ctrl+I)"
        >
          <ItalicIcon />
        </ToolbarButton>
        <ToolbarButton
          onClick={() => executeCommand(editorCommands.toggleUnderline())}
          active={isUnderlineActive}
          title="밑줄 (Ctrl+U)"
        >
          <UnderlineIcon />
        </ToolbarButton>
        <ToolbarButton
          onClick={() => executeCommand(editorCommands.toggleStrikethrough())}
          active={isStrikethroughActive}
          title="취소선 (Ctrl+Shift+X)"
        >
          <StrikethroughIcon />
        </ToolbarButton>
        <ToolbarButton
          onClick={() => executeCommand(editorCommands.toggleCode())}
          active={isCodeActive}
          title="인라인 코드 (Ctrl+`)"
        >
          <CodeIcon />
        </ToolbarButton>
      </div>

      <ToolbarSeparator />

      {/* Block Formatting */}
      <div className="flex items-center">
        <ToolbarDropdown
          trigger={
            <div className="flex items-center">
              <HeadingIcon
                level={
                  isH1Active ? 1 :
                  isH2Active ? 2 :
                  isH3Active ? 3 :
                  isH4Active ? 4 :
                  isH5Active ? 5 :
                  isH6Active ? 6 : 1
                }
              />
              <span className="ml-1 text-sm">
                {isParagraphActive ? '본문' :
                 isH1Active ? '제목 1' :
                 isH2Active ? '제목 2' :
                 isH3Active ? '제목 3' :
                 isH4Active ? '제목 4' :
                 isH5Active ? '제목 5' :
                 isH6Active ? '제목 6' :
                 isBlockquoteActive ? '인용구' :
                 isCodeBlockActive ? '코드 블록' : '본문'}
              </span>
            </div>
          }
          title="블록 형식"
          active={isH1Active || isH2Active || isH3Active || isH4Active || isH5Active || isH6Active || isBlockquoteActive || isCodeBlockActive}
        >
          <ToolbarDropdownItem
            onClick={() => executeCommand(editorCommands.setParagraph())}
            active={isParagraphActive}
          >
            본문
          </ToolbarDropdownItem>
          <ToolbarDropdownItem
            onClick={() => executeCommand(editorCommands.setHeading(1))}
            active={isH1Active}
          >
            제목 1
          </ToolbarDropdownItem>
          <ToolbarDropdownItem
            onClick={() => executeCommand(editorCommands.setHeading(2))}
            active={isH2Active}
          >
            제목 2
          </ToolbarDropdownItem>
          <ToolbarDropdownItem
            onClick={() => executeCommand(editorCommands.setHeading(3))}
            active={isH3Active}
          >
            제목 3
          </ToolbarDropdownItem>
          <ToolbarDropdownItem
            onClick={() => executeCommand(editorCommands.setHeading(4))}
            active={isH4Active}
          >
            제목 4
          </ToolbarDropdownItem>
          <ToolbarDropdownItem
            onClick={() => executeCommand(editorCommands.setHeading(5))}
            active={isH5Active}
          >
            제목 5
          </ToolbarDropdownItem>
          <ToolbarDropdownItem
            onClick={() => executeCommand(editorCommands.setHeading(6))}
            active={isH6Active}
          >
            제목 6
          </ToolbarDropdownItem>
          <ToolbarDropdownItem
            onClick={() => executeCommand(editorCommands.setBlockquote())}
            active={isBlockquoteActive}
          >
            인용구
          </ToolbarDropdownItem>
          <ToolbarDropdownItem
            onClick={() => executeCommand(editorCommands.setCodeBlock())}
            active={isCodeBlockActive}
          >
            코드 블록
          </ToolbarDropdownItem>
        </ToolbarDropdown>

        <ToolbarButton
          onClick={() => executeCommand(editorCommands.setBlockquote())}
          active={isBlockquoteActive}
          title="인용구 (Ctrl+Shift+.)"
        >
          <QuoteIcon />
        </ToolbarButton>

        <ToolbarButton
          onClick={() => executeCommand(editorCommands.setCodeBlock())}
          active={isCodeBlockActive}
          title="코드 블록 (Ctrl+Shift+\\)"
        >
          <CodeBlockIcon />
        </ToolbarButton>
      </div>

      <ToolbarSeparator />

      {/* Lists */}
      <div className="flex items-center">
        <ToolbarButton
          onClick={() => executeCommand(editorCommands.toggleBulletList())}
          active={isBulletListActive}
          title="불릿 리스트 (Ctrl+Shift+8)"
        >
          <ListBulletIcon />
        </ToolbarButton>
        <ToolbarButton
          onClick={() => executeCommand(editorCommands.toggleOrderedList())}
          active={isOrderedListActive}
          title="번호 리스트 (Ctrl+Shift+9)"
        >
          <ListNumberedIcon />
        </ToolbarButton>
      </div>

      <ToolbarSeparator />

      {/* Table Tools */}
      <div className="flex items-center">
        <ToolbarButton
          onClick={() => setIsTableModalOpen(true)}
          title="표 삽입"
        >
          <TableIcon />
        </ToolbarButton>
        {isTableActive && (
          <>
            <ToolbarButton
              onClick={() => executeCommand(editorCommands.addRowAfter())}
              title="행 추가"
            >
              <TableRowAddIcon />
            </ToolbarButton>
            <ToolbarButton
              onClick={() => executeCommand(editorCommands.addColumnAfter())}
              title="열 추가"
            >
              <TableColumnAddIcon />
            </ToolbarButton>
            <ToolbarButton
              onClick={() => executeCommand(editorCommands.deleteRow())}
              title="행 삭제"
            >
              <TableDeleteIcon />
            </ToolbarButton>
            <ToolbarButton
              onClick={() => executeCommand(editorCommands.mergeCells())}
              title="셀 병합"
            >
              <TableMergeCellsIcon />
            </ToolbarButton>
          </>
        )}
      </div>

      <ToolbarSeparator />

      {/* Image Tools */}
      <div className="flex items-center">
        <ToolbarButton
          onClick={() => setIsImageModalOpen(true)}
          title="이미지 삽입"
        >
          <ImageIcon />
        </ToolbarButton>
        {isImageActive && (
          <>
            <ToolbarButton
              onClick={() => executeCommand(editorCommands.setImageAlignment('left'))}
              title="이미지 왼쪽 정렬"
            >
              <ImageLeftIcon />
            </ToolbarButton>
            <ToolbarButton
              onClick={() => executeCommand(editorCommands.setImageAlignment('center'))}
              title="이미지 가운데 정렬"
            >
              <ImageCenterIcon />
            </ToolbarButton>
            <ToolbarButton
              onClick={() => executeCommand(editorCommands.setImageAlignment('right'))}
              title="이미지 오른쪽 정렬"
            >
              <ImageRightIcon />
            </ToolbarButton>
          </>
        )}
      </div>

      <ToolbarSeparator />

      {/* Other */}
      <div className="flex items-center">
        <ToolbarButton
          onClick={() => executeCommand(editorCommands.insertHorizontalRule())}
          title="수평선 (Ctrl+Shift+-)"
        >
          <HorizontalRuleIcon />
        </ToolbarButton>
      </div>

      {/* Modals */}
      <ImageModal
        isOpen={isImageModalOpen}
        onClose={() => setIsImageModalOpen(false)}
        onInsert={handleImageInsert}
      />
      <TableModal
        isOpen={isTableModalOpen}
        onClose={() => setIsTableModalOpen(false)}
        onInsert={handleTableInsert}
      />
    </div>
  );
}
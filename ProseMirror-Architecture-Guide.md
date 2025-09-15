# ProseMirror 아키텍처 및 구현 가이드

## 개요

ProseMirror는 웹 기반 리치 텍스트 에디터를 구축하기 위한 강력한 프레임워크입니다. 이 프로젝트에서는 React와 TypeScript를 사용하여 ProseMirror 기반의 에디터를 구현했습니다.

## ProseMirror 핵심 아키텍처

### 1. 모듈형 설계 철학

ProseMirror는 단순한 라이브러리가 아닌, 에디터 구축을 위한 **도구 모음(toolkit)**입니다:

- **prosemirror-model**: 문서 모델과 스키마 정의
- **prosemirror-state**: 에디터 상태 관리
- **prosemirror-view**: DOM 렌더링과 사용자 상호작용
- **prosemirror-commands**: 기본적인 편집 명령들
- **prosemirror-keymap**: 키보드 단축키 매핑
- **prosemirror-history**: 실행취소/다시실행 기능

### 2. 핵심 구성 요소

#### 2.1 Schema (스키마)
스키마는 문서의 구조를 정의하는 **문법 규칙**입니다.

```typescript
// src/components/Editor/editorConfig.ts:26-50
export const schema = new Schema({
  nodes: allNodes,  // 허용되는 노드 타입들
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
```

**스키마의 역할:**
- 어떤 노드와 마크가 허용되는지 정의
- DOM과 ProseMirror 문서 간 변환 규칙 제공
- 문서 유효성 검증

#### 2.2 Document Model (문서 모델)
ProseMirror 문서는 **불변(immutable) 트리 구조**입니다.

```typescript
// src/components/Editor/editorConfig.ts:197-229
export const defaultContent = {
  type: "doc",                    // 루트 노드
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
        { type: "text", text: " 등을 사용할 수 있습니다." },
      ],
    }
  ],
};
```

#### 2.3 State (상태)
에디터의 모든 정보를 담고 있는 불변 객체입니다.

```typescript
// src/hooks/useEditor.ts:24-27
state = EditorState.create({
  doc: initialDoc,        // 현재 문서
  plugins: editorPlugins, // 플러그인들
});
```

**State의 구성 요소:**
- `doc`: 현재 문서 내용
- `selection`: 현재 선택 영역
- `storedMarks`: 저장된 마크 정보
- 플러그인별 상태 데이터

#### 2.4 Transaction (트랜잭션)
상태 변경을 설명하는 객체입니다.

```typescript
// src/hooks/useEditor.ts:36-44
dispatchTransaction(transaction) {
  const newState = view.state.apply(transaction);
  view.updateState(newState);

  // Convert to HTML and notify parent
  if (onContentChange && transaction.docChanged) {
    const html = nodeToHTML(newState.doc);
    onContentChange(html);
  }
}
```

#### 2.5 View (뷰)
DOM 렌더링과 사용자 상호작용을 담당합니다.

```typescript
// src/hooks/useEditor.ts:34-46
const view = new EditorView(editorRef.current, {
  state,
  dispatchTransaction(transaction) {
    // 트랜잭션 처리 로직
  },
});
```

## 이 프로젝트의 구현 방식

### 1. 프로젝트 구조

```
src/
├── components/Editor/
│   ├── ProseMirrorEditor.tsx     # 메인 에디터 컴포넌트
│   ├── editorConfig.ts           # 스키마 및 설정
│   ├── Toolbar/                  # 툴바 컴포넌트들
│   └── plugins/                  # 커스텀 플러그인들
│       ├── tablePlugin.ts        # 테이블 기능
│       └── imagePlugin.ts        # 이미지 기능
└── hooks/
    └── useEditor.ts              # 에디터 React 훅
```

### 2. React 통합 (useEditor Hook)

```typescript
// src/hooks/useEditor.ts:9-69
export function useEditor(onContentChange?: (html: string) => void) {
  const editorRef = useRef<HTMLDivElement>(null);
  const editorViewRef = useRef<EditorView | null>(null);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    // 에디터 초기화 로직
  }, [onContentChange]);

  return {
    editorRef,
    editorView: editorViewRef.current,
    isReady,
  };
}
```

**이 접근 방식의 장점:**
- React 라이프사이클과 자연스러운 통합
- 메모리 누수 방지 (cleanup 함수)
- 타입 안전성 보장

### 3. 스키마 확장

기본 스키마에 추가 기능을 점진적으로 확장:

```typescript
// src/components/Editor/editorConfig.ts:14-25
// 1. 기본 스키마에 리스트 추가
const baseNodesWithLists = addListNodes(basicSchema.spec.nodes, "paragraph block*", "block");

// 2. 테이블 노드 추가
const tableNodesSpec = tableNodes({
  tableGroup: "block",
  cellContent: "block+",
  cellAttributes: {}
});
const nodesWithTables = baseNodesWithLists.append(tableNodesSpec);

// 3. 이미지 노드 추가
const allNodes = nodesWithTables.append(imageNodeSpec);
```

### 4. 플러그인 시스템

#### 4.1 테이블 플러그인 (src/components/Editor/plugins/tablePlugin.ts)

```typescript
// 테이블 관련 명령들
export const tableCommands = {
  addRowAfter: () => addRowAfter,
  addRowBefore: () => addRowBefore,
  deleteRow: () => deleteRow,
  // ... 기타 테이블 명령들
};

// 테이블 삽입 함수
export const insertTable = (rows: number = 3, cols: number = 3) => {
  return (state: EditorState, dispatch?: (tr: Transaction) => void) => {
    // 테이블 생성 로직
  };
};
```

#### 4.2 이미지 플러그인 (src/components/Editor/plugins/imagePlugin.ts)

```typescript
// 이미지 드래그 앤 드롭과 붙여넣기 지원
export const imagePlugin = new Plugin({
  key: new PluginKey('image'),
  props: {
    handleDOMEvents: {
      drop(view: EditorView, event: DragEvent) {
        // 이미지 파일 드롭 처리
      },
      paste(view: EditorView, event: ClipboardEvent) {
        // 이미지 파일 붙여넣기 처리
      },
    },
  },
});
```

### 5. 키맵 설정

```typescript
// src/components/Editor/editorConfig.ts:65-101
export const editorKeymap = keymap({
  // 기본 편집
  "Mod-z": undo,
  "Mod-y": redo,

  // 텍스트 서식
  "Mod-b": toggleMark(schema.marks.strong),
  "Mod-i": toggleMark(schema.marks.em),
  "Mod-u": toggleMark(schema.marks.underline),

  // 블록 서식
  "Mod-Shift-1": setBlockType(schema.nodes.heading, { level: 1 }),
  "Mod-Shift-2": setBlockType(schema.nodes.heading, { level: 2 }),

  // 리스트
  "Mod-Shift-8": wrapIn(schema.nodes.bullet_list),
  "Mod-Shift-9": wrapIn(schema.nodes.ordered_list),
});
```

## ProseMirror의 동작 원리

### 1. 데이터 흐름

```
사용자 입력 → Transaction 생성 → State 업데이트 → View 리렌더링
```

### 2. 상태 변경 과정

1. **사용자 상호작용**: 타이핑, 클릭, 키보드 단축키 등
2. **Command 실행**: 특정 편집 명령이 실행됨
3. **Transaction 생성**: 변경사항을 설명하는 트랜잭션 객체 생성
4. **State 적용**: `state.apply(transaction)`으로 새로운 상태 생성
5. **View 업데이트**: 새로운 상태로 DOM 업데이트

### 3. 명령(Command) 시스템

```typescript
// src/components/Editor/editorConfig.ts:104-147
export const editorCommands = {
  toggleBold: () => toggleMark(schema.marks.strong),
  toggleItalic: () => toggleMark(schema.marks.em),
  setHeading: (level: number) => setBlockType(schema.nodes.heading, { level }),
  // ...
};
```

명령은 `(state, dispatch?) => boolean` 형태의 함수입니다:
- `state`: 현재 에디터 상태
- `dispatch`: 트랜잭션을 전달하는 함수 (선택적)
- 반환값: 명령 실행 가능 여부

### 4. HTML 변환 시스템

```typescript
// src/hooks/useEditor.ts:72-151
function nodeToHTML(node: ProsemirrorNode): string {
  // ProseMirror 노드를 HTML로 변환하는 커스텀 로직
}
```

## 활용 방법

### 1. 기본 사용법

```typescript
// React 컴포넌트에서 사용
function MyApp() {
  const [content, setContent] = useState("");

  return (
    <ProseMirrorEditor
      onContentChange={setContent}
      className="my-editor"
    />
  );
}
```

### 2. 커스텀 명령 추가

```typescript
// 새로운 명령 정의
const myCustomCommand = (state: EditorState, dispatch?: (tr: Transaction) => void) => {
  // 명령 로직
  if (dispatch) {
    dispatch(state.tr.insertText("Hello ProseMirror!"));
  }
  return true;
};

// 키맵에 추가
const customKeymap = keymap({
  "Ctrl-h": myCustomCommand,
});
```

### 3. 새로운 노드 타입 추가

```typescript
const customNode = {
  myNode: {
    content: "text*",
    group: "block",
    parseDOM: [{ tag: "div.my-node" }],
    toDOM() { return ["div", { class: "my-node" }, 0]; }
  }
};

// 스키마에 추가
const extendedSchema = new Schema({
  nodes: schema.spec.nodes.append(customNode),
  marks: schema.spec.marks
});
```

### 4. 플러그인 개발

```typescript
const myPlugin = new Plugin({
  key: new PluginKey('my-plugin'),
  state: {
    init() { return { /* 초기 상태 */ }; },
    apply(tr, value) { return value; }
  },
  props: {
    handleKeyDown(view, event) {
      // 키 이벤트 처리
      return false;
    }
  }
});
```

## 장점과 특징

### 1. 강력한 스키마 시스템
- 문서 구조의 엄격한 제어
- 유효하지 않은 상태 방지
- DOM과의 안전한 동기화

### 2. 협업 편집 지원
- 작업 변환(Operational Transformation) 내장
- 실시간 협업 기능 구현 가능

### 3. 플러그인 아키텍처
- 모듈형 확장 가능
- 기능별 분리된 코드 구조

### 4. 성능 최적화
- 불변 데이터 구조
- 효율적인 DOM 업데이트
- 가상 스크롤링 지원

### 5. 접근성
- 스크린 리더 지원
- 키보드 네비게이션
- ARIA 속성 자동 관리

## 주의사항

1. **학습 곡선**: 초기 설정과 개념 이해에 시간 필요
2. **번들 크기**: 여러 모듈로 구성되어 번들 크기가 클 수 있음
3. **커스터마이징**: 고도의 커스터마이징을 위해서는 깊은 이해 필요
4. **디버깅**: 복잡한 상태 관리로 인한 디버깅 어려움

이 문서는 현재 프로젝트의 ProseMirror 구현을 바탕으로 작성되었으며, 실제 코드 예제와 함께 아키텍처를 설명하고 있습니다.
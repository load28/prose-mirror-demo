import { EditorState, Transaction, Plugin, PluginKey } from 'prosemirror-state';
import { EditorView } from 'prosemirror-view';
import { Node as ProsemirrorNode } from 'prosemirror-model';

// Image node specification
export const imageNodeSpec = {
  image: {
    inline: true,
    attrs: {
      src: { default: null },
      alt: { default: null },
      title: { default: null },
      width: { default: null },
      height: { default: null },
      align: { default: null }, // left, center, right
    },
    group: 'inline',
    draggable: true,
    parseDOM: [
      {
        tag: 'img[src]',
        getAttrs(dom: HTMLElement) {
          return {
            src: (dom as HTMLImageElement).getAttribute('src'),
            alt: (dom as HTMLImageElement).getAttribute('alt'),
            title: (dom as HTMLImageElement).getAttribute('title'),
            width: (dom as HTMLImageElement).getAttribute('width'),
            height: (dom as HTMLImageElement).getAttribute('height'),
            align: (dom as HTMLImageElement).getAttribute('data-align'),
          };
        },
      },
    ],
    toDOM(node: ProsemirrorNode): ["img", any] {
      const { src, alt, title, width, height, align } = node.attrs;
      const attrs: Record<string, string> = { src: src || '' };

      if (alt) attrs.alt = alt;
      if (title) attrs.title = title;
      if (width) attrs.width = width;
      if (height) attrs.height = height;
      if (align) attrs['data-align'] = align;

      return ['img', attrs];
    },
  },
};

// Image commands
export const insertImage = (src: string, alt?: string, title?: string) => {
  return (state: EditorState, dispatch?: (tr: Transaction) => void) => {
    const { schema } = state;
    const imageType = schema.nodes.image;

    if (!imageType) return false;

    const imageNode = imageType.create({
      src,
      alt: alt || '',
      title: title || '',
    });

    if (dispatch) {
      const tr = state.tr.replaceSelectionWith(imageNode);
      dispatch(tr);
    }

    return true;
  };
};

export const setImageAlignment = (align: 'left' | 'center' | 'right' | null) => {
  return (state: EditorState, dispatch?: (tr: Transaction) => void) => {
    const { selection } = state;
    const { $from } = selection;

    // Find image node
    const imagePos = $from.pos;
    const imageNode = state.doc.nodeAt(imagePos);

    if (!imageNode || imageNode.type.name !== 'image') {
      return false;
    }

    if (dispatch) {
      const tr = state.tr.setNodeMarkup(imagePos, undefined, {
        ...imageNode.attrs,
        align,
      });
      dispatch(tr);
    }

    return true;
  };
};

export const resizeImage = (width: string | null, height: string | null) => {
  return (state: EditorState, dispatch?: (tr: Transaction) => void) => {
    const { selection } = state;
    const { $from } = selection;

    // Find image node
    const imagePos = $from.pos;
    const imageNode = state.doc.nodeAt(imagePos);

    if (!imageNode || imageNode.type.name !== 'image') {
      return false;
    }

    if (dispatch) {
      const tr = state.tr.setNodeMarkup(imagePos, undefined, {
        ...imageNode.attrs,
        width,
        height,
      });
      dispatch(tr);
    }

    return true;
  };
};

// Image drop and paste plugin
export const imagePlugin = new Plugin({
  key: new PluginKey('image'),
  props: {
    handleDOMEvents: {
      drop(view: EditorView, event: DragEvent) {
        if (!event.dataTransfer) return false;

        const files = Array.from(event.dataTransfer.files);
        const imageFiles = files.filter(file => file.type.startsWith('image/'));

        if (imageFiles.length === 0) return false;

        event.preventDefault();

        // Get drop position
        const pos = view.posAtCoords({
          left: event.clientX,
          top: event.clientY,
        });

        if (!pos) return false;

        // Handle image upload
        imageFiles.forEach(file => {
          handleImageUpload(file, view, pos.pos);
        });

        return true;
      },

      paste(view: EditorView, event: ClipboardEvent) {
        if (!event.clipboardData) return false;

        const files = Array.from(event.clipboardData.files);
        const imageFiles = files.filter(file => file.type.startsWith('image/'));

        if (imageFiles.length === 0) return false;

        event.preventDefault();

        // Handle image upload
        imageFiles.forEach(file => {
          handleImageUpload(file, view);
        });

        return true;
      },
    },
  },
});

// Image upload handler
function handleImageUpload(file: File, view: EditorView, pos?: number) {
  const reader = new FileReader();

  reader.onload = (e) => {
    const src = e.target?.result as string;

    if (src) {
      const imageNode = view.state.schema.nodes.image.create({
        src,
        alt: file.name,
      });

      const tr = pos !== undefined
        ? view.state.tr.insert(pos, imageNode)
        : view.state.tr.replaceSelectionWith(imageNode);

      view.dispatch(tr);
    }
  };

  reader.readAsDataURL(file);
}

// Export image commands
export const imageCommands = {
  insertImage,
  setImageAlignment,
  resizeImage,
};

// Helper functions
export const isImageSelected = (state: EditorState): boolean => {
  const { selection } = state;
  const { $from } = selection;
  const node = state.doc.nodeAt($from.pos);
  return node?.type.name === 'image';
};

export const getSelectedImageAttrs = (state: EditorState) => {
  const { selection } = state;
  const { $from } = selection;
  const node = state.doc.nodeAt($from.pos);

  if (node?.type.name === 'image') {
    return node.attrs;
  }

  return null;
};
import { useEffect, useRef } from 'react';
import { EditorState } from '@codemirror/state';
import { EditorView, keymap, lineNumbers, highlightActiveLine, highlightActiveLineGutter } from '@codemirror/view';
import { defaultKeymap, history, historyKeymap, indentWithTab } from '@codemirror/commands';
import { indentUnit, syntaxHighlighting, defaultHighlightStyle, bracketMatching } from '@codemirror/language';
import { java } from '@codemirror/lang-java';
import { oneDark } from '@codemirror/theme-one-dark';

interface JavaEditorProps {
  value: string;
  onChange: (next: string) => void;
  onRunShortcut?: () => void;
}

const studioEditorTheme = EditorView.theme(
  {
    '&': {
      height: '100%',
      fontSize: '13px',
      backgroundColor: '#121316',
      color: '#f6f3ed',
    },
    '.cm-scroller': {
      fontFamily: '"IBM Plex Mono", ui-monospace, SFMono-Regular, monospace',
      lineHeight: '1.6',
      overflow: 'auto',
    },
    '.cm-gutters': {
      backgroundColor: '#16181c',
      color: 'rgba(246, 243, 237, 0.35)',
      borderRight: '1px solid rgba(255, 255, 255, 0.1)',
    },
    '.cm-activeLineGutter': {
      backgroundColor: 'rgba(217, 84, 39, 0.16)',
      color: '#d95427',
    },
    '.cm-activeLine': {
      backgroundColor: 'rgba(255, 255, 255, 0.035)',
    },
    '.cm-cursor': {
      borderLeftColor: '#d95427',
    },
  },
  { dark: true }
);

export function JavaEditor({ value, onChange, onRunShortcut }: JavaEditorProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<EditorView | null>(null);
  const onChangeRef = useRef(onChange);
  const onRunRef = useRef(onRunShortcut);

  onChangeRef.current = onChange;
  onRunRef.current = onRunShortcut;

  useEffect(() => {
    if (!hostRef.current) return;

    const state = EditorState.create({
      doc: value,
      extensions: [
        lineNumbers(),
        highlightActiveLineGutter(),
        highlightActiveLine(),
        history(),
        bracketMatching(),
        indentUnit.of('    '),
        java(),
        oneDark,
        syntaxHighlighting(defaultHighlightStyle, { fallback: true }),
        studioEditorTheme,
        keymap.of([
          {
            key: 'Mod-Enter',
            run: () => {
              onRunRef.current?.();
              return true;
            },
          },
          indentWithTab,
          ...defaultKeymap,
          ...historyKeymap,
        ]),
        EditorView.updateListener.of((update) => {
          if (update.docChanged) {
            onChangeRef.current(update.state.doc.toString());
          }
        }),
      ],
    });

    const view = new EditorView({ state, parent: hostRef.current });
    viewRef.current = view;
    return () => {
      view.destroy();
      viewRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Sync external resets or challenge switches without resetting cursor during normal typing
  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    const curr = view.state.doc.toString();
    if (curr !== value) {
      view.dispatch({
        changes: { from: 0, to: curr.length, insert: value },
      });
    }
  }, [value]);

  return (
    <div
      ref={hostRef}
      aria-label="Java Code Editor"
      className="h-full w-full overflow-hidden"
    />
  );
}

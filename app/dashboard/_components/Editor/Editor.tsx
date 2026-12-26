'use client';

import {useEffect, useMemo, useRef, useState} from 'react';
import type {Editor as TiptapEditor} from '@tiptap/core';
import Image from '@tiptap/extension-image';
import Placeholder from '@tiptap/extension-placeholder';
import {Table, TableCell, TableHeader, TableRow} from '@tiptap/extension-table';
import TextAlign from '@tiptap/extension-text-align';
import {EditorContent, useEditor, useEditorState} from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import {
  Code,
  FormatAlignCenter,
  FormatAlignJustify,
  FormatAlignLeft,
  FormatAlignRight,
  FormatBold,
  FormatIndentDecrease,
  FormatIndentIncrease,
  FormatItalic,
  FormatListBulleted,
  FormatListNumbered,
  FormatQuote,
  FormatUnderlined,
  HorizontalRule,
  AddPhotoAlternate,
  Image as ImageIcon,
  Link as LinkIcon,
  LinkOff,
  Redo,
  StrikethroughS,
  TableChart,
  IntegrationInstructions,
  Undo,
  Visibility,
} from '@mui/icons-material';
import {
  Box,
  Divider,
  IconButton,
  MenuItem,
  Paper,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Tooltip,
} from '@mui/material';
import type {Theme} from '@mui/material/styles';
import {useLocale} from 'next-intl';
import {useSession} from 'next-auth/react';
import {Locale} from '@root/locales/Language';
import {resolveLocale} from '@root/utils/resolver';
import {GetImage} from '@root/app/(home)/_lib/utils';
import FileStorageService from '@root/app/dashboard/(filestorage)/_service/FileStorageService';

type EditorProps = {
  id?: string;
  name?: string;
  value?: string;
  setFieldValue?: (field: string, value: string) => void;
  onChange?: (value: string) => void;
  placeholder?: string;
  className?: string;
};

type EditorMode = 'visual' | 'html' | 'preview';

type ToolbarState = {
  bold: boolean;
  italic: boolean;
  underline: boolean;
  strike: boolean;
  code: boolean;
  block: string;
  bullet: boolean;
  ordered: boolean;
  quote: boolean;
  codeBlock: boolean;
  align: string;
  link: boolean;
  table: boolean;
  canUndo: boolean;
  canRedo: boolean;
};

const emptyToolbar: ToolbarState = {
  bold: false,
  italic: false,
  underline: false,
  strike: false,
  code: false,
  block: 'p',
  bullet: false,
  ordered: false,
  quote: false,
  codeBlock: false,
  align: 'left',
  link: false,
  table: false,
  canUndo: false,
  canRedo: false,
};

function readToolbar(editor: TiptapEditor): ToolbarState {
  let block = 'p';
  if (editor.isActive('heading', {level: 1})) block = '1';
  else if (editor.isActive('heading', {level: 2})) block = '2';
  else if (editor.isActive('heading', {level: 3})) block = '3';

  let align = 'left';
  if (editor.isActive({textAlign: 'center'})) align = 'center';
  else if (editor.isActive({textAlign: 'right'})) align = 'right';
  else if (editor.isActive({textAlign: 'justify'})) align = 'justify';

  return {
    bold: editor.isActive('bold'),
    italic: editor.isActive('italic'),
    underline: editor.isActive('underline'),
    strike: editor.isActive('strike'),
    code: editor.isActive('code'),
    block,
    bullet: editor.isActive('bulletList'),
    ordered: editor.isActive('orderedList'),
    quote: editor.isActive('blockquote'),
    codeBlock: editor.isActive('codeBlock'),
    align,
    link: editor.isActive('link'),
    table: editor.isActive('table'),
    canUndo: editor.can().undo(),
    canRedo: editor.can().redo(),
  };
}

const contentSx = (theme: Theme) => ({
  '& .tiptap': {
    minHeight: 280,
    outline: 'none',
    padding: theme.spacing(2),
    '& p.is-editor-empty:first-child::before, & p.is-empty:first-child::before':
      {
        content: 'attr(data-placeholder)',
        float: 'inline-start',
        height: 0,
        color: theme.palette.text.disabled,
        pointerEvents: 'none',
      },
    '& h1, & h2, & h3': {lineHeight: 1.3, margin: '0.6em 0 0.3em'},
    '& p': {margin: '0.4em 0'},
    '& ul, & ol': {paddingInlineStart: theme.spacing(3)},
    '& blockquote': {
      borderInlineStart: `3px solid ${theme.palette.divider}`,
      marginInline: 0,
      paddingInlineStart: theme.spacing(1.5),
      color: theme.palette.text.secondary,
    },
    '& a': {color: theme.palette.primary.main},
    '& code': {
      backgroundColor: theme.palette.action.hover,
      borderRadius: theme.shape.borderRadius,
      padding: '0.1em 0.35em',
      fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
      fontSize: '0.9em',
    },
    '& pre': {
      backgroundColor: theme.palette.action.hover,
      borderRadius: theme.shape.borderRadius,
      padding: theme.spacing(1.5),
      overflow: 'auto',
    },
    '& pre code': {backgroundColor: 'transparent', padding: 0},
    '& hr': {border: 0, borderTop: `1px solid ${theme.palette.divider}`},
    '& img': {maxWidth: '100%', height: 'auto'},
    '& [data-resize-container]': {
      width: 'fit-content',
      maxWidth: '100%',
      margin: '0.6em 0',
    },
    '& [data-resize-wrapper]': {
      width: 'fit-content',
      maxWidth: '100%',
      lineHeight: 0,
    },
    '& [data-resize-wrapper] img': {display: 'block'},
    '& .ProseMirror-selectednode[data-resize-container] [data-resize-wrapper]': {
      outline: `2px solid ${theme.palette.primary.main}`,
      outlineOffset: 2,
    },
    '& [data-resize-handle]': {
      zIndex: 2,
      boxSizing: 'border-box',
      backgroundColor: theme.palette.background.paper,
      border: `2px solid ${theme.palette.primary.main}`,
      borderRadius: '2px',
    },
    '& [data-resize-handle="top-left"], & [data-resize-handle="top-right"], & [data-resize-handle="bottom-left"], & [data-resize-handle="bottom-right"]':
      {
        width: 12,
        height: 12,
      },
    '& [data-resize-handle="top-left"]': {
      cursor: 'nwse-resize',
      transform: 'translate(-50%, -50%)',
    },
    '& [data-resize-handle="top-right"]': {
      cursor: 'nesw-resize',
      transform: 'translate(50%, -50%)',
    },
    '& [data-resize-handle="bottom-left"]': {
      cursor: 'nesw-resize',
      transform: 'translate(-50%, 50%)',
    },
    '& [data-resize-handle="bottom-right"]': {
      cursor: 'nwse-resize',
      transform: 'translate(50%, 50%)',
    },
    '& [data-resize-handle="top"], & [data-resize-handle="bottom"]': {
      height: 8,
      cursor: 'ns-resize',
    },
    '& [data-resize-handle="top"]': {transform: 'translateY(-50%)'},
    '& [data-resize-handle="bottom"]': {transform: 'translateY(50%)'},
    '& [data-resize-handle="left"], & [data-resize-handle="right"]': {
      width: 8,
      cursor: 'ew-resize',
    },
    '& [data-resize-handle="left"]': {transform: 'translateX(-50%)'},
    '& [data-resize-handle="right"]': {transform: 'translateX(50%)'},
    '& table': {
      borderCollapse: 'collapse',
      width: '100%',
      margin: '1rem 0',
      tableLayout: 'fixed',
    },
    '& td, & th': {
      border: `1px solid ${theme.palette.divider}`,
      padding: '6px 8px',
      minWidth: 80,
      verticalAlign: 'top',
      position: 'relative',
    },
    '& th': {
      backgroundColor: theme.palette.action.hover,
      fontWeight: 600,
    },
    '& .selectedCell:after': {
      content: '""',
      position: 'absolute',
      inset: 0,
      backgroundColor: theme.palette.action.selected,
      pointerEvents: 'none',
      zIndex: 2,
    },
    '& .column-resize-handle': {
      position: 'absolute',
      top: 0,
      right: -2,
      bottom: -2,
      width: 4,
      backgroundColor: theme.palette.primary.light,
      pointerEvents: 'none',
    },
    '& .tableWrapper': {overflowX: 'auto'},
  },
});

function ToolButton({
  title,
  active,
  disabled,
  onClick,
  children,
}: {
  title: string;
  active?: boolean;
  disabled?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <Tooltip title={title}>
      <span>
        <IconButton
          size="small"
          aria-label={title}
          aria-pressed={active}
          disabled={disabled}
          onMouseDown={event => event.preventDefault()}
          onClick={onClick}
          sx={{
            borderRadius: 1,
            color: active ? 'primary.main' : 'text.secondary',
            bgcolor: active ? 'action.selected' : 'transparent',
          }}>
          {children}
        </IconButton>
      </span>
    </Tooltip>
  );
}

export default function Editor({
  id,
  name,
  value = '',
  setFieldValue,
  onChange,
  placeholder = '',
  className,
}: Readonly<EditorProps>) {
  const locale = useLocale() as Locale;
  const isRtl = resolveLocale(locale).direction === 'rtl';
  const {data: session} = useSession();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const lastEmittedRef = useRef<string | null>(null);
  const recentEmittedRef = useRef<Set<string>>(new Set());
  const modeRef = useRef<EditorMode>('visual');
  const emitRef = useRef<(html: string) => void>(() => undefined);
  const [mode, setMode] = useState<EditorMode>('visual');
  const [htmlDraft, setHtmlDraft] = useState('');
  const [uploading, setUploading] = useState(false);

  const fieldName = name || id;

  const recordEmitted = (html: string) => {
    lastEmittedRef.current = html;
    const set = recentEmittedRef.current;
    set.add(html);
    if (set.size > 40) {
      const oldest = set.values().next().value;
      if (oldest !== undefined) set.delete(oldest);
    }
  };

  emitRef.current = (html: string) => {
    if (fieldName && setFieldValue) setFieldValue(fieldName, html);
    onChange?.(html);
  };

  const editorProps = useMemo(
    () => ({
      attributes: {
        ...(id ? {id} : {}),
        dir: isRtl ? 'rtl' : 'ltr',
        class: 'tiptap',
      },
    }),
    [id, isRtl],
  );

  const extensions = useMemo(
    () => [
      StarterKit.configure({
        heading: {levels: [1, 2, 3]},
        link: {
          openOnClick: false,
          autolink: true,
          linkOnPaste: true,
        },
      }),
      TextAlign.configure({
        types: ['heading', 'paragraph'],
      }),
      Image.configure({
        resize: {
          enabled: true,
          directions: [
            'top',
            'bottom',
            'left',
            'right',
            'top-left',
            'top-right',
            'bottom-left',
            'bottom-right',
          ],
          minWidth: 48,
          minHeight: 48,
          alwaysPreserveAspectRatio: true,
        },
      }),
      Table.configure({resizable: true}),
      TableRow,
      TableHeader,
      TableCell,
      Placeholder.configure({placeholder}),
    ],
    [placeholder],
  );

  const editor = useEditor(
    {
      immediatelyRender: false,
      content: value || '',
      textDirection: isRtl ? 'rtl' : 'ltr',
      extensions,
      editorProps,
      onUpdate: ({editor: current}) => {
        const html = current.getHTML();
        recordEmitted(html);
        if (modeRef.current !== 'visual') return;
        emitRef.current(html);
      },
    },
  );

  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  useEffect(() => {
    if (!editor) return;

    // Ignore echoes from the editor's own typing (including delayed Formik async validation renders)
    if (
      value === lastEmittedRef.current ||
      recentEmittedRef.current.has(value)
    ) {
      return;
    }

    const currentHtml = editor.getHTML();
    const isEffectivelyBothEmpty = !value && editor.isEmpty;
    if (!isEffectivelyBothEmpty && value !== currentHtml) {
      recentEmittedRef.current.clear();
      lastEmittedRef.current = value;
      editor.commands.setContent(value || '', {emitUpdate: false});
      if (modeRef.current === 'html') {
        setHtmlDraft(value || '');
      }
    }
  }, [editor, value]);

  const toolbar =
    useEditorState({
      editor,
      selector: snapshot =>
        snapshot.editor ? readToolbar(snapshot.editor) : emptyToolbar,
    }) ?? emptyToolbar;

  const run = (command: (current: TiptapEditor) => void) => {
    if (!editor) return;
    command(editor);
  };

  const switchMode = (next: EditorMode) => {
    if (!editor || next === mode) return;
    if (mode === 'html') {
      editor.commands.setContent(htmlDraft, {emitUpdate: false});
      const synced = editor.getHTML();
      recordEmitted(synced);
      emitRef.current(synced);
    }
    if (next === 'html') setHtmlDraft(editor.getHTML());
    setMode(next);
  };

  const askLink = () => {
    if (!editor) return;
    const previous = editor.getAttributes('link').href as string | undefined;
    const url = window.prompt('Link URL', previous || 'https://');
    if (url === null) return;
    if (url === '') {
      editor.chain().focus().extendMarkRange('link').unsetLink().run();
      return;
    }
    editor.chain().focus().extendMarkRange('link').setLink({href: url}).run();
  };

  const askImageUrl = () => {
    if (!editor) return;
    const src = window.prompt('Image URL');
    if (!src) return;
    const alt = window.prompt('Alt text') || '';
    editor.chain().focus().setImage({src, alt}).run();
  };

  const uploadImage = async (file: File) => {
    if (!editor) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const service = new FileStorageService(session?.accessToken ?? '');
      const result = await service.uploadFile(formData, 'Rename');
      const uploadedFile = result.data;
      if (!uploadedFile) {
        window.alert(result.message || 'Failed to upload image');
        return;
      }
      editor
        .chain()
        .focus()
        .setImage({
          src: GetImage(uploadedFile),
          alt: uploadedFile.alt || file.name,
        })
        .run();
    } catch {
      window.alert('Failed to upload image');
    } finally {
      setUploading(false);
    }
  };

  const previewHtml = mode === 'html' ? htmlDraft : (editor?.getHTML() ?? '');

  return (
    <Paper
      variant="outlined"
      className={className}
      dir={isRtl ? 'rtl' : 'ltr'}
      sx={{overflow: 'hidden'}}>
      <Box
        sx={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          gap: 0.25,
          px: 0.5,
          py: 0.5,
          borderBottom: 1,
          borderColor: 'divider',
        }}>
        <TextField
          select
          size="small"
          value={toolbar.block}
          disabled={!editor || mode !== 'visual'}
          onChange={event => {
            const next = event.target.value;
            run(current => {
              const chain = current.chain().focus();
              if (next === 'p') chain.setParagraph().run();
              else
                chain
                  .toggleHeading({level: Number(next) as 1 | 2 | 3})
                  .run();
            });
          }}
          sx={{
            minWidth: 128,
            mr: 0.5,
            '& .MuiInputBase-root': {height: 32},
          }}>
          <MenuItem value="p">Paragraph</MenuItem>
          <MenuItem value="1">Heading 1</MenuItem>
          <MenuItem value="2">Heading 2</MenuItem>
          <MenuItem value="3">Heading 3</MenuItem>
        </TextField>
        <ToolButton
          title="Bold"
          active={toolbar.bold}
          disabled={!editor || mode !== 'visual'}
          onClick={() => run(current => current.chain().focus().toggleBold().run())}>
          <FormatBold fontSize="small" />
        </ToolButton>
        <ToolButton
          title="Italic"
          active={toolbar.italic}
          disabled={!editor || mode !== 'visual'}
          onClick={() =>
            run(current => current.chain().focus().toggleItalic().run())
          }>
          <FormatItalic fontSize="small" />
        </ToolButton>
        <ToolButton
          title="Underline"
          active={toolbar.underline}
          disabled={!editor || mode !== 'visual'}
          onClick={() =>
            run(current => current.chain().focus().toggleUnderline().run())
          }>
          <FormatUnderlined fontSize="small" />
        </ToolButton>
        <ToolButton
          title="Strikethrough"
          active={toolbar.strike}
          disabled={!editor || mode !== 'visual'}
          onClick={() =>
            run(current => current.chain().focus().toggleStrike().run())
          }>
          <StrikethroughS fontSize="small" />
        </ToolButton>
        <ToolButton
          title="Inline code"
          active={toolbar.code}
          disabled={!editor || mode !== 'visual'}
          onClick={() => run(current => current.chain().focus().toggleCode().run())}>
          <Code fontSize="small" />
        </ToolButton>
        <Divider orientation="vertical" flexItem sx={{mx: 0.5}} />
        <ToolButton
          title="Bulleted list"
          active={toolbar.bullet}
          disabled={!editor || mode !== 'visual'}
          onClick={() =>
            run(current => current.chain().focus().toggleBulletList().run())
          }>
          <FormatListBulleted fontSize="small" />
        </ToolButton>
        <ToolButton
          title="Numbered list"
          active={toolbar.ordered}
          disabled={!editor || mode !== 'visual'}
          onClick={() =>
            run(current => current.chain().focus().toggleOrderedList().run())
          }>
          <FormatListNumbered fontSize="small" />
        </ToolButton>
        <ToolButton
          title="Decrease indent"
          disabled={!editor || mode !== 'visual'}
          onClick={() =>
            run(current =>
              current.chain().focus().liftListItem('listItem').run(),
            )
          }>
          <FormatIndentDecrease fontSize="small" />
        </ToolButton>
        <ToolButton
          title="Increase indent"
          disabled={!editor || mode !== 'visual'}
          onClick={() =>
            run(current =>
              current.chain().focus().sinkListItem('listItem').run(),
            )
          }>
          <FormatIndentIncrease fontSize="small" />
        </ToolButton>
        <ToolButton
          title="Quote"
          active={toolbar.quote}
          disabled={!editor || mode !== 'visual'}
          onClick={() =>
            run(current => current.chain().focus().toggleBlockquote().run())
          }>
          <FormatQuote fontSize="small" />
        </ToolButton>
        <ToolButton
          title="Code block"
          active={toolbar.codeBlock}
          disabled={!editor || mode !== 'visual'}
          onClick={() =>
            run(current => current.chain().focus().toggleCodeBlock().run())
          }>
          <IntegrationInstructions fontSize="small" />
        </ToolButton>
        <Divider orientation="vertical" flexItem sx={{mx: 0.5}} />
        <ToolButton
          title="Align left"
          active={toolbar.align === 'left'}
          disabled={!editor || mode !== 'visual'}
          onClick={() =>
            run(current => current.chain().focus().setTextAlign('left').run())
          }>
          <FormatAlignLeft fontSize="small" />
        </ToolButton>
        <ToolButton
          title="Align center"
          active={toolbar.align === 'center'}
          disabled={!editor || mode !== 'visual'}
          onClick={() =>
            run(current => current.chain().focus().setTextAlign('center').run())
          }>
          <FormatAlignCenter fontSize="small" />
        </ToolButton>
        <ToolButton
          title="Align right"
          active={toolbar.align === 'right'}
          disabled={!editor || mode !== 'visual'}
          onClick={() =>
            run(current => current.chain().focus().setTextAlign('right').run())
          }>
          <FormatAlignRight fontSize="small" />
        </ToolButton>
        <ToolButton
          title="Justify"
          active={toolbar.align === 'justify'}
          disabled={!editor || mode !== 'visual'}
          onClick={() =>
            run(current =>
              current.chain().focus().setTextAlign('justify').run(),
            )
          }>
          <FormatAlignJustify fontSize="small" />
        </ToolButton>
        <Divider orientation="vertical" flexItem sx={{mx: 0.5}} />
        <ToolButton
          title="Link"
          active={toolbar.link}
          disabled={!editor || mode !== 'visual'}
          onClick={askLink}>
          <LinkIcon fontSize="small" />
        </ToolButton>
        <ToolButton
          title="Remove link"
          disabled={!editor || mode !== 'visual' || !toolbar.link}
          onClick={() =>
            run(current =>
              current.chain().focus().extendMarkRange('link').unsetLink().run(),
            )
          }>
          <LinkOff fontSize="small" />
        </ToolButton>
        <ToolButton
          title="Horizontal rule"
          disabled={!editor || mode !== 'visual'}
          onClick={() =>
            run(current => current.chain().focus().setHorizontalRule().run())
          }>
          <HorizontalRule fontSize="small" />
        </ToolButton>
        <ToolButton
          title="Upload image"
          disabled={!editor || mode !== 'visual' || uploading}
          onClick={() => fileInputRef.current?.click()}>
          <ImageIcon fontSize="small" />
        </ToolButton>
        <ToolButton
          title="Image from URL"
          disabled={!editor || mode !== 'visual'}
          onClick={askImageUrl}>
          <AddPhotoAlternate fontSize="small" />
        </ToolButton>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          hidden
          onChange={event => {
            const file = event.target.files?.[0];
            event.target.value = '';
            if (file) void uploadImage(file);
          }}
        />
        <ToolButton
          title="Insert table"
          disabled={!editor || mode !== 'visual'}
          onClick={() =>
            run(current =>
              current
                .chain()
                .focus()
                .insertTable({rows: 3, cols: 3, withHeaderRow: true})
                .run(),
            )
          }>
          <TableChart fontSize="small" />
        </ToolButton>
        {toolbar.table && mode === 'visual' ? (
          <>
            <ToolButton
              title="Add row"
              onClick={() =>
                run(current => current.chain().focus().addRowAfter().run())
              }>
              <span style={{fontSize: 11, fontWeight: 700}}>Row+</span>
            </ToolButton>
            <ToolButton
              title="Add column"
              onClick={() =>
                run(current => current.chain().focus().addColumnAfter().run())
              }>
              <span style={{fontSize: 11, fontWeight: 700}}>Col+</span>
            </ToolButton>
            <ToolButton
              title="Delete row"
              onClick={() =>
                run(current => current.chain().focus().deleteRow().run())
              }>
              <span style={{fontSize: 11, fontWeight: 700}}>Row−</span>
            </ToolButton>
            <ToolButton
              title="Delete column"
              onClick={() =>
                run(current => current.chain().focus().deleteColumn().run())
              }>
              <span style={{fontSize: 11, fontWeight: 700}}>Col−</span>
            </ToolButton>
            <ToolButton
              title="Delete table"
              onClick={() =>
                run(current => current.chain().focus().deleteTable().run())
              }>
              <span style={{fontSize: 11, fontWeight: 700}}>Del</span>
            </ToolButton>
          </>
        ) : null}
        <Divider orientation="vertical" flexItem sx={{mx: 0.5}} />
        <ToolButton
          title="Undo"
          disabled={!editor || mode !== 'visual' || !toolbar.canUndo}
          onClick={() => run(current => current.chain().focus().undo().run())}>
          <Undo fontSize="small" />
        </ToolButton>
        <ToolButton
          title="Redo"
          disabled={!editor || mode !== 'visual' || !toolbar.canRedo}
          onClick={() => run(current => current.chain().focus().redo().run())}>
          <Redo fontSize="small" />
        </ToolButton>
        <Box sx={{flex: 1}} />
        <ToggleButtonGroup
          exclusive
          size="small"
          value={mode}
          onChange={(_, next: EditorMode | null) => {
            if (next) switchMode(next);
          }}>
          <ToggleButton value="visual" aria-label="Visual">
            Visual
          </ToggleButton>
          <ToggleButton value="html" aria-label="HTML">
            HTML
          </ToggleButton>
          <ToggleButton value="preview" aria-label="Preview">
            <Visibility fontSize="small" />
          </ToggleButton>
        </ToggleButtonGroup>
      </Box>

      <Box
        sx={[
          {display: mode === 'visual' ? 'block' : 'none'},
          contentSx,
        ]}>
        <EditorContent editor={editor} />
      </Box>
      {mode === 'html' ? (
        <TextField
          value={htmlDraft}
          onChange={event => {
            const next = event.target.value;
            setHtmlDraft(next);
            recordEmitted(next);
            emitRef.current(next);
          }}
          multiline
          minRows={12}
          fullWidth
          spellCheck={false}
          sx={{
            '& .MuiOutlinedInput-notchedOutline': {border: 0},
            '& textarea': {
              fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
              fontSize: 13,
              minHeight: 280,
            },
          }}
        />
      ) : null}
      {mode === 'preview' ? (
        <Box sx={contentSx}>
          <Box className="tiptap" dangerouslySetInnerHTML={{__html: previewHtml}} />
        </Box>
      ) : null}
    </Paper>
  );
}

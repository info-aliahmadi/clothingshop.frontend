'use client';

import dynamic from 'next/dynamic';
import {useCallback, useEffect, useMemo, useRef} from 'react';
import {Box, CircularProgress, Paper} from '@mui/material';
import {useLocale} from 'next-intl';
import {resolveLocale} from '@root/utils/resolver';
import {Locale} from '@root/locales/Language';
import 'react-quill-new/dist/quill.snow.css';

const ReactQuill = dynamic(() => import('react-quill-new'), {
  ssr: false,
  loading: () => (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: 120,
      }}
    >
      <CircularProgress size={22} />
    </Box>
  ),
});

type MinimalEditorProps = {
  id?: string;
  name?: string;
  value?: string;
  setFieldValue?: (field: string, value: string) => void;
  onChange?: (value: string) => void;
  placeholder?: string;
  minHeight?: number;
};

type QuillInstance = {
  getEditor: () => {
    format: (name: string, value: string) => void;
  };
};

/**
 * Lightweight Quill-based editor for conversation replies (no Lexical).
 * Toolbar: bold, italic, underline, lists, link, RTL toggle, clear.
 * Defaults to RTL when the app locale is Persian/Arabic.
 */
export default function MinimalEditor({
  id,
  name,
  value = '',
  setFieldValue,
  onChange,
  placeholder = '',
  minHeight = 100,
}: Readonly<MinimalEditorProps>) {
  const fieldName = name || id;
  const locale = useLocale() as Locale;
  const isRtl = resolveLocale(locale).direction === 'rtl';
  const quillRef = useRef<QuillInstance | null>(null);

  const modules = useMemo(
    () => ({
      toolbar: [
        ['bold', 'italic', 'underline'],
        [{list: 'ordered'}, {list: 'bullet'}],
        ['link'],
        [{direction: 'rtl'}],
        ['clean'],
      ],
    }),
    [],
  );

  // Quill 2: "bullet" is a list *value*, not a registered format name
  const formats = useMemo(
    () => [
      'bold',
      'italic',
      'underline',
      'list',
      'link',
      'direction',
      'align',
    ],
    [],
  );

  const handleChange = useCallback(
    (html: string) => {
      if (fieldName && setFieldValue) {
        setFieldValue(fieldName, html);
      }
      onChange?.(html);
    },
    [fieldName, onChange, setFieldValue],
  );

  // Apply locale direction once Quill is mounted
  useEffect(() => {
    const timer = window.setTimeout(() => {
      const editor = quillRef.current?.getEditor?.();
      if (!editor) return;
      if (isRtl) {
        editor.format('direction', 'rtl');
        editor.format('align', 'right');
      } else {
        editor.format('direction', 'ltr');
        editor.format('align', 'left');
      }
    }, 50);
    return () => window.clearTimeout(timer);
  }, [isRtl]);

  return (
    <Paper
      variant="outlined"
      dir={isRtl ? 'rtl' : 'ltr'}
      sx={(theme) => {
        const isDark = theme.palette.mode === 'dark';
        const icon = theme.palette.text.secondary;
        const iconActive = theme.palette.text.primary;
        const fontFamily = theme.typography.fontFamily;
        return {
          overflow: 'hidden',
          bgcolor: 'background.paper',
          fontFamily,
          // Quill snow defaults to Helvetica — match dashboard typography
          '& .ql-toolbar.ql-snow': {
            border: 'none',
            borderBottom: '1px solid',
            borderColor: 'divider',
            bgcolor: isDark ? 'action.hover' : 'transparent',
            px: 1,
            direction: 'ltr',
            fontFamily,
          },
          '& .ql-container.ql-snow': {
            border: 'none',
            fontSize: '0.875rem',
            bgcolor: 'background.paper',
            color: 'text.primary',
            fontFamily,
          },
          '& .ql-editor': {
            minHeight,
            maxHeight: 220,
            overflowY: 'auto',
            direction: isRtl ? 'rtl' : 'ltr',
            textAlign: isRtl ? 'right' : 'left',
            color: 'text.primary',
            fontFamily,
          },
          '& .ql-editor.ql-blank::before': {
            fontStyle: 'normal',
            fontFamily,
            color: theme.palette.text.disabled,
            right: isRtl ? 15 : 'auto',
            left: isRtl ? 'auto' : 15,
          },
          '& .ql-snow .ql-stroke': {
            stroke: icon,
          },
          '& .ql-snow .ql-fill': {
            fill: icon,
          },
          '& .ql-snow .ql-picker': {
            color: icon,
          },
          '& .ql-snow .ql-picker-options': {
            bgcolor: 'background.paper',
            borderColor: 'divider',
          },
          '& .ql-snow.ql-toolbar button:hover .ql-stroke, & .ql-snow .ql-toolbar button:hover .ql-stroke, & .ql-snow.ql-toolbar button.ql-active .ql-stroke, & .ql-snow .ql-toolbar button.ql-active .ql-stroke':
            {
              stroke: iconActive,
            },
          '& .ql-snow.ql-toolbar button:hover .ql-fill, & .ql-snow .ql-toolbar button:hover .ql-fill, & .ql-snow.ql-toolbar button.ql-active .ql-fill, & .ql-snow .ql-toolbar button.ql-active .ql-fill':
            {
              fill: iconActive,
            },
          '& .ql-snow.ql-toolbar button:hover, & .ql-snow .ql-toolbar button:hover, & .ql-snow.ql-toolbar button.ql-active, & .ql-snow .ql-toolbar button.ql-active':
            {
              bgcolor: isDark ? 'action.selected' : 'action.hover',
            },
          '& .ql-snow a': {
            color: 'primary.main',
          },
        };
      }}
    >
      <ReactQuill
        // @ts-expect-error dynamic ref typing
        ref={quillRef}
        theme="snow"
        value={value}
        onChange={handleChange}
        modules={modules}
        formats={formats}
        placeholder={placeholder}
      />
    </Paper>
  );
}

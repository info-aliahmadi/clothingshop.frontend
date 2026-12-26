'use client';

import TextField from '@mui/material/TextField';
import Autocomplete from '@mui/material/Autocomplete';
import {useEffect, useState, type FocusEvent} from 'react';
import {FormControl, FormHelperText, IconButton, InputAdornment, Stack} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import {useTranslations} from 'next-intl';
import TagsService from '@dashboard/(cms)/_service/TagsService';
import {useSession} from 'next-auth/react';

type SelectTagProps = Readonly<{
  /** Controlled selected tag titles (Formik values.tags) */
  value?: string[];
  /** @deprecated use value */
  defaultValues?: string[];
  id?: string;
  name?: string;
  setFieldValue?: (field: string, value: string[]) => void;
  onChange?: (tags: string[]) => void;
  error?: boolean;
  disabled?: boolean;
}>;

export default function SelectTag({
  value,
  defaultValues,
  id = 'tags',
  name,
  setFieldValue,
  onChange,
  error,
  disabled = false,
}: SelectTagProps) {
  const t = useTranslations('');
  const fieldName = name || id || 'tags';
  const {data: session} = useSession();
  const jwt = session?.accessToken;
  const tagService = new TagsService(jwt ?? '');

  const [loading, setLoading] = useState(true);
  const [options, setOptions] = useState<string[]>([]);
  const [inputValue, setInputValue] = useState('');

  const selected = Array.isArray(value)
    ? value
    : Array.isArray(defaultValues)
      ? defaultValues
      : [];

  useEffect(() => {
    let cancelled = false;
    tagService
      .getTagListForSelect()
      .then((result) => {
        if (cancelled) return;
        setOptions(result.data?.map((x) => x.title).filter(Boolean) ?? []);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const commit = (next: string[]) => {
    const cleaned = next
      .map((x) => (typeof x === 'string' ? x.trim() : String(x)))
      .filter(Boolean);
    setFieldValue?.(fieldName, cleaned);
    onChange?.(cleaned);
  };

  const addInputTag = () => {
    const tag = inputValue.trim();
    if (!tag) return;

    const exists = selected.some((x) => x.toLowerCase() === tag.toLowerCase());
    if (!exists) {
      commit([...selected, tag]);
    }
    setInputValue('');
  };

  return (
    <Stack spacing={0.5} sx={{width: '100%'}}>
      {!disabled && (
        <FormHelperText sx={{mx: 0, mt: 0}}>
          {t('fields.tag.selectHint')}
        </FormHelperText>
      )}
      <FormControl error={error} fullWidth>
        <Autocomplete
          id={id}
          disabled={disabled}
          multiple
          freeSolo
          disableCloseOnSelect
          size="small"
          value={selected}
          options={options}
          loading={loading}
          inputValue={inputValue}
          onInputChange={(_event, newInputValue) => setInputValue(newInputValue)}
          getOptionLabel={(option) => option}
          isOptionEqualToValue={(option, val) => option === val}
          onChange={(_e, newValue) => commit(newValue as string[])}
          renderInput={(params) => (
            <TextField
              {...params}
              variant="outlined"
              size="small"
              name={fieldName}
              placeholder={t('fields.tag.selectPlaceholder')}
              slotProps={{
                ...params.slotProps,
                input: {
                  ...params.slotProps.input,
                  endAdornment: (
                    <>
                      {!disabled && (
                        <InputAdornment position="end">
                          <IconButton
                            edge="end"
                            size="small"
                            aria-label={t('buttons.add')}
                            title={t('buttons.add')}
                            disabled={!inputValue.trim()}
                            onMouseDown={(event) => event.preventDefault()}
                            onClick={addInputTag}
                          >
                            <AddIcon fontSize="small" />
                          </IconButton>
                        </InputAdornment>
                      )}
                      {params.slotProps.input.endAdornment}
                    </>
                  ),
                },
                htmlInput: {
                  ...params.slotProps.htmlInput,
                  enterKeyHint: 'done',
                  onBlur: (event: FocusEvent<HTMLInputElement>) => {
                    params.slotProps.htmlInput.onBlur?.(event);
                    addInputTag();
                  },
                },
              }}
            />
          )}
        />
      </FormControl>
    </Stack>
  );
}

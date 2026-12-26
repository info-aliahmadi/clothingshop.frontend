'use client';

import * as React from 'react';
import { useEffect, useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import {
  Autocomplete,
  Box,
  Checkbox,
  CircularProgress,
  FormControl,
  FormHelperText,
  Stack,
  TextField,
} from '@mui/material';
import TopicsService from '@dashboard/(cms)/_service/TopicService';
import TopicModel from '@dashboard/(cms)/_types/Topic/TopicModel';
import { useSession } from 'next-auth/react';

export type SelectTopicOption = {
  id: number;
  title: string;
};

export type SelectTopicProps = Readonly<{
  /** Controlled array of topic IDs (e.g. Formik values.topicsIds) */
  value?: number[];
  /** Initial/fallback array of topic IDs */
  defaultValues?: number[];
  id?: string;
  name?: string;
  label?: string;
  placeholder?: string;
  setFieldValue?: (field: string, value: number[]) => void;
  onChange?: (topicIds: number[]) => void;
  error?: boolean;
  disabled?: boolean;
  helperText?: React.ReactNode;
}>;

export default function SelectTopic({
  value,
  defaultValues,
  id = 'topicsIds',
  name,
  label,
  placeholder,
  setFieldValue,
  onChange,
  error = false,
  disabled = false,
  helperText,
}: SelectTopicProps) {
  const t = useTranslations('');
  const fieldName = name || id || 'topicsIds';
  const { data: session } = useSession();
  const jwt = session?.accessToken;

  const [loading, setLoading] = useState(true);
  const [options, setOptions] = useState<SelectTopicOption[]>([]);

  useEffect(() => {
    let cancelled = false;
    const topicService = new TopicsService(jwt ?? '');

    topicService
      .getTopicListForSelect()
      .then((result) => {
        if (cancelled) return;
        const list = (result.data ?? []).map((x: TopicModel) => ({
          id: x.id,
          title: x.title || '',
        }));
        setOptions(list);
      })
      .catch(() => {
        if (!cancelled) setOptions([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [jwt]);

  const rawIds = Array.isArray(value)
    ? value
    : Array.isArray(defaultValues)
      ? defaultValues
      : [];

  const selectedOptions = useMemo(() => {
    if (rawIds.length === 0) return [];

    const found: SelectTopicOption[] = [];
    const missingIds: number[] = [];

    for (const rawId of rawIds) {
      const match = options.find((opt) => opt.id === rawId);
      if (match) {
        found.push(match);
      } else {
        missingIds.push(rawId);
      }
    }

    if (missingIds.length > 0 && loading) {
      for (const mId of missingIds) {
        found.push({ id: mId, title: `#${mId}` });
      }
    }

    return found;
  }, [rawIds, options, loading]);

  const commit = (next: SelectTopicOption[]) => {
    const nextIds = next.map((x) => x.id);
    if (setFieldValue) {
      setFieldValue(fieldName, nextIds);
    }
    onChange?.(nextIds);
  };

  const resolvedLabel = label ?? t('fields.article.topicsIds');
  const resolvedPlaceholder = placeholder ?? '';

  return (
    <Stack spacing={0.5} sx={{ width: '100%' }}>
      <FormControl error={error} fullWidth disabled={disabled}>
        <Autocomplete
          id={id}
          multiple
          disabled={disabled}
          disableCloseOnSelect
          size="small"
          loading={loading}
          options={options}
          value={selectedOptions}
          isOptionEqualToValue={(option: SelectTopicOption, val: SelectTopicOption) =>
            option.id === val.id
          }
          getOptionLabel={(option: SelectTopicOption) => option.title.trim()}
          onChange={(_event, next) => commit(next as SelectTopicOption[])}
          renderOption={(props, option: SelectTopicOption, { selected }) => {
            const { key, ...optionProps } = props;
            return (
              <Box
                component="li"
                key={key}
                {...optionProps}
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  py: 0.5,
                  px: 1,
                }}
              >
                <Checkbox
                  size="small"
                  checked={selected}
                  sx={{ mr: 1, p: 0.5 }}
                />
                <span
                  style={{
                    whiteSpace: 'pre-wrap',
                    fontSize: '0.875rem',
                  }}
                >
                  {option.title}
                </span>
              </Box>
            );
          }}
          renderInput={(params) => (
            <TextField
              {...params}
              name={fieldName}
              label={resolvedLabel}
              placeholder={selectedOptions.length === 0 ? resolvedPlaceholder : ''}
              error={error}
              slotProps={{
                ...params.slotProps,
                input: {
                  ...params.slotProps.input,
                  endAdornment: (
                    <>
                      {loading ? (
                        <CircularProgress color="inherit" size={16} sx={{ mr: 1 }} />
                      ) : null}
                      {params.slotProps.input.endAdornment}
                    </>
                  ),
                },
              }}
            />
          )}
        />
        {helperText ? (
          <FormHelperText error={error}>{helperText}</FormHelperText>
        ) : null}
      </FormControl>
    </Stack>
  );
}

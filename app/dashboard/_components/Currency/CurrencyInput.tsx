import {useShopSettings} from '@root/app/ShopSettingsProvider';
import React, {useState, useCallback} from 'react';
import {
  TextField,
  TextFieldProps,
  InputAdornment,
  Typography,
} from '@mui/material';
import CurrencyTypes from '@root/app/types/enums/CurrencyTypes';
import { GetCurrencySymbol } from '@root/utils/CurrencyViewer';

// Group the integer string only, preserving a trailing decimal point and typed zeros.
function groupAmount(raw:string) {
  const [whole, fraction] = raw.split('.');
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return fraction === undefined ? grouped : grouped + '.' + fraction.slice(0, 2);
}

interface CurrencyInputProps extends Omit<
  TextFieldProps,
  'onChange' | 'value'
> {
  value?: string | number;
  onChange?: (value: number) => void;
  error?: boolean;
  currencyType?: CurrencyTypes;
}

const CurrencyInput = React.forwardRef<HTMLInputElement, CurrencyInputProps>(
  (
    {
      value: propValue = '',
      onChange,
      error = false,
      currencyType: suppliedCurrency,
      ...other
    },
    ref,
  ) => {
  const {currencyType: shopCurrency} = useShopSettings();
  const currencyType = suppliedCurrency ?? shopCurrency;
    const [internalValue, setInternalValue] = useState('');
    const [isFocused, setIsFocused] = useState(false);

    const shouldAllowDecimals =
      currencyType === CurrencyTypes.Dollar ||
      currencyType === CurrencyTypes.Euro;

    const handleChange = useCallback(
      (event: React.ChangeEvent<HTMLInputElement>) => {
        const inputValue = event.target.value;
        // Accept Persian and Arabic keyboards while emitting numeric values to forms.
        const rawValue = inputValue.replace(/[۰-۹٠-٩]/g, digit => String(digit.charCodeAt(0) & 15))
          .replace(/[,٬]/g, '').replace('٫', '.');
        const numberRegex = shouldAllowDecimals ? /^\d*\.?\d{0,2}$/ : /^\d*$/;

        if (rawValue === '' || numberRegex.test(rawValue)) {
          // Track the caret by digits, so adding a separator doesn't move it to the end.
          const input = event.target;
          const before = inputValue.slice(0, input.selectionStart ?? inputValue.length).replace(/[,٬]/g, '');
          const formatted = groupAmount(rawValue);
          let caret = 0;
          for (let count = 0; count < before.length && caret < formatted.length; ) {
            if (formatted[caret++] !== ',') count++;
          }
          input.value = formatted;
          input.setSelectionRange(caret, caret);
          setInternalValue(rawValue);
          onChange?.(parseFloat(rawValue) || 0);
        }
      },
      [onChange, shouldAllowDecimals],
    );

    const handleFocus = useCallback(
      (event: React.FocusEvent<HTMLInputElement>) => {
        setIsFocused(true);
        other.onFocus?.(event);
      },
      [other.onFocus],
    );

    const handleBlur = useCallback(
      (event: React.FocusEvent<HTMLInputElement>) => {
        setIsFocused(false);
        other.onBlur?.(event);
      },
      [other.onBlur],
    );

    const currencySymbol = useCallback(() => {
      return GetCurrencySymbol(currencyType);
    }, [currencyType]);

    // Sync with external value changes when not focused
    React.useEffect(() => {
      if (!isFocused) {
        const externalValue =
          typeof propValue === 'number' ? propValue.toString() : propValue;
        setInternalValue(externalValue || '');
      }
    }, [propValue, isFocused]);

    return (
      <TextField
        {...other}
        type="text"
        value={groupAmount(internalValue)}
        onKeyDown={event=>{
          other.onKeyDown?.(event);
          const input = event.target;
          if (event.defaultPrevented || !(input instanceof HTMLInputElement)) return;
          const pos = input.selectionStart;
          if (pos == null || pos !== input.selectionEnd) return;
          // Include adjacent grouping marks when removing a digit.
          if (event.key === 'Backspace' && input.value[pos-1] === ',')
            input.setSelectionRange(pos-2,pos);
          if (event.key === 'Delete' && input.value[pos] === ',')
            input.setSelectionRange(pos,pos+2);
        }}
        error={error}
        onChange={handleChange}
        onFocus={handleFocus}
        onBlur={handleBlur}
        inputRef={ref}
        slotProps={{
          input: {
            startAdornment:
              currencyType !== CurrencyTypes.None ? (
                <InputAdornment position="start">
                  <Typography
                    variant="caption"
                    color="textSecondary"
                    sx={{fontSize: 12, m: 0}}>
                    {currencySymbol()}
                  </Typography>
                </InputAdornment>
              ) : undefined,
            inputProps: {
              inputMode: shouldAllowDecimals ? 'decimal' : 'numeric',
              dir: 'ltr',
              style: {textAlign: 'center'},
            },
          },
        }}
        inputMode={shouldAllowDecimals ? 'decimal' : 'numeric'}
        sx={{
          '& .MuiOutlinedInput-root': {
            paddingLeft: 1,
            paddingRight: 1,
          },
          ...other.sx,
        }}
      />
    );
  },
);

CurrencyInput.displayName = 'CurrencyInput';

export default CurrencyInput;

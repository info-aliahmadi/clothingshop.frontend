import { DateTimePicker, DatePicker, PickersActionBarAction } from '@mui/x-date-pickers';
import moment from 'moment-jalaali';
import { useLocale } from 'next-intl';
import useMediaQuery from '@mui/material/useMediaQuery';
import { Locale } from '@root/locales/Language';

interface DateTimeInputProps {
  name: string;
  label?: string;
  setFieldValue: (field: string, value: any) => void;
  defaultValue?: string | Date;
  error?: boolean;
  showTime?: boolean;
}

const sharedSx = {
  width: '100%',
  '& .MuiPickersSectionList-root': {
    padding: '10.5px 0',
    borderRadius: '7px',
  },
  '& .MuiPickersInputBase-root': {
    borderRadius: '8px',
  },
};

export default function DateTimeInput({
  name,
  label,
  setFieldValue,
  defaultValue,
  error,
  showTime = true,
}: Readonly<DateTimeInputProps>) {
  const currentLanguage = useLocale() as Locale;
  // Match MUI DatePicker's default desktopModeMediaQuery so touch devices get mobile dialog UX.
  const isDesktop = useMediaQuery('(pointer: fine)', { defaultMatches: true, noSsr: true });

  const desktopActions: PickersActionBarAction[] = ['clear', 'today'];
  const mobileDateActions: PickersActionBarAction[] = ['clear', 'today', 'cancel', 'accept'];
  const mobileDateTimeActions: PickersActionBarAction[] = ['clear', 'today', 'cancel', 'nextOrAccept'];

  const commonSlotProps = {
    // On touch devices the section field is hard to edit; open the picker instead.
    field: { readOnly: !isDesktop },
    textField: { fullWidth: true },
  };

  return showTime ? (
    <DateTimePicker
      sx={sharedSx}
      className={error === true ? 'date-error' : ''}
      name={name}
      format={currentLanguage === 'fa' ? 'jYYYY/jMM/jDD HH:mm' : 'YYYY/MM/DD HH:mm'}
      label={label}
      value={defaultValue ? moment(defaultValue) : null}
      onChange={(value: moment.Moment | null) => {
        setFieldValue(name, value);
        return value;
      }}
      slotProps={{
        ...commonSlotProps,
        actionBar: {
          actions: isDesktop ? desktopActions : mobileDateTimeActions,
        },
      }}
    />
  ) : (
    <DatePicker
      sx={sharedSx}
      className={error === true ? 'date-error' : ''}
      name={name}
      label={label}
      format={currentLanguage === 'fa' ? 'jYYYY/jMM/jDD' : 'YYYY/MM/DD'}
      value={defaultValue ? moment(defaultValue) : null}
      closeOnSelect
      onChange={(value: moment.Moment | null) => {
        const selectedDate = value ? moment(value) : '';
        setFieldValue(name, selectedDate);
        return selectedDate;
      }}
      slotProps={{
        ...commonSlotProps,
        actionBar: {
          actions: isDesktop ? desktopActions : mobileDateActions,
        },
      }}
    />
  );
}

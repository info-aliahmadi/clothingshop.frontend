import {useAttributeTypes} from '@root/app/types/useAttributeTypes';
import React from 'react';
import { FormControl, InputLabel, Select, MenuItem } from '@mui/material';

import AttributeTypes from '@root/app/types/enums/AttributeType';

interface SelectAttributeTypeProps {
  defaultValue?: AttributeTypes | null;
  name: string;
  setFieldValue: (field: string, value: any, shouldValidate?: boolean) => void;
  error: boolean;
  label: string;
  disabled?: boolean;
  showNoneOption?: boolean;
}

const SelectAttributeType: React.FC<SelectAttributeTypeProps> = ({
  defaultValue,
  name,
  setFieldValue,
  error,
  label,
  disabled = false,
  showNoneOption = false,
}) => {

  const {types, label: typeLabel} = useAttributeTypes();
  const ids = types.filter(type => type.isEnabled || type.id === defaultValue).map(type => type.id);

  return (
    <FormControl error={error} key={name} fullWidth>
      <InputLabel id={`${name}-label`}>{label}</InputLabel>
      <Select
        labelId={name + '-label'}
        label={label}
        disabled={disabled}
        value={defaultValue != null && ids.includes(defaultValue) ? defaultValue : ''}
        onChange={event => setFieldValue(name, String(event.target.value) === '' ? null : Number(event.target.value))}
      >
        {showNoneOption && <MenuItem value="">—</MenuItem>}
        {ids.map(id => <MenuItem key={id} value={id}>{typeLabel(id)}</MenuItem>)}
      </Select>
    </FormControl>
  );
};

export default SelectAttributeType;

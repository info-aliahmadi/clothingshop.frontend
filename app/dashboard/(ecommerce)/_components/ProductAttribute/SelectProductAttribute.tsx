import {useEffect, useMemo, useState} from 'react';
import {
  Box,
  Chip,
  FormControl,
  InputLabel,
  ListSubheader,
  MenuItem,
  OutlinedInput,
  Select,
  Theme,
  useTheme,
} from '@mui/material';
import {useSession} from 'next-auth/react';
import {useTranslations} from 'next-intl';
import ProductAttributeService from '@dashboard/(ecommerce)/_service/ProductAttributeService';
import ProductAttributeModel from '@dashboard/(ecommerce)/_types/Product/ProductAttributeModel';
import AttributeType from '@root/app/types/enums/AttributeType';

interface SelectProductAttributeProps {
  defaultValues: any;
  id: string;
  name: string;
  label: string;
  onChange?: (event: React.ChangeEvent<{value: unknown}>, options: any[]) => void;
  setFieldValue?: (field: string, value: any) => void;
  error: boolean;
  disabled: boolean;
}

const ITEM_HEIGHT = 48;
const ITEM_PADDING_TOP = 8;

const attributeTypeNameMap: Record<AttributeType, string> = {
  [AttributeType.Color]: 'Color',
  [AttributeType.Size]: 'Size',
  [AttributeType.Weight]: 'Weight',
  [AttributeType.Length]: 'Length',
  [AttributeType.Width]: 'Width',
  [AttributeType.Height]: 'Height',
  [AttributeType.Material]: 'Material',
  [AttributeType.Style]: 'Style',
  [AttributeType.Pattern]: 'Pattern',
  [AttributeType.Brand]: 'Brand',
  [AttributeType.Model]: 'Model',
  [AttributeType.AgeRange]: 'AgeRange',
  [AttributeType.Occasion]: 'Occasion',
  [AttributeType.Gender]: 'Gender',
  [AttributeType.FitAndCare]: 'FitAndCare',
};

export default function SelectProductAttribute({
  defaultValues,
  id,
  name,
  label,
  onChange,
  setFieldValue,
  error,
  disabled,
}: Readonly<SelectProductAttributeProps>) {
  const theme = useTheme();
  const t = useTranslations('fields.productAttribute.attributeTypes');
  const {data: session} = useSession();
  const jwt = session?.accessToken;

  const productAttributeService = new ProductAttributeService(jwt ?? '');

  const [options, setOptions] = useState<ProductAttributeModel[]>([]);
  const [values, setValues] = useState<any[]>([]);

  useEffect(() => {
    productAttributeService.getProductAttributeListForSelect().then((result) => {
      if (result.succeeded && result.data) {
        setOptions(result.data);
      }
    });
  }, []);

  useEffect(() => {
    setValues(defaultValues ?? []);
  }, [JSON.stringify(defaultValues)]);

  const groupedOptions = useMemo(() => {
    const groups = new Map<AttributeType, ProductAttributeModel[]>();

    options.forEach((option) => {
      const type = option.attributeType;
      if (!groups.has(type)) {
        groups.set(type, []);
      }
      groups.get(type)!.push(option);
    });

    return Array.from(groups.entries()).sort(([a], [b]) => a - b);
  }, [options]);

  const getAttributeTypeLabel = (type: AttributeType) => {
    const key = attributeTypeNameMap[type];
    return key ? t(key) : `Unknown Type (${type})`;
  };

  const getStyles = (value: string, selectedValues: string[], currentTheme: Theme): React.CSSProperties => {
    return {
      fontWeight:
        selectedValues.indexOf(value) === -1
          ? currentTheme.typography.fontWeightRegular
          : currentTheme.typography.fontWeightMedium,
    };
  };

  const handleChange = (event: any) => {
    if (onChange) {
      onChange(event, options);
    } else {
      if (setFieldValue) {
        setFieldValue(id, event.target.value);
      }
      setValues(event.target.value);
    }
  };

  return (
    <FormControl error={error} disabled={disabled} fullWidth>
      <InputLabel htmlFor={id} sx={{overflow: 'visible'}}>
        {label}
      </InputLabel>
      <Select
        id={id}
        name={name}
        className="select-margin"
        multiple
        value={values || []}
        label={label}
        fullWidth
        size="medium"
        onChange={handleChange}
        style={{
          maxHeight: ITEM_HEIGHT * 4.5 + ITEM_PADDING_TOP,
          width: '100%',
        }}
        input={<OutlinedInput label={label} sx={{minHeight: '41px'}} />}
        renderValue={(selected) => (
          <Box sx={{display: 'flex', flexWrap: 'wrap', gap: 0.5}}>
            {(selected as any[]).map((value, index) => (
              <Chip
                key={'chip-' + name + index}
                label={options.find((x) => x.id == value)?.displayName}
                sx={{height: '23px'}}
              />
            ))}
          </Box>
        )}>
        {groupedOptions.flatMap(([attributeType, items]) => [
          <ListSubheader
            key={`group-${attributeType}`}
            disableSticky
            sx={{
              lineHeight: '36px',
              fontWeight: 700,
              fontSize: '0.8rem',
              letterSpacing: '0.04em',
              textTransform: 'uppercase',
              color: 'secondary',
              bgcolor: 'action.hover',
              borderBottom: 1,
              borderColor: 'divider',
            }}>
            {getAttributeTypeLabel(attributeType)}
          </ListSubheader>,
          ...items.map((item) => (
            <MenuItem
              key={'menu-' + name + item.id}
              value={item.id}
              style={getStyles(item.id.toString(), values, theme)}
              sx={{pl: 3}}>
              <span style={{whiteSpace: 'pre-wrap'}}>{item.displayName}</span>
            </MenuItem>
          )),
        ])}
      </Select>
    </FormControl>
  );
}

import {render, screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {expect, it, vi} from 'vitest';
import CurrencyInput from '@dashboard/_components/Currency/CurrencyInput';
import CurrencyTypes from '@root/app/types/enums/CurrencyTypes';

it('groups Persian digits during entry and keeps middle edits in place', async()=>{
  const user=userEvent.setup();
  const change=vi.fn();
  render(<CurrencyInput currencyType={CurrencyTypes.Toman} onChange={change}/>);
  const input=screen.getByRole('textbox') as HTMLInputElement;
  await user.type(input,'۲۵۰۰۰۰۰');
  expect(input).toHaveValue('2,500,000');
  expect(change).toHaveBeenLastCalledWith(2500000);
  input.setSelectionRange(2,2);
  await user.keyboard('34');
  expect(input).toHaveValue('234,500,000');
});

it('preserves fractional editing for dollars',async()=>{
  const user=userEvent.setup();
  render(<CurrencyInput currencyType={CurrencyTypes.Dollar}/>);
  const input=screen.getByRole('textbox');
  await user.type(input,'12345.06');
  expect(input).toHaveValue('12,345.06');
});

import {render, screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {expect, it} from 'vitest';
import {NextIntlClientProvider} from 'next-intl';
import MeasureType from '@root/app/types/enums/MeasureType';
import QuantitySelector from '@(home)/products/[slug]/_components/QuantitySelector';

it.each([[3, 5], [5, 3]])('respects stock %i and order limit %i', async (stock, limit) => {
  const user = userEvent.setup();
  render(
    <NextIntlClientProvider locale="en" timeZone="UTC" messages={{
      homepage: {productDetail: {quantity: 'Quantity'}, cart: {total: 'Total'}},
    }}>
      <QuantitySelector measureType={MeasureType.Number} displayStockQuantity={false}
        maxQuantity={stock} allowedQuantities orderMinimumQuantity={2} orderMaximumQuantity={limit} />
    </NextIntlClientProvider>,
  );
  const [minus, plus] = screen.getAllByRole('button');
  expect(minus).toBeDisabled();
  await user.click(plus);
  expect(screen.getByText('3')).toBeInTheDocument();
  expect(plus).toBeDisabled();
  await user.click(minus);
  expect(screen.getByText('2')).toBeInTheDocument();
  expect(minus).toBeDisabled();
});

# Storefront tests

Run `npm test` from the frontend root for a single run or `npm run test:watch` while editing. Run `npm test -- tests/cart.test.ts` to limit the run to one file.

Vitest uses jsdom. React Testing Library renders hooks and components, user-event drives interactions, and jest-dom supplies DOM assertions. MSW intercepts cart requests to the test API. No backend server is needed.

- [Cart and inventory](cart.test.ts) tests stock limits, variant merging, totals and persisted fields.
- [Login cart merge](cart-merge.test.tsx) tests request order, authentication, account cart loading and handling a failed clear.
- [Quantity selector](quantity.test.tsx) tests minimum quantity and the tighter of the stock and order limits.

Use the typed cart fixture in cart.ts and reset the store before each stateful test. For new HTTP cases, register explicit MSW handlers and check the resulting requests and state.

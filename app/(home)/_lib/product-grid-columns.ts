import CONFIG from '@root/config';

type ColCount = 1 | 2 | 3 | 4 | 5 | 6;

type ColumnBreakpoints = {
  base?: ColCount;
  sm?: ColCount;
  md?: ColCount;
  lg?: ColCount;
  xl?: ColCount;
};

/** Static maps so Tailwind JIT can see every class. */
const BASE_COLS: Record<ColCount, string> = {
  1: 'grid-cols-1',
  2: 'grid-cols-2',
  3: 'grid-cols-3',
  4: 'grid-cols-4',
  5: 'grid-cols-5',
  6: 'grid-cols-6',
};

const SM_COLS: Record<ColCount, string> = {
  1: 'sm:grid-cols-1',
  2: 'sm:grid-cols-2',
  3: 'sm:grid-cols-3',
  4: 'sm:grid-cols-4',
  5: 'sm:grid-cols-5',
  6: 'sm:grid-cols-6',
};

const MD_COLS: Record<ColCount, string> = {
  1: 'md:grid-cols-1',
  2: 'md:grid-cols-2',
  3: 'md:grid-cols-3',
  4: 'md:grid-cols-4',
  5: 'md:grid-cols-5',
  6: 'md:grid-cols-6',
};

const LG_COLS: Record<ColCount, string> = {
  1: 'lg:grid-cols-1',
  2: 'lg:grid-cols-2',
  3: 'lg:grid-cols-3',
  4: 'lg:grid-cols-4',
  5: 'lg:grid-cols-5',
  6: 'lg:grid-cols-6',
};

const XL_COLS: Record<ColCount, string> = {
  1: 'xl:grid-cols-1',
  2: 'xl:grid-cols-2',
  3: 'xl:grid-cols-3',
  4: 'xl:grid-cols-4',
  5: 'xl:grid-cols-5',
  6: 'xl:grid-cols-6',
};

function columnsToClass(
  columns: ColumnBreakpoints,
  gaps: {base: string; sm?: string; lg?: string},
  displayClass = 'grid',
): string {
  const parts = [displayClass, gaps.base];

  if (columns.base) parts.push(BASE_COLS[columns.base]);
  if (columns.sm) {
    parts.push(SM_COLS[columns.sm]);
    if (gaps.sm) parts.push(gaps.sm);
  }
  if (columns.md) parts.push(MD_COLS[columns.md]);
  if (columns.lg) {
    parts.push(LG_COLS[columns.lg]);
    if (gaps.lg) parts.push(gaps.lg);
  }
  if (columns.xl) parts.push(XL_COLS[columns.xl]);

  return parts.join(' ');
}

/** Grid view class from CONFIG.PRODUCT_GRID_COLUMNS (matches products page). */
export function getProductGridClassName(
  columns: ColumnBreakpoints = CONFIG.PRODUCT_GRID_COLUMNS,
  displayClass = 'grid',
): string {
  return columnsToClass(
    columns,
    {
      base: 'gap-4',
      sm: 'sm:gap-4',
      lg: 'lg:gap-5',
    },
    displayClass,
  );
}

/** Home page grid view class from CONFIG.HOME_PRODUCT_GRID_COLUMNS (matches home page). */
export function getHomeProductGridClassName(
  columns: ColumnBreakpoints = CONFIG.HOME_PRODUCT_GRID_COLUMNS,
  displayClass = 'grid',
): string {
  return columnsToClass(
    columns,
    {
      base: 'gap-4',
      sm: 'sm:gap-4',
      lg: 'lg:gap-5',
    },
    displayClass,
  );
}

/** List view class from CONFIG.PRODUCT_LIST_COLUMNS. */
export function getProductListClassName(
  columns: ColumnBreakpoints = CONFIG.PRODUCT_LIST_COLUMNS,
  displayClass = 'grid',
): string {
  return columnsToClass(
    columns,
    {
      base: 'gap-3',
      sm: 'sm:gap-4',
      lg: 'lg:gap-4',
    },
    displayClass,
  );
}

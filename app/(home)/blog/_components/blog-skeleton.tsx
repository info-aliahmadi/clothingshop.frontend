import {Skeleton} from '@(home)/_components/ui/skeleton';

export function BlogLeadSkeleton() {
  return (
    <div className="rounded-3xl bg-ecommerce-surface border border-ecommerce-border overflow-hidden grid grid-cols-1 lg:grid-cols-12 mb-10">
      <Skeleton className="lg:col-span-7 aspect-[16/10] lg:aspect-auto lg:min-h-[340px] rounded-none" />
      <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-center gap-4">
        <div className="flex items-center gap-2">
          <Skeleton className="h-6 w-24 rounded-full" />
          <Skeleton className="h-5 w-20 rounded-full" />
        </div>
        <Skeleton className="h-8 w-11/12" />
        <Skeleton className="h-8 w-3/4" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-5/6" />
        <div className="pt-4 border-t border-ecommerce-border flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Skeleton className="h-8 w-8 rounded-full" />
            <Skeleton className="h-4 w-28" />
          </div>
          <Skeleton className="h-9 w-28 rounded-xl" />
        </div>
      </div>
    </div>
  );
}

export function BlogGridSkeleton({count = 6}: {count?: number}) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {Array.from({length: count}).map((_, idx) => (
        <div
          key={idx}
          className="rounded-2xl bg-ecommerce-surface border border-ecommerce-border overflow-hidden flex flex-col">
          <Skeleton className="aspect-[16/10] w-full rounded-none" />
          <div className="p-5 flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <Skeleton className="h-5 w-20 rounded-full" />
              <Skeleton className="h-4 w-16" />
            </div>
            <Skeleton className="h-6 w-full" />
            <Skeleton className="h-6 w-2/3" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-4/5" />
            <div className="pt-3 border-t border-ecommerce-border/70 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Skeleton className="h-6 w-6 rounded-full" />
                <Skeleton className="h-4 w-20" />
              </div>
              <Skeleton className="h-4 w-16" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

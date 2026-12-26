import {Header} from '@(home)/_components/ecommerce/header';
import {Footer} from '@(home)/_components/ecommerce/footer';
import {Skeleton} from '@(home)/_components/ui/skeleton';

export default function ArticleDetailLoading() {
  return (
    <>
      <Header />
      <div className="min-h-screen flex flex-col pb-20 lg:pb-0 bg-background">
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
          <Skeleton className="h-5 w-56 mb-6" />
          <div className="max-w-4xl space-y-4 mb-8">
            <div className="flex gap-2">
              <Skeleton className="h-6 w-24 rounded-full" />
              <Skeleton className="h-6 w-28 rounded-full" />
            </div>
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-3/4" />
            <div className="flex items-center gap-3 pt-2">
              <Skeleton className="h-10 w-10 rounded-full" />
              <div className="space-y-2">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-3 w-44" />
              </div>
            </div>
          </div>

          <Skeleton className="aspect-[21/9] w-full rounded-3xl mb-10" />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
            <div className="lg:col-span-8 rounded-3xl bg-ecommerce-surface border border-ecommerce-border p-6 sm:p-10 space-y-4">
              <Skeleton className="h-5 w-full" />
              <Skeleton className="h-5 w-11/12" />
              <Skeleton className="h-5 w-4/5" />
              <Skeleton className="h-7 w-1/2 mt-6" />
              <Skeleton className="h-5 w-full" />
              <Skeleton className="h-5 w-full" />
              <Skeleton className="h-5 w-3/4" />
            </div>
            <div className="lg:col-span-4 space-y-5">
              <Skeleton className="h-56 w-full rounded-2xl" />
              <Skeleton className="h-32 w-full rounded-2xl" />
            </div>
          </div>
        </main>
      </div>
      <Footer />
    </>
  );
}

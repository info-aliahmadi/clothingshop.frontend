import {Header} from '@(home)/_components/ecommerce/header';
import {Footer} from '@(home)/_components/ecommerce/footer';
import {Skeleton} from '@(home)/_components/ui/skeleton';
import {BlogGridSkeleton, BlogLeadSkeleton} from './_components/blog-skeleton';

export default function BlogLoading() {
  return (
    <>
      <Header />
      <div className="min-h-screen flex flex-col pb-20 lg:pb-0 bg-background">
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
          <Skeleton className="h-5 w-40 mb-6" />
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
            <div className="space-y-3 max-w-xl w-full">
              <Skeleton className="h-10 w-64" />
              <Skeleton className="h-5 w-full" />
            </div>
            <Skeleton className="h-11 w-full md:w-80 rounded-2xl" />
          </div>
          <div className="flex gap-2 overflow-hidden mb-10">
            {Array.from({length: 6}).map((_, idx) => (
              <Skeleton key={idx} className="h-9 w-24 rounded-full shrink-0" />
            ))}
          </div>
          <BlogLeadSkeleton />
          <BlogGridSkeleton count={6} />
        </main>
      </div>
      <Footer />
    </>
  );
}

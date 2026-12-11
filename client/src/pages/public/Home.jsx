import { Tag } from "lucide-react";
import HeroSection from "@/components/public/HeroSection";
import CategoryGrid from "@/components/public/CategoryGrid";
import ScrollRow from "@/components/public/ScrollRow";
import Testimonials from "@/components/public/Testimonials";
import Newsletter from "@/components/public/Newsletter";
import { EmptyState } from "@/components/ui/empty-state";
import { useGetBookMetaQuery, useGetHomeBooksQuery } from "@/features/api/bookApi";

const Home = () => {
  const { data, isLoading, isError, refetch } = useGetHomeBooksQuery();
  const { data: meta, isLoading: metaLoading } = useGetBookMetaQuery();

  const totalBooks = meta?.categories?.reduce((sum, category) => sum + category.count, 0);
  const heroBooks = data?.featured?.length ? data.featured : data?.newArrivals;

  return (
    <>
      <HeroSection books={heroBooks} totalBooks={totalBooks} loading={isLoading} />

      <div className="bg-primary text-primary-foreground">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-6 gap-y-1 px-4 py-3 text-center text-sm font-medium">
          <span className="flex items-center gap-2">
            <Tag size={16} /> New here? Use code
            <b className="rounded bg-white/20 px-2 py-0.5 tracking-wider">WELCOME10</b>
            for 10% off your first order
          </span>
          <span className="opacity-80">· Free delivery over $50</span>
        </div>
      </div>

      <CategoryGrid categories={meta?.categories} loading={metaLoading} />

      {isError ? (
        <EmptyState icon="🔌" title="Can't load the books" text="Please check your connection and try again." onRetry={refetch} />
      ) : (
        <>
          <ScrollRow title="Featured picks" subtitle="Hand-picked by our booksellers" books={data?.featured} loading={isLoading} to="/books?featured=true" />
          <ScrollRow title="New arrivals" subtitle="Fresh on the shelves" books={data?.newArrivals} loading={isLoading} to="/books?sort=newest" />
          <ScrollRow title="Bestsellers" subtitle="What everyone is reading" books={data?.bestSellers} loading={isLoading} to="/books?sort=popular" />
          <ScrollRow title="Top rated" subtitle="Loved by our readers" books={data?.topRated} loading={isLoading} to="/books?sort=rating" />
          <ScrollRow title="Free to read" subtitle="Public-domain classics, completely free" books={data?.free} loading={isLoading} to="/books?free=true" />
        </>
      )}

      <Testimonials />
      <Newsletter />
    </>
  );
};

export default Home;

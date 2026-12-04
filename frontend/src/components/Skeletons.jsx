export function CardSkeleton({ count = 6 }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="rounded-2xl bg-white border border-slate-200 overflow-hidden shadow-soft animate-pulse"
        >
          <div className="h-52 bg-slate-200" />
          <div className="p-6 space-y-3">
            <div className="h-5 bg-slate-200 rounded w-1/2" />
            <div className="h-4 bg-slate-100 rounded w-full" />
            <div className="h-4 bg-slate-100 rounded w-3/4" />
            <div className="pt-3 flex justify-between items-center">
              <div className="h-4 bg-slate-200 rounded w-24" />
              <div className="h-9 bg-slate-200 rounded-xl w-32" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export function DetailSkeleton() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 animate-pulse">
      <div className="h-6 w-48 bg-slate-200 rounded mb-6" />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        <div className="h-96 bg-slate-200 rounded-3xl" />
        <div className="space-y-4">
          <div className="h-8 bg-slate-200 rounded w-2/3" />
          <div className="h-10 bg-slate-200 rounded w-1/3" />
          <div className="h-24 bg-slate-100 rounded-xl" />
          <div className="h-40 bg-slate-100 rounded-xl" />
        </div>
      </div>
    </div>
  );
}


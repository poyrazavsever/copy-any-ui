/**
 * What a lab page shows while its pattern streams in. The slug is URL data, so the pattern is
 * read inside <Suspense>: every link to the route can then share one prefetched App Shell.
 */
export function LabFallback() {
  return <div className="min-h-screen bg-background" />;
}

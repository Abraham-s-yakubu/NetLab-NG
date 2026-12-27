/** Holds the shape of a screen while its code loads. */
export default function Placeholder() {
  return (
    <div role="status" className="mx-auto max-w-xl space-y-3">
      <span className="sr-only">Loading</span>
      <div className="h-7 w-2/3 rounded-control bg-line" />
      <div className="h-4 rounded-control bg-line" />
      <div className="h-28 rounded-panel bg-line" />
      <div className="h-12 rounded-control bg-line" />
    </div>
  );
}

import { Star } from 'lucide-react';

/** One to three stars, out of three. */
export default function Stars({ count, big = false }) {
  return (
    <span role="img" aria-label={`${count} of 3 stars`} className="inline-flex gap-0.5">
      {[1, 2, 3].map((number) => (
        <Star
          key={number}
          aria-hidden="true"
          className={`${big ? 'h-9 w-9' : 'h-3.5 w-3.5'} ${
            number <= count ? 'fill-amber-400 text-amber-500' : 'text-slate-300'
          } ${big && number <= count ? 'pop' : ''}`}
        />
      ))}
    </span>
  );
}

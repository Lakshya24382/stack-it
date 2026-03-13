import { Link } from 'react-router-dom';

export function Tag({ name }) {
  return (
    <Link
      to={`/?tag=${encodeURIComponent(name)}`}
      className="inline-flex items-center rounded-md bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700 hover:bg-slate-200 transition-colors"
    >
      {name}
    </Link>
  );
}

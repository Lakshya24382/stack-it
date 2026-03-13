import { Link } from 'react-router-dom';
import { Tag } from './Tag';

function formatTime(date) {
  const d = new Date(date);
  const now = new Date();
  const diff = now - d;
  if (diff < 60000) return 'just now';
  if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
  if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
  if (diff < 604800000) return `${Math.floor(diff / 86400000)}d ago`;
  return d.toLocaleDateString();
}

export function QuestionCard({ question }) {
  const answerCount = question.answers?.length ?? 0;
  const hasAccepted = question.answers?.some((a) => a.isAccepted) ?? false;
  const tags = question.tags?.map((qt) => qt.tag) ?? [];

  return (
    <Link
      to={`/question/${question.id}`}
      className="block p-4 rounded-xl border border-slate-200 hover:border-slate-300 hover:bg-slate-50/50 transition-all"
    >
      <h3 className="font-semibold text-slate-800 line-clamp-2 mb-2">
        {question.title}
      </h3>
      <div className="flex flex-wrap gap-1.5 mb-3">
        {tags.map((tag) => (
          <Tag key={tag.id} name={tag.name} />
        ))}
      </div>
      <div className="flex items-center gap-4 text-sm text-slate-500">
        <span>
          {answerCount} {answerCount === 1 ? 'answer' : 'answers'}
          {hasAccepted && (
            <span className="ml-1 text-emerald-600 font-medium">✓</span>
          )}
        </span>
        <span>by {question.user?.username ?? 'Anonymous'}</span>
        <span>{formatTime(question.createdAt)}</span>
      </div>
    </Link>
  );
}

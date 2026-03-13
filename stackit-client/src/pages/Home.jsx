import { useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { questionApi } from '../services/questionApi';
import { QuestionCard } from '../components/QuestionCard';

export function Home() {
  const [searchParams] = useSearchParams();
  const page = parseInt(searchParams.get('page') || '1', 10);
  const tag = searchParams.get('tag');

  const { data, isLoading, error } = useQuery({
    queryKey: ['questions', page],
    queryFn: () =>
      questionApi.getQuestions({ page, pageSize: 20 }).then((r) => r.data),
  });

  if (isLoading) {
    return (
      <div className="py-12 flex justify-center">
        <div className="animate-spin h-8 w-8 border-2 border-stackit-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="py-12 text-center text-rose-600">
        Failed to load questions. Please try again.
      </div>
    );
  }

  let questions = data?.data ?? [];
  const meta = data?.meta;
  if (tag) {
    questions = questions.filter((q) =>
      (q.tags ?? []).some((qt) => qt.tag?.name === tag)
    );
  }

  return (
    <div className="py-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-slate-800">
          {tag ? `Questions tagged [${tag}]` : 'All Questions'}
        </h1>
      </div>

      <div className="space-y-3">
        {questions.length === 0 ? (
          <p className="text-center py-12 text-slate-500">
            No questions yet. Be the first to ask!
          </p>
        ) : (
          questions.map((q) => <QuestionCard key={q.id} question={q} />)
        )}
      </div>

      {meta && meta.total > meta.pageSize && (
        <div className="flex justify-center gap-2 mt-8">
          {meta.page > 1 && (
            <a
              href={`?page=${meta.page - 1}${tag ? `&tag=${tag}` : ''}`}
              className="px-4 py-2 rounded-lg border border-slate-200 hover:bg-slate-50 text-sm font-medium"
            >
              Previous
            </a>
          )}
          <span className="px-4 py-2 text-sm text-slate-600">
            Page {meta.page} of {Math.ceil(meta.total / meta.pageSize)}
          </span>
          {meta.page < Math.ceil(meta.total / meta.pageSize) && (
            <a
              href={`?page=${meta.page + 1}${tag ? `&tag=${tag}` : ''}`}
              className="px-4 py-2 rounded-lg border border-slate-200 hover:bg-slate-50 text-sm font-medium"
            >
              Next
            </a>
          )}
        </div>
      )}
    </div>
  );
}

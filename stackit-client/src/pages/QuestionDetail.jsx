import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { questionApi } from '../services/questionApi';
import { answerApi } from '../services/answerApi';
import { AnswerCard } from '../components/AnswerCard';
import { Tag } from '../components/Tag';
import { RichTextEditor } from '../editor/RichTextEditor';
import { useAuth } from '../hooks/useAuth';

function formatTime(date) {
  const d = new Date(date);
  const now = new Date();
  const diff = now - d;
  if (diff < 60000) return 'just now';
  if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
  if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
  return d.toLocaleDateString();
}

export function QuestionDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [answerContent, setAnswerContent] = useState('');

  const { data: question, isLoading, error } = useQuery({
    queryKey: ['question', parseInt(id, 10)],
    queryFn: () => questionApi.getQuestionById(id).then((r) => r.data),
    enabled: !!id,
  });

  const answerMutation = useMutation({
    mutationFn: () => answerApi.createAnswer(question.id, answerContent),
    onSuccess: () => {
      setAnswerContent('');
      queryClient.invalidateQueries({ queryKey: ['question', question.id] });
    },
  });

  const handleSubmitAnswer = (e) => {
    e.preventDefault();
    if (!answerContent.trim()) return;
    answerMutation.mutate();
  };

  if (isLoading) {
    return (
      <div className="py-12 flex justify-center">
        <div className="animate-spin h-8 w-8 border-2 border-stackit-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  if (error || !question) {
    return (
      <div className="py-12 text-center text-rose-600">
        Question not found.
      </div>
    );
  }

  const tags = question.tags?.map((qt) => qt.tag) ?? [];
  const answers = question.answers ?? [];
  const isQuestionOwner = user?.id === question.userId;

  return (
    <div className="py-6">
      <div className="rounded-xl border border-slate-200 bg-white p-6 mb-6">
        <h1 className="text-2xl font-bold text-slate-800 mb-3">
          {question.title}
        </h1>
        <div className="flex flex-wrap gap-1.5 mb-4">
          {tags.map((tag) => (
            <Tag key={tag.id} name={tag.name} />
          ))}
        </div>
        <div
          className="prose prose-slate max-w-none text-slate-700 mb-4"
          dangerouslySetInnerHTML={{ __html: question.description }}
        />
        {question.imageUrl && (
          <img
            src={question.imageUrl}
            alt=""
            className="rounded-lg max-h-64 object-cover mb-4"
          />
        )}
        <div className="text-sm text-slate-500">
          asked by {question.user?.username ?? 'Anonymous'} ·{' '}
          {formatTime(question.createdAt)}
        </div>
      </div>

      <h2 className="text-lg font-semibold text-slate-800 mb-4">
        {answers.length} {answers.length === 1 ? 'Answer' : 'Answers'}
      </h2>

      <div className="space-y-4 mb-8">
        {answers.map((answer) => (
          <AnswerCard
            key={answer.id}
            answer={answer}
            questionId={question.id}
            isQuestionOwner={isQuestionOwner}
          />
        ))}
      </div>

      {user ? (
        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <h3 className="font-semibold text-slate-800 mb-4">Your Answer</h3>
          <form onSubmit={handleSubmitAnswer}>
            <RichTextEditor
              value={answerContent}
              onChange={setAnswerContent}
              placeholder="Write your answer..."
              minHeight={150}
            />
            {answerMutation.isError && (
              <p className="mt-2 text-sm text-rose-600">
                {answerMutation.error?.response?.data?.message ||
                  'Failed to post answer'}
              </p>
            )}
            <button
              type="submit"
              disabled={answerMutation.isPending || !answerContent.trim()}
              className="mt-4 px-6 py-2.5 bg-stackit-primary text-white font-medium rounded-lg hover:bg-sky-600 disabled:opacity-50 transition-colors"
            >
              {answerMutation.isPending ? 'Posting...' : 'Post Answer'}
            </button>
          </form>
        </div>
      ) : (
        <p className="text-slate-500 text-center py-6">
          <Link to="/login" className="text-stackit-primary hover:underline">
            Log in
          </Link>{' '}
          to answer this question.
        </p>
      )}
    </div>
  );
}

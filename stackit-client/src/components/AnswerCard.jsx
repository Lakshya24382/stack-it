import { useMutation, useQueryClient } from '@tanstack/react-query';
import { answerApi } from '../services/answerApi';
import { VoteButtons } from './VoteButtons';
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

export function AnswerCard({ answer, questionId, isQuestionOwner }) {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const acceptMutation = useMutation({
    mutationFn: () => answerApi.acceptAnswer(answer.id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['question', questionId] });
    },
  });

  return (
    <div
      className={`flex gap-4 p-4 rounded-xl border ${
        answer.isAccepted
          ? 'border-emerald-200 bg-emerald-50/50'
          : 'border-slate-200 bg-white'
      }`}
    >
      <div className="flex-shrink-0">
        <VoteButtons
          answerId={answer.id}
          votes={answer.votes ?? []}
          questionId={questionId}
        />
      </div>
      <div className="flex-1 min-w-0">
        <div
          className="prose prose-slate prose-sm max-w-none text-slate-700"
          dangerouslySetInnerHTML={{ __html: answer.content }}
        />
        {answer.imageUrl && (
          <img
            src={answer.imageUrl}
            alt=""
            className="mt-2 rounded-lg max-h-48 object-cover"
          />
        )}
        <div className="flex items-center justify-between mt-3">
          <div className="flex items-center gap-2 text-sm text-slate-500">
            <span>{answer.user?.username ?? 'Anonymous'}</span>
            <span>·</span>
            <span>{formatTime(answer.createdAt)}</span>
            {answer.isAccepted && (
              <span className="text-emerald-600 font-medium">Accepted</span>
            )}
          </div>
          {isQuestionOwner && user && !answer.isAccepted && (
            <button
              onClick={() => acceptMutation.mutate()}
              disabled={acceptMutation.isPending}
              className="text-sm font-medium text-emerald-600 hover:text-emerald-700 hover:underline"
            >
              Accept
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

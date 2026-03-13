import { useMutation, useQueryClient } from '@tanstack/react-query';
import { voteApi } from '../services/voteApi';
import { useAuth } from '../hooks/useAuth';

export function VoteButtons({ answerId, votes = [], questionId }) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const score = votes.reduce((sum, v) => sum + v.value, 0);
  const userVote = votes.find((v) => v.userId === user?.id);

  const voteMutation = useMutation({
    mutationFn: ({ answerId, value }) => voteApi.castVote(answerId, value),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['question', questionId] });
    },
  });

  const handleVote = (value) => {
    if (!user) return;
    voteMutation.mutate({ answerId, value });
  };

  if (!user) {
    return (
      <div className="flex flex-col items-center gap-0.5 text-slate-400">
        <span className="text-sm font-medium">{score}</span>
        <span className="text-xs">votes</span>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-0.5">
      <button
        onClick={() => handleVote(1)}
        disabled={voteMutation.isPending}
        className={`p-1 rounded hover:bg-slate-100 transition-colors ${
          userVote?.value === 1 ? 'text-stackit-primary' : 'text-slate-400'
        }`}
        aria-label="Upvote"
      >
        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
          <path
            fillRule="evenodd"
            d="M14.707 12.707a1 1 0 01-1.414 0L10 9.414l-3.293 3.293a1 1 0 01-1.414-1.414l4-4a1 1 0 011.414 0l4 4a1 1 0 010 1.414z"
            clipRule="evenodd"
          />
        </svg>
      </button>
      <span className="text-sm font-medium text-slate-700">{score}</span>
      <button
        onClick={() => handleVote(-1)}
        disabled={voteMutation.isPending}
        className={`p-1 rounded hover:bg-slate-100 transition-colors ${
          userVote?.value === -1 ? 'text-rose-500' : 'text-slate-400'
        }`}
        aria-label="Downvote"
      >
        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
          <path
            fillRule="evenodd"
            d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
            clipRule="evenodd"
          />
        </svg>
      </button>
    </div>
  );
}

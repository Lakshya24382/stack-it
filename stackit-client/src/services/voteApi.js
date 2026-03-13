import { api } from './api';

export const voteApi = {
  castVote: (answerId, value) => api.post('/votes', { answerId, value }),
};

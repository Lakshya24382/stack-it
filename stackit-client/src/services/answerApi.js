import { api } from './api';

export const answerApi = {
  getAnswers: (questionId) => api.get(`/answers/${questionId}`),
  createAnswer: (questionId, content) =>
    api.post(`/answers/${questionId}`, { content }),
  acceptAnswer: (answerId) => api.patch(`/answers/${answerId}/accept`),
};

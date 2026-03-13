import { api } from './api';

export const questionApi = {
  getQuestions: (params) => api.get('/questions', { params }),
  getQuestionById: (id) => api.get(`/questions/${id}`),
  createQuestion: (data) => api.post('/questions', data),
  deleteQuestion: (id) => api.delete(`/questions/${id}`),
  getTags: () => api.get('/questions/tags/all'),
};

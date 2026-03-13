import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation, useQuery } from '@tanstack/react-query';
import { questionApi } from '../services/questionApi';
import { RichTextEditor } from '../editor/RichTextEditor';
import { useAuth } from '../hooks/useAuth';

export function AskQuestion() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [tags, setTags] = useState([]);
  const [tagInput, setTagInput] = useState('');

  const { data: allTags = [] } = useQuery({
    queryKey: ['tags'],
    queryFn: () => questionApi.getTags().then((r) => r.data),
  });

  const createMutation = useMutation({
    mutationFn: (data) => questionApi.createQuestion(data),
    onSuccess: ({ data }) => {
      navigate(`/question/${data.id}`);
    },
  });

  const addTag = (e) => {
    e?.preventDefault();
    const t = tagInput.trim().toLowerCase();
    if (t && !tags.includes(t)) {
      setTags([...tags, t]);
      setTagInput('');
    }
  };

  const removeTag = (t) => {
    setTags(tags.filter((x) => x !== t));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) return;
    createMutation.mutate({ title: title.trim(), description, tags });
  };

  if (!user) {
    return (
      <div className="py-12 text-center text-slate-600">
        Please log in to ask a question.
      </div>
    );
  }

  return (
    <div className="py-6 max-w-2xl">
      <h1 className="text-2xl font-bold text-slate-800 mb-6">Ask a Question</h1>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            Title
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="What's your question?"
            className="w-full px-4 py-2.5 rounded-lg border border-slate-200 focus:border-stackit-primary focus:ring-2 focus:ring-stackit-primary/20 outline-none transition"
            required
            minLength={5}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            Description
          </label>
          <RichTextEditor
            value={description}
            onChange={setDescription}
            placeholder="Provide details..."
            minHeight={180}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            Tags
          </label>
          <div className="flex flex-wrap gap-2 mb-2">
            {tags.map((t) => (
              <span
                key={t}
                className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2.5 py-1 text-sm text-slate-700"
              >
                {t}
                <button
                  type="button"
                  onClick={() => removeTag(t)}
                  className="hover:text-rose-600"
                >
                  ×
                </button>
              </span>
            ))}
            <input
              type="text"
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && addTag(e)}
              onBlur={addTag}
              placeholder="Add a tag..."
              className="flex-1 min-w-[120px] px-2 py-1 rounded border border-slate-200 focus:border-stackit-primary outline-none text-sm"
            />
          </div>
          {allTags.length > 0 && (
            <p className="text-xs text-slate-500">
              Popular: {allTags.slice(0, 8).map((t) => t.name).join(', ')}
            </p>
          )}
        </div>

        {createMutation.isError && (
          <p className="text-sm text-rose-600">
            {createMutation.error?.response?.data?.message || 'Something went wrong'}
          </p>
        )}

        <button
          type="submit"
          disabled={createMutation.isPending}
          className="px-6 py-2.5 bg-stackit-primary text-white font-medium rounded-lg hover:bg-sky-600 disabled:opacity-50 transition-colors"
        >
          {createMutation.isPending ? 'Posting...' : 'Post Question'}
        </button>
      </form>
    </div>
  );
}

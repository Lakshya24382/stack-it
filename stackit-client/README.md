# StackIt Client

Frontend for the StackIt Q&A forum built with React, Vite, TailwindCSS, and React Query.

## Setup

```bash
npm install --legacy-peer-deps
```

> `--legacy-peer-deps` is needed because `react-quill` has not yet declared support for React 19.

## Development

```bash
npm run dev
```

The app runs at `http://localhost:5173`. API requests are proxied to `http://localhost:4000` (your backend).

## Environment

Create `.env` if your backend runs on a different URL:

```
VITE_API_URL=http://localhost:4000/api
VITE_SOCKET_URL=http://localhost:4000
```

## Features

- **Home** – List questions with tags, answer count, author, time
- **Ask Question** – Title, rich text description (React Quill), tags
- **Question Detail** – Full question, answers, voting, accept answer
- **Rich Text Editor** – Bold, italic, lists, links, images
- **Voting** – Upvote/downvote answers
- **Accept Answer** – Question owner can mark an answer as accepted
- **Notifications** – Real-time via Socket.io
- **Auth** – Login, Register, JWT in localStorage, protected routes

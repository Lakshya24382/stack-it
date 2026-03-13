const multer = require('multer');
const cloudinary = require('../config/cloudinary');
const prisma = require('../config/db');
const parseMentions = require('../utils/parseMentions');
const { createNotification } = require('../services/notificationService');

const upload = multer({ storage: multer.memoryStorage() });

async function uploadImageIfPresent(file) {
  if (!file) return null;

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: 'stackit/answers' },
      (error, result) => {
        if (error) {
          return reject(error);
        }
        return resolve(result.secure_url);
      },
    );

    stream.end(file.buffer);
  });
}

exports.createAnswerMiddleware = upload.single('image');

exports.createAnswer = async (req, res) => {
  try {
    const questionId = parseInt(req.params.questionId, 10);
    if (Number.isNaN(questionId)) {
      return res.status(400).json({ message: 'Invalid question id' });
    }

    const { content } = req.body;
    if (!content || typeof content !== 'string' || content.trim().length < 3) {
      return res.status(400).json({ message: 'Content must be at least 3 characters' });
    }

    const question = await prisma.question.findUnique({
      where: { id: questionId },
      include: { user: true },
    });

    if (!question) {
      return res.status(404).json({ message: 'Question not found' });
    }

    let imageUrl = null;
    try {
      imageUrl = await uploadImageIfPresent(req.file);
    } catch (err) {
      return res.status(400).json({ message: 'Image upload failed' });
    }

    const answer = await prisma.answer.create({
      data: {
        content: content.trim(),
        imageUrl,
        userId: req.user.id,
        questionId,
      },
      include: {
        user: { select: { id: true, username: true } },
      },
    });

    if (question.userId !== req.user.id) {
      await createNotification({
        userId: question.userId,
        type: 'ANSWER',
        message: `New answer on your question "${question.title}"`,
      });
    }

    const mentionedUsernames = parseMentions(content);
    if (mentionedUsernames.length) {
      const mentionedUsers = await prisma.user.findMany({
        where: {
          username: { in: mentionedUsernames },
          id: { not: req.user.id },
        },
      });

      await Promise.all(
        mentionedUsers.map((user) =>
          createNotification({
            userId: user.id,
            type: 'MENTION',
            message: `${answer.user.username} mentioned you in an answer`,
          })),
      );
    }

    return res.status(201).json(answer);
  } catch (err) {
    return res.status(500).json({ message: 'Internal server error' });
  }
};

exports.getAnswersByQuestion = async (req, res) => {
  try {
    const questionId = parseInt(req.params.questionId, 10);
    if (Number.isNaN(questionId)) {
      return res.status(400).json({ message: 'Invalid question id' });
    }

    const answers = await prisma.answer.findMany({
      where: { questionId },
      orderBy: { createdAt: 'asc' },
      include: {
        user: { select: { id: true, username: true } },
        votes: true,
      },
    });

    return res.json(answers);
  } catch (err) {
    return res.status(500).json({ message: 'Internal server error' });
  }
};

exports.acceptAnswer = async (req, res) => {
  try {
    const answerId = parseInt(req.params.id, 10);
    if (Number.isNaN(answerId)) {
      return res.status(400).json({ message: 'Invalid answer id' });
    }

    const answer = await prisma.answer.findUnique({
      where: { id: answerId },
      include: {
        question: true,
        user: true,
      },
    });

    if (!answer) {
      return res.status(404).json({ message: 'Answer not found' });
    }

    if (answer.question.userId !== req.user.id && req.user.role !== 'ADMIN') {
      return res.status(403).json({ message: 'Only the question author or admin can accept an answer' });
    }

    await prisma.$transaction([
      prisma.answer.updateMany({
        where: { questionId: answer.questionId },
        data: { isAccepted: false },
      }),
      prisma.answer.update({
        where: { id: answerId },
        data: { isAccepted: true },
      }),
    ]);

    if (answer.userId !== req.user.id) {
      await createNotification({
        userId: answer.userId,
        type: 'ANSWER',
        message: `Your answer on "${answer.question.title}" was accepted`,
      });
    }

    return res.json({ message: 'Answer accepted' });
  } catch (err) {
    return res.status(500).json({ message: 'Internal server error' });
  }
};


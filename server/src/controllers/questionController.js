const multer = require('multer');
const cloudinary = require('../config/cloudinary');
const prisma = require('../config/db');

const upload = multer({ storage: multer.memoryStorage() });

function validateQuestionInput({ title, description }) {
  if (!title || typeof title !== 'string' || title.trim().length < 5) {
    return 'Title must be at least 5 characters';
  }
  if (!description || typeof description !== 'string' || description.trim().length < 10) {
    return 'Description must be at least 10 characters';
  }
  return null;
}

async function uploadImageIfPresent(file) {
  if (!file) return null;

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: 'stackit/questions' },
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

exports.createQuestionMiddleware = upload.single('image');

exports.createQuestion = async (req, res) => {
  try {
    const { title, description, tags } = req.body;

    const validationError = validateQuestionInput({ title, description });
    if (validationError) {
      return res.status(400).json({ message: validationError });
    }

    let imageUrl = null;
    try {
      imageUrl = await uploadImageIfPresent(req.file);
    } catch (err) {
      return res.status(400).json({ message: 'Image upload failed' });
    }

    const tagNames = Array.isArray(tags)
      ? tags
      : typeof tags === 'string' && tags.length
        ? tags.split(',').map((t) => t.trim()).filter(Boolean)
        : [];

    const question = await prisma.question.create({
      data: {
        title: title.trim(),
        description: description.trim(),
        imageUrl,
        userId: req.user.id,
        tags: {
          create: tagNames.map((name) => ({
            tag: {
              connectOrCreate: {
                where: { name },
                create: { name },
              },
            },
          })),
        },
      },
      include: {
        tags: {
          include: {
            tag: true,
          },
        },
      },
    });

    return res.status(201).json(question);
  } catch (err) {
    return res.status(500).json({ message: 'Internal server error' });
  }
};

exports.getQuestions = async (req, res) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const pageSize = Math.min(parseInt(req.query.pageSize, 10) || 20, 50);

    const [questions, total] = await Promise.all([
      prisma.question.findMany({
        skip: (page - 1) * pageSize,
        take: pageSize,
        orderBy: { createdAt: 'desc' },
        include: {
          user: {
            select: { id: true, username: true },
          },
          tags: {
            include: {
              tag: true,
            },
          },
          answers: {
            select: {
              id: true,
              isAccepted: true,
            },
          },
        },
      }),
      prisma.question.count(),
    ]);

    return res.json({
      data: questions,
      meta: {
        page,
        pageSize,
        total,
      },
    });
  } catch (err) {
    return res.status(500).json({ message: 'Internal server error' });
  }
};

exports.getQuestionById = async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (Number.isNaN(id)) {
      return res.status(400).json({ message: 'Invalid question id' });
    }

    const question = await prisma.question.findUnique({
      where: { id },
      include: {
        user: { select: { id: true, username: true } },
        tags: { include: { tag: true } },
        answers: {
          orderBy: { createdAt: 'asc' },
          include: {
            user: { select: { id: true, username: true } },
            votes: true,
          },
        },
      },
    });

    if (!question) {
      return res.status(404).json({ message: 'Question not found' });
    }

    return res.json(question);
  } catch (err) {
    return res.status(500).json({ message: 'Internal server error' });
  }
};

exports.deleteQuestion = async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (Number.isNaN(id)) {
      return res.status(400).json({ message: 'Invalid question id' });
    }

    const question = await prisma.question.findUnique({
      where: { id },
    });

    if (!question) {
      return res.status(404).json({ message: 'Question not found' });
    }

    if (question.userId !== req.user.id && req.user.role !== 'ADMIN') {
      return res.status(403).json({ message: 'You cannot delete this question' });
    }

    await prisma.question.delete({
      where: { id },
    });

    return res.status(204).send();
  } catch (err) {
    return res.status(500).json({ message: 'Internal server error' });
  }
};

exports.getTags = async (req, res) => {
  try {
    const tags = await prisma.tag.findMany({
      orderBy: { name: 'asc' },
    });

    return res.json(tags);
  } catch (err) {
    return res.status(500).json({ message: 'Internal server error' });
  }
};


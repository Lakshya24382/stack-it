const prisma = require('../config/db');

exports.castVote = async (req, res) => {
  try {
    const { answerId, value } = req.body;

    const parsedAnswerId = parseInt(answerId, 10);
    const parsedValue = parseInt(value, 10);

    if (Number.isNaN(parsedAnswerId) || ![1, -1].includes(parsedValue)) {
      return res.status(400).json({ message: 'Invalid vote payload' });
    }

    const answer = await prisma.answer.findUnique({
      where: { id: parsedAnswerId },
    });

    if (!answer) {
      return res.status(404).json({ message: 'Answer not found' });
    }

    const existingVote = await prisma.vote.findUnique({
      where: {
        userId_answerId: {
          userId: req.user.id,
          answerId: parsedAnswerId,
        },
      },
    });

    let vote;
    if (!existingVote) {
      vote = await prisma.vote.create({
        data: {
          userId: req.user.id,
          answerId: parsedAnswerId,
          value: parsedValue,
        },
      });
    } else if (existingVote.value === parsedValue) {
      await prisma.vote.delete({
        where: { id: existingVote.id },
      });
      vote = null;
    } else {
      vote = await prisma.vote.update({
        where: { id: existingVote.id },
        data: { value: parsedValue },
      });
    }

    return res.json({ vote });
  } catch (err) {
    return res.status(500).json({ message: 'Internal server error' });
  }
};


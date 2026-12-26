/** Serialize progress writes per learner so retries cannot award the same step twice. */
export async function saveStudyProgress(prisma, { userId, languageCode, studyItemId, level, status, introduced, attemptId, finalReview }) {
  return prisma.$transaction(async tx => {
    const [user] = await tx.$queryRaw`SELECT "xpTotal" FROM "User" WHERE id = ${userId} FOR UPDATE`;
    const key = { userId, languageCode, studyItemId };
    const where = { userId_languageCode_studyItemId: key };
    const previous = await tx.userWordProgress.findUnique({ where });
    const fromLevel = previous?.level ?? 1;
    const idempotencyKey = attemptId ? `study:${studyItemId}:${attemptId}` : null;
    if (idempotencyKey && previous) {
      const saved = await tx.xpEvent.findUnique({ where: { userId_idempotencyKey: { userId, idempotencyKey } } });
      if (saved) return { progress: previous, xpAwarded: saved.amount, xpTotal: user.xpTotal };
    }

    const introducedAt = previous?.introducedAt ?? (introduced || level > 1 ? new Date() : null);
    const values = { status, level, introducedAt };
    const progress = await tx.userWordProgress.upsert({ where, create: { ...key, ...values }, update: values });
    const reviewPassed = finalReview && attemptId && fromLevel === 5 && level === 5;
    const xpAwarded = level === fromLevel + 1 || reviewPassed ? fromLevel * 10 : 0;
    if (xpAwarded) {
      await tx.xpEvent.create({ data: {
        userId, amount: xpAwarded, reason: reviewPassed ? 'final_review' : 'level_completed',
        idempotencyKey, metadata: { languageCode, studyItemId, fromLevel, level },
      } });
      await tx.user.update({ where: { id: userId }, data: { xpTotal: { increment: xpAwarded } } });
    }
    return { progress, xpAwarded, xpTotal: user.xpTotal + xpAwarded };
  });
}

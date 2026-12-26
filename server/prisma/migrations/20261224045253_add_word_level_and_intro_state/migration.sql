-- AlterTable
ALTER TABLE "UserWordProgress" ADD COLUMN     "introducedAt" TIMESTAMP(3),
ADD COLUMN     "level" INTEGER NOT NULL DEFAULT 1;

-- CreateIndex
CREATE INDEX "UserWordProgress_userId_languageCode_level_idx" ON "UserWordProgress"("userId", "languageCode", "level");

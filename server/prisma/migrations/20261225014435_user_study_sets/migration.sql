-- CreateTable
CREATE TABLE "UserStudySet" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "studySetId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "UserStudySet_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "UserStudySet_userId_createdAt_idx" ON "UserStudySet"("userId", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "UserStudySet_userId_studySetId_key" ON "UserStudySet"("userId", "studySetId");

-- AddForeignKey
ALTER TABLE "UserStudySet" ADD CONSTRAINT "UserStudySet_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserStudySet" ADD CONSTRAINT "UserStudySet_studySetId_fkey" FOREIGN KEY ("studySetId") REFERENCES "StudySet"("id") ON DELETE CASCADE ON UPDATE CASCADE;

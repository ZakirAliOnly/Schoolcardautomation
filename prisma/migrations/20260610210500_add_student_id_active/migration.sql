-- Add auto-generated student ID and active flag
ALTER TABLE "Student" ADD COLUMN "studentId" TEXT NOT NULL;
ALTER TABLE "Student" ADD COLUMN "active" BOOLEAN NOT NULL DEFAULT true;

CREATE UNIQUE INDEX "Student_studentId_key" ON "Student"("studentId");

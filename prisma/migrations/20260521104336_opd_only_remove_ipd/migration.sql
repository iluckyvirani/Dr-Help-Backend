/*
  Warnings:

  - You are about to drop the column `admissionId` on the `deposits` table. All the data in the column will be lost.
  - You are about to drop the column `admissionId` on the `final_bills` table. All the data in the column will be lost.
  - You are about to drop the column `roomCharges` on the `final_bills` table. All the data in the column will be lost.
  - You are about to drop the column `admissionId` on the `medical_reports` table. All the data in the column will be lost.
  - You are about to drop the column `admissionId` on the `patient_services` table. All the data in the column will be lost.
  - You are about to drop the column `admissionId` on the `prescriptions` table. All the data in the column will be lost.
  - You are about to drop the `admissions` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `beds` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `discharge_cards` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `medical_forms` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `room_type_configs` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `rooms` table. If the table is not empty, all the data it contains will be lost.
  - Added the required column `patientId` to the `deposits` table without a default value. This is not possible if the table is not empty.
  - Added the required column `patientId` to the `final_bills` table without a default value. This is not possible if the table is not empty.
  - Added the required column `patientId` to the `patient_services` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "admissions" DROP CONSTRAINT "admissions_bedId_fkey";

-- DropForeignKey
ALTER TABLE "admissions" DROP CONSTRAINT "admissions_doctorId_fkey";

-- DropForeignKey
ALTER TABLE "admissions" DROP CONSTRAINT "admissions_patientId_fkey";

-- DropForeignKey
ALTER TABLE "admissions" DROP CONSTRAINT "admissions_roomId_fkey";

-- DropForeignKey
ALTER TABLE "beds" DROP CONSTRAINT "beds_roomId_fkey";

-- DropForeignKey
ALTER TABLE "deposits" DROP CONSTRAINT "deposits_admissionId_fkey";

-- DropForeignKey
ALTER TABLE "discharge_cards" DROP CONSTRAINT "discharge_cards_admissionId_fkey";

-- DropForeignKey
ALTER TABLE "final_bills" DROP CONSTRAINT "final_bills_admissionId_fkey";

-- DropForeignKey
ALTER TABLE "medical_forms" DROP CONSTRAINT "medical_forms_admissionId_fkey";

-- DropForeignKey
ALTER TABLE "medical_forms" DROP CONSTRAINT "medical_forms_createdBy_fkey";

-- DropForeignKey
ALTER TABLE "patient_services" DROP CONSTRAINT "patient_services_admissionId_fkey";

-- DropForeignKey
ALTER TABLE "prescriptions" DROP CONSTRAINT "prescriptions_admissionId_fkey";

-- DropForeignKey
ALTER TABLE "rooms" DROP CONSTRAINT "rooms_roomTypeId_fkey";

-- DropIndex
DROP INDEX "final_bills_admissionId_key";

-- AlterTable
ALTER TABLE "deposits" DROP COLUMN "admissionId",
ADD COLUMN     "patientId" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "final_bills" DROP COLUMN "admissionId",
DROP COLUMN "roomCharges",
ADD COLUMN     "patientId" TEXT NOT NULL,
ADD COLUMN     "refundDate" TIMESTAMP(3),
ADD COLUMN     "refundMode" TEXT;

-- AlterTable
ALTER TABLE "medical_reports" DROP COLUMN "admissionId";

-- AlterTable
ALTER TABLE "patient_services" DROP COLUMN "admissionId",
ADD COLUMN     "patientId" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "prescriptions" DROP COLUMN "admissionId";

-- DropTable
DROP TABLE "admissions";

-- DropTable
DROP TABLE "beds";

-- DropTable
DROP TABLE "discharge_cards";

-- DropTable
DROP TABLE "medical_forms";

-- DropTable
DROP TABLE "room_type_configs";

-- DropTable
DROP TABLE "rooms";

-- DropEnum
DROP TYPE "AdmissionStatus";

-- DropEnum
DROP TYPE "BedStatus";

-- AddForeignKey
ALTER TABLE "patient_services" ADD CONSTRAINT "patient_services_patientId_fkey" FOREIGN KEY ("patientId") REFERENCES "patients"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "deposits" ADD CONSTRAINT "deposits_patientId_fkey" FOREIGN KEY ("patientId") REFERENCES "patients"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "final_bills" ADD CONSTRAINT "final_bills_patientId_fkey" FOREIGN KEY ("patientId") REFERENCES "patients"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

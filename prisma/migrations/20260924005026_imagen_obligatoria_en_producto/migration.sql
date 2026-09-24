/*
  Warnings:

  - Made the column `imagen` on table `Producto` required. This step will fail if there are existing NULL values in that column.

*/
-- AlterTable
ALTER TABLE "Producto" ALTER COLUMN "imagen" SET NOT NULL;

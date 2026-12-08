-- AlterTable
ALTER TABLE "Producto" ADD COLUMN     "objetivos" TEXT[] DEFAULT ARRAY[]::TEXT[];

-- Objetivos de los productos existentes (tabla aprobada el 8 dic 2026)
UPDATE "Producto" SET "objetivos" = ARRAY['masa_muscular', 'perdida_peso'] WHERE "nombre" = 'Whey Protein Isolate';
UPDATE "Producto" SET "objetivos" = ARRAY['masa_muscular', 'perdida_peso'] WHERE "nombre" = 'Proteína Vegana Orgánica';
UPDATE "Producto" SET "objetivos" = ARRAY['masa_muscular'] WHERE "nombre" = 'Caseína Micelar';
UPDATE "Producto" SET "objetivos" = ARRAY['masa_muscular', 'rendimiento'] WHERE "nombre" = 'Creatina Monohidratada Micronizada';
UPDATE "Producto" SET "objetivos" = ARRAY['masa_muscular', 'rendimiento'] WHERE "nombre" = 'Creatina HCL';
UPDATE "Producto" SET "objetivos" = ARRAY['rendimiento'] WHERE "nombre" = 'Preentreno Nitro Rush';
UPDATE "Producto" SET "objetivos" = ARRAY['rendimiento'] WHERE "nombre" = 'Beta-Alanina Pura';
UPDATE "Producto" SET "objetivos" = ARRAY['rendimiento'] WHERE "nombre" = 'Multivitamínico Deportivo';
UPDATE "Producto" SET "objetivos" = ARRAY['rendimiento'] WHERE "nombre" = 'Omega 3 Ultra';
UPDATE "Producto" SET "objetivos" = ARRAY['rendimiento'] WHERE "nombre" = 'Vitamina D3 + K2';

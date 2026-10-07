-- AlterTable
ALTER TABLE "DetallePedido" ALTER COLUMN "precioUnitario" SET DATA TYPE DECIMAL(10,2);

-- AlterTable
ALTER TABLE "Pedido" ALTER COLUMN "total" SET DATA TYPE DECIMAL(10,2);

-- AlterTable
ALTER TABLE "Producto" ALTER COLUMN "precioBase" SET DATA TYPE DECIMAL(10,2);

-- AlterTable
ALTER TABLE "Variante" ALTER COLUMN "precio" SET DATA TYPE DECIMAL(10,2);


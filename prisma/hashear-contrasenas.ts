import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../app/generated/prisma/client";
import bcrypt from "bcryptjs";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL});
const prisma = new PrismaClient({ adapter });
const correos = ["admin@suplementos.local", "cliente@suplementos.local"];

/**
 * Script de una sola vez: reemplaza la contraseña en texto plano de los usuarios
 * sembrados por su hash bcrypt, sin tocar los pedidos (el seed los borraría).
 * Uso: npx tsx prisma/hashear-contrasenas.ts
 */
async function main(){
    const hash = await bcrypt.hash("cambiar-en-produccion", 10);

    for(const correo of correos){
        await prisma.usuario.update({
            where: { correo },
            data: { contrasena: hash },
        });
        console.log(`Contraseña hasheada: ${correo}`);
    }
}

main()
    .catch((error) => {
        console.error(error);
        process.exit(1);
    })
    .finally(() => prisma.$disconnect());
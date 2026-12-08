import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../app/generated/prisma/client";
import bcrypt from "bcryptjs";
import type { ObjetivoSlug } from "../lib/objetivos";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

type VarianteSeed = {
  sabor?: string;
  tamano?: string;
  precio: string;
  stock: number;
};

type ProductoSeed = {
  nombre: string;
  descripcion: string;
  categoria: string;
  objetivos: ObjetivoSlug[];
  imagen: string;
  precioBase: string;
  infoNutricional?: string;
  variantes: VarianteSeed[];
};

// Catálogo de prueba. Los precios son de referencia y las imágenes son
// placeholders generados en public/productos/.
const productos: ProductoSeed[] = [
  {
    nombre: "Whey Protein Isolate",
    descripcion:
      "Proteína de suero aislada con filtrado en frío. Absorción rápida y mínimo contenido de lactosa, ideal para el post-entrenamiento.",
    categoria: "proteina",
    objetivos: ["masa_muscular", "perdida_peso"],
    imagen: "/productos/whey-protein-isolate.svg",
    precioBase: "49.90",
    infoNutricional:
      "Por porción (30 g): 120 kcal · 27 g proteína · 1 g grasa · 1 g carbohidratos · 0 g azúcares",
    variantes: [
      { sabor: "Chocolate", tamano: "2 lb", precio: "49.90", stock: 24 },
      { sabor: "Vainilla", tamano: "2 lb", precio: "49.90", stock: 18 },
      { sabor: "Chocolate", tamano: "5 lb", precio: "99.90", stock: 8 },
    ],
  },
  {
    nombre: "Proteína Vegana Orgánica",
    descripcion:
      "Mezcla de proteína de arveja, arroz integral y semilla de zapallo. Sin lácteos, sin soya y apta para dietas veganas.",
    categoria: "proteina",
    objetivos: ["masa_muscular", "perdida_peso"],
    imagen: "/productos/proteina-vegana-organica.svg",
    precioBase: "42.50",
    infoNutricional:
      "Por porción (33 g): 130 kcal · 24 g proteína · 2 g grasa · 4 g carbohidratos · 3 g fibra",
    variantes: [
      { sabor: "Cacao", tamano: "1 kg", precio: "42.50", stock: 15 },
      { sabor: "Frutilla", tamano: "1 kg", precio: "42.50", stock: 11 },
    ],
  },
  {
    nombre: "Caseína Micelar",
    descripcion:
      "Proteína de digestión lenta que libera aminoácidos durante varias horas. Recomendada antes de dormir.",
    categoria: "proteina",
    objetivos: ["masa_muscular"],
    imagen: "/productos/caseina-micelar.svg",
    precioBase: "44.00",
    infoNutricional:
      "Por porción (32 g): 115 kcal · 25 g proteína · 0.5 g grasa · 3 g carbohidratos",
    variantes: [
      { sabor: "Vainilla", tamano: "2 lb", precio: "44.00", stock: 12 },
      { sabor: "Cookies & Cream", tamano: "2 lb", precio: "46.00", stock: 6 },
    ],
  },
  {
    nombre: "Creatina Monohidratada Micronizada",
    descripcion:
      "Creatina micronizada de máxima pureza para aumentar fuerza y volumen muscular. Sin sabor, se mezcla con cualquier bebida.",
    categoria: "creatina",
    objetivos: ["masa_muscular", "rendimiento"],
    imagen: "/productos/creatina-monohidratada.svg",
    precioBase: "24.90",
    infoNutricional: "Por porción (5 g): 5 g creatina monohidratada · 0 kcal",
    variantes: [
      { sabor: "Sin sabor", tamano: "300 g", precio: "24.90", stock: 40 },
      { sabor: "Sin sabor", tamano: "500 g", precio: "36.90", stock: 22 },
    ],
  },
  {
    nombre: "Creatina HCL",
    descripcion:
      "Clorhidrato de creatina con mayor solubilidad que el monohidrato. Requiere dosis menores y no genera retención de líquidos.",
    categoria: "creatina",
    objetivos: ["masa_muscular", "rendimiento"],
    imagen: "/productos/creatina-hcl.svg",
    precioBase: "29.90",
    infoNutricional: "Por porción (2 g): 2 g creatina HCL · 0 kcal",
    variantes: [
      { sabor: "Sin sabor", tamano: "250 g", precio: "29.90", stock: 14 },
    ],
  },
  {
    nombre: "Preentreno Nitro Rush",
    descripcion:
      "Fórmula preentrenamiento con cafeína, citrulina y beta-alanina para energía sostenida y mayor congestión muscular.",
    categoria: "preentreno",
    objetivos: ["rendimiento"],
    imagen: "/productos/preentreno-nitro-rush.svg",
    precioBase: "34.90",
    infoNutricional:
      "Por porción (12 g): 200 mg cafeína · 6 g L-citrulina · 3.2 g beta-alanina · 2 g taurina",
    variantes: [
      { sabor: "Sandía", tamano: "30 servicios", precio: "34.90", stock: 20 },
      { sabor: "Frutos rojos", tamano: "30 servicios", precio: "34.90", stock: 17 },
      { sabor: "Limonada azul", tamano: "30 servicios", precio: "34.90", stock: 0 },
    ],
  },
  {
    nombre: "Beta-Alanina Pura",
    descripcion:
      "Aminoácido que retrasa la fatiga muscular en series de alta intensidad. Se puede combinar con cualquier preentreno.",
    categoria: "preentreno",
    objetivos: ["rendimiento"],
    imagen: "/productos/beta-alanina.svg",
    precioBase: "19.90",
    infoNutricional: "Por porción (3.2 g): 3.2 g beta-alanina · 0 kcal",
    variantes: [
      { sabor: "Sin sabor", tamano: "200 g", precio: "19.90", stock: 26 },
    ],
  },
  {
    nombre: "Multivitamínico Deportivo",
    descripcion:
      "Complejo de 23 vitaminas y minerales formulado para deportistas con alta carga de entrenamiento.",
    categoria: "vitaminas",
    objetivos: ["rendimiento"],
    imagen: "/productos/multivitaminico-deportivo.svg",
    precioBase: "18.50",
    infoNutricional:
      "Por porción (2 cápsulas): vitaminas A, C, D3, E, K, complejo B · zinc · magnesio · selenio",
    variantes: [
      { tamano: "60 cápsulas", precio: "18.50", stock: 35 },
      { tamano: "120 cápsulas", precio: "31.90", stock: 19 },
    ],
  },
  {
    nombre: "Omega 3 Ultra",
    descripcion:
      "Aceite de pescado concentrado con alto aporte de EPA y DHA. Apoya la salud cardiovascular y articular.",
    categoria: "vitaminas",
    objetivos: ["rendimiento"],
    imagen: "/productos/omega-3-ultra.svg",
    precioBase: "22.00",
    infoNutricional:
      "Por porción (1 cápsula): 1000 mg aceite de pescado · 360 mg EPA · 240 mg DHA",
    variantes: [{ tamano: "90 cápsulas", precio: "22.00", stock: 28 }],
  },
  {
    nombre: "Vitamina D3 + K2",
    descripcion:
      "Combinación de D3 y K2 (MK-7) para mejorar la absorción de calcio y la salud ósea.",
    categoria: "vitaminas",
    objetivos: ["rendimiento"],
    imagen: "/productos/vitamina-d3-k2.svg",
    precioBase: "15.90",
    infoNutricional:
      "Por porción (1 cápsula): 4000 UI vitamina D3 · 100 mcg vitamina K2 (MK-7)",
    variantes: [{ tamano: "60 cápsulas", precio: "15.90", stock: 31 }],
  },
];

const usuarios = [
  {
    nombre: "Administrador",
    correo: "admin@suplementos.local",
    contrasena: "cambiar-en-produccion",
    rol: "administrador",
  },
  {
    nombre: "Cliente de prueba",
    correo: "cliente@suplementos.local",
    contrasena: "cambiar-en-produccion",
    rol: "cliente",
    objetivo: "masa_muscular",
  },
];

async function main() {
  const forzar = process.argv.includes("--force");
  const pedidos = await prisma.pedido.count();

  if (pedidos > 0 && !forzar) {
    console.error(
      `Hay ${pedidos} pedido(s) en la base de datos y el seed borraría el catálogo completo.\n` +
        "Si de todas formas quieres regenerarlo: npx prisma db seed -- --force",
    );
    process.exit(1);
  }

  // El catálogo se regenera completo en cada ejecución.
  await prisma.pago.deleteMany();
  await prisma.detallePedido.deleteMany();
  await prisma.pedido.deleteMany();
  await prisma.variante.deleteMany();
  await prisma.producto.deleteMany();

  for (const { variantes, ...producto } of productos) {
    await prisma.producto.create({
      data: { ...producto, variantes: { create: variantes } },
    });
  }

  // Los usuarios se conservan si ya existen.
  for (const usuario of usuarios) {
    await prisma.usuario.upsert({
      where: { correo: usuario.correo },
      update: {},
      create: { ...usuario, contrasena: await bcrypt.hash(usuario.contrasena, 10) },
    });
  }

  const totalVariantes = productos.reduce((n, p) => n + p.variantes.length, 0);
  console.log(
    `Seed listo: ${productos.length} productos, ${totalVariantes} variantes, ${usuarios.length} usuarios.`,
  );
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });

// Regenera db.json con fechas relativas a "ahora", para que la cola de cocina
// siempre se vea viva (pedidos de hace 2, 6, 12 minutos…). Corre al iniciar `npm run api`.
import { writeFileSync } from 'node:fs';

const ago = (min) => new Date(Date.now() - min * 60_000).toISOString();

const menu = [
  { id: 1, name: 'Flat white', price: 62, category: 'café', soldOut: false },
  { id: 2, name: 'Chai latte con leche de avena', price: 74, category: 'té', soldOut: true },
  { id: 3, name: 'Espresso doble', price: 45, category: 'café', soldOut: false },
  { id: 4, name: 'Cold brew de origen Chiapas con espuma de vainilla', price: 85, category: 'café', soldOut: false },
  { id: 5, name: 'Matcha latte', price: 78, category: 'té', soldOut: false },
  { id: 6, name: 'Croissant de mantequilla', price: 48, category: 'panadería', soldOut: false },
  { id: 7, name: 'Concha de vainilla', price: 32, category: 'panadería', soldOut: true },
  { id: 8, name: 'Cappuccino', price: 58, category: 'café', soldOut: false },
  { id: 9, name: 'Latte de lavanda y miel de agave con leche de almendra', price: 82, category: 'café', soldOut: false },
  { id: 10, name: 'Té verde jazmín', price: 52, category: 'té', soldOut: false },
  { id: 11, name: 'Pan de elote con crema de cajeta', price: 44, category: 'panadería', soldOut: false },
  { id: 12, name: 'Brownie de chocolate oscuro y nuez', price: 56, category: 'panadería', soldOut: false },
];

const orders = [
  { id: 101, customer: 'Mariana', items: [{ menuId: 1, qty: 2, notes: 'extra caliente' }], status: 'preparando', createdAt: ago(12) },
  {
    id: 102,
    customer: 'José Guadalupe Hernández Villaseñor',
    items: [
      { menuId: 4, qty: 1, notes: 'poco hielo, sin vainilla, pero con espuma (¿se puede?)' },
      { menuId: 6, qty: 3, notes: '' },
    ],
    status: 'recibido',
    createdAt: ago(7),
  },
  { id: 103, customer: 'Ana', items: [{ menuId: 3, qty: 1, notes: '' }], status: 'listo', createdAt: ago(15) },
  {
    id: 104,
    customer: 'Sofi',
    items: [
      { menuId: 9, qty: 1, notes: 'sin miel!!! (alergia) — y leche tibia, no hirviendo...' },
      { menuId: 8, qty: 2, notes: 'uno descafeinado "si hay"; el otro normal' },
      { menuId: 12, qty: 1, notes: '' },
      { menuId: 11, qty: 1, notes: 'calentar 10 seg. (no más)' },
    ],
    status: 'recibido',
    createdAt: ago(3),
  },
  { id: 105, customer: 'Luis', items: [{ menuId: 5, qty: 1, notes: 'sin azúcar' }], status: 'recibido', createdAt: ago(1) },
  { id: 106, customer: 'Carlos', items: [{ menuId: 10, qty: 1, notes: '' }], status: 'entregado', createdAt: ago(40) },
];

writeFileSync(new URL('../db.json', import.meta.url), JSON.stringify({ menu, orders }, null, 2) + '\n');
console.log('db.json regenerado con datos de ejemplo');

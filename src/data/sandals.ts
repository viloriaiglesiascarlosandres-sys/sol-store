export type SandalCategory = 'Casuales' | 'Elegantes' | 'Deportivas';

export type PriceRangeKey = 'all' | 'under-55' | '55-70' | 'over-70';

export interface SandalProduct {
  id: string;
  name: string;
  category: SandalCategory;
  price: number;
  originalPrice?: number;
  discountPercent?: number;
  isOffer: boolean;
  colorName: string;
  colorHex: string;
  sizes: number[];
  material: string;
  heelHeight: string;
  description: string;
  image: string;
}

export interface CartItem {
  product: SandalProduct;
  size: number;
  quantity: number;
}

export const WHATSAPP_PHONE = '573001234567';
export const FREE_SHIPPING_THRESHOLD = 80;
export const FLAT_SHIPPING_COST = 6;

export const HERO_IMAGE = '/src/assets/images/hero_soleil_editorial_1795885744266.jpg';

export const SANDALS: SandalProduct[] = [
  {
    id: 'soleil-perla-rosa',
    name: 'Soleil Perla Rosa',
    category: 'Elegantes',
    price: 68,
    originalPrice: 85,
    discountPercent: 20,
    isOffer: true,
    colorName: 'Rosado Rubor',
    colorHex: '#E8A8B8',
    sizes: [35, 36, 37, 38, 39, 40],
    material: 'Satén italiano y plantilla acolchada en piel suave',
    heelHeight: 'Tacón estilizado 7.5 cm',
    description:
      'Nuestra silueta insignia para celebraciones y noches de verano. Combina tiras cruzadas en satén rosado con una delicada hebilla de perlas y soporte ergonómico para bailar toda la noche.',
    image: '/src/assets/images/hero_soleil_editorial_1795885744266.jpg',
  },
  {
    id: 'brisa-marfil',
    name: 'Brisa Marfil',
    category: 'Casuales',
    price: 46,
    isOffer: false,
    colorName: 'Blanco Marfil',
    colorHex: '#F7F5F2',
    sizes: [35, 36, 37, 38, 39, 40],
    material: 'Cuero vegano trenzado a mano y suela antideslizante',
    heelHeight: 'Base plana 1.5 cm',
    description:
      'Sandalia tipo slide en blanco puro con tiras anchas trenzadas que abrazan el empeine sin rozaduras. Ideal para paseos urbanos, escapadas de fin de semana y días soleados.',
    image: '/src/assets/images/sandal_casual_blanca_1795885744729.jpg',
  },
  {
    id: 'alba-lavanda',
    name: 'Alba Lavanda',
    category: 'Casuales',
    price: 48,
    originalPrice: 64,
    discountPercent: 25,
    isOffer: true,
    colorName: 'Lila Pastel',
    colorHex: '#C8AEE2',
    sizes: [35, 36, 37, 38, 39],
    material: 'Gamuza suave lavanda con correa ajustable al tobillo',
    heelHeight: 'Plataforma ligera 3.5 cm',
    description:
      'Diseño juvenil que equilibra altura sutil y ligereza absoluta. Su plantilla con memoria se adapta a la pisada mientras el tono lila aporta un toque fresco a cualquier conjunto.',
    image: '/src/assets/images/sandal_casual_lila_1795885745066.jpg',
  },
  {
    id: 'noche-ciruela',
    name: 'Noche Ciruela',
    category: 'Elegantes',
    price: 78,
    isOffer: false,
    colorName: 'Morado Ciruela',
    colorHex: '#4C1D4B',
    sizes: [36, 37, 38, 39, 40],
    material: 'Gamuza aterciopelada ciruela y hebilla champán',
    heelHeight: 'Tacón fino 8.5 cm',
    description:
      'Elegancia profunda en morado ciruela para eventos formales y cenas especiales. Su corte minimalista estiliza la pierna y ofrece sujeción firme en el tobillo.',
    image: '/src/assets/images/sandal_elegante_morado_1795885745778.jpg',
  },
  {
    id: 'senda-rosa',
    name: 'Senda Rosa',
    category: 'Deportivas',
    price: 54,
    originalPrice: 65,
    discountPercent: 17,
    isOffer: true,
    colorName: 'Blanco y Rosado',
    colorHex: '#EC8CA6',
    sizes: [35, 36, 37, 38, 39, 40],
    material: 'Cintas técnicas repelentes al agua y suela EVA',
    heelHeight: 'Suela anatómica 3 cm',
    description:
      'Pensada para mujeres activas que no renuncian al estilo. Triple ajuste rápido, soporte de arco acolchado y tracción segura para caminatas largas o viajes.',
    image: '/src/assets/images/sandal_deportiva_rosa_1795885746725.jpg',
  },
  {
    id: 'bruma-violeta',
    name: 'Bruma Violeta',
    category: 'Deportivas',
    price: 62,
    isOffer: false,
    colorName: 'Lavanda y Blanco',
    colorHex: '#9E7BD8',
    sizes: [35, 36, 37, 38, 39, 40],
    material: 'Malla deportiva transpirable y amortiguación de doble densidad',
    heelHeight: 'Suela amortiguada 3.5 cm',
    description:
      'Ultra ligera y fresca para jornadas intensas. Combina correas en morado lavanda sobre base blanca impecable con tecnología de retorno de energía en cada paso.',
    image: '/src/assets/images/sandal_deportiva_morado_1795885746714.jpg',
  },
];

export function formatPrice(amount: number): string {
  return `$${amount.toFixed(2)}`;
}

export function buildWhatsAppOrderText(
  items: CartItem[],
  subtotal: number,
  shipping: number,
  total: number,
  customerName?: string,
  customerCity?: string
): string {
  const lines: string[] = [
    '¡Hola Soleil Store! Me gustaría realizar el siguiente pedido:',
    '',
  ];

  items.forEach((item, index) => {
    const lineTotal = item.product.price * item.quantity;
    lines.push(
      `${index + 1}. ${item.product.name} (${item.product.colorName}) · Talla ${item.size} · Cant: ${item.quantity} — ${formatPrice(lineTotal)}`
    );
  });

  lines.push('');
  lines.push(`Subtotal: ${formatPrice(subtotal)}`);
  lines.push(
    `Envío: ${shipping === 0 ? 'Gratis' : formatPrice(shipping)}`
  );
  lines.push(`Total del pedido: ${formatPrice(total)}`);

  if (customerName?.trim() || customerCity?.trim()) {
    lines.push('');
    if (customerName?.trim()) lines.push(`Nombre: ${customerName.trim()}`);
    if (customerCity?.trim()) lines.push(`Ciudad / Dirección: ${customerCity.trim()}`);
  }

  lines.push('');
  lines.push('Quedo atenta para confirmar disponibilidad y pago. ¡Gracias!');

  return lines.join('\n');
}

export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${WHATSAPP_PHONE}?text=${encodeURIComponent(message)}`;
}

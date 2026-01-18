// Константы для типов доставки
export interface DeliveryType {
  id: string;
  name: string;
  description: string;
  cost: number;
  delivery_time: string;
}

export const DELIVERY_TYPES: DeliveryType[] = [
  {
    id: 'courier',
    name: 'Курьерская доставка',
    description: 'Доставка курьером по городу в течение 1-2 дней',
    cost: 500,
    delivery_time: '1-2 дня'
  },
  {
    id: 'post',
    name: 'Почта России',
    description: 'Доставка почтой в любую точку России',
    cost: 350,
    delivery_time: '5-7 дней'
  },
  {
    id: 'pickup',
    name: 'Самовывоз',
    description: 'Бесплатный самовывоз из пункта выдачи',
    cost: 0,
    delivery_time: 'В день заказа'
  },
  {
    id: 'express',
    name: 'Экспресс-доставка',
    description: 'Срочная доставка в день заказа',
    cost: 1000,
    delivery_time: 'В течение дня'
  }
];

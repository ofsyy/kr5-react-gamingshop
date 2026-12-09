import { useEffect, useState } from 'react';
import products from './products.json';

export { products };
export const productById = Object.fromEntries(products.map(product => [product.id, product]));
export const money = amount => amount.toLocaleString('ru-RU') + ' ₽';
export const productLink = id => '#/product/' + id;
export const imageUrl = product => import.meta.env.BASE_URL + product.image;
export const categories = { audio: 'Аудио', periphery: 'Периферия', video: 'Видео' };
export const shipping = {
  courier: {title: 'Курьер по Москве', fee: 500},
  post: {title: 'Почта по России', fee: 350},
  pickup: {title: 'Самовывоз', fee: 0}
};
export const freeShippingFrom = 10_000;

export function useSavedState(key, initialValue) {
  const [value, setValue] = useState(() => {
    try { return JSON.parse(localStorage.getItem('kr5-' + key)) ?? initialValue; }
    catch { return initialValue; }
  });
  useEffect(() => {
    try { localStorage.setItem('kr5-' + key, JSON.stringify(value)); }
    catch { /* Сайт продолжает работать, если хранилище недоступно. */ }
  }, [key, value]);
  return [value, setValue];
}

export function useRoute() {
  const read = () => window.location.hash.slice(2) || 'home';
  const [route, setRoute] = useState(read);
  useEffect(() => {
    function navigate() {
      setRoute(read());
      window.scrollTo({top: 0, behavior: 'instant'});
    }
    window.addEventListener('hashchange', navigate);
    return () => window.removeEventListener('hashchange', navigate);
  }, []);
  return route.split('/');
}

export function calculateOrder(lines, method, promo) {
  const subtotal = lines.reduce((sum, line) => sum + line.product.price * line.qty, 0);
  const savings = lines.reduce((sum, {product, qty}) =>
    sum + Math.max(0, product.oldPrice - product.price) * qty, 0);
  const delivery = subtotal > 0 && subtotal < freeShippingFrom ? shipping[method].fee : 0;
  const promoValid = promo === 'GAME5';
  const discount = promoValid ? Math.floor(subtotal * 0.05) : 0;
  return {
    subtotal, savings, delivery, discount, promoValid,
    remaining: Math.max(0, freeShippingFrom - subtotal),
    total: subtotal + delivery - discount
  };
}

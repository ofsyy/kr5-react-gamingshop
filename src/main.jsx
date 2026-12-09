import React, {useCallback, useEffect, useState} from 'react';
import {createRoot} from 'react-dom/client';
import {Catalog, Dialog, ProductPage} from './Catalog.jsx';
import {OrderPage} from './Order.jsx';
import {Reviews} from './Reviews.jsx';
import {About, Contacts, Home} from './Pages.jsx';
import {calculateOrder, imageUrl, money, productById, productLink, useRoute, useSavedState} from './shop.js';
import './custom.css';
import './edition.css';
import './shop.css';

const menu = [['home','Главная'], ['catalog','Каталог'], ['about','О магазине'], ['reviews','Отзывы'], ['contacts','Контакты']];

function App() {
  const [route,id] = useRoute();
  const [theme,setTheme] = useSavedState('theme','light');
  const [favorites,setFavorites] = useSavedState('favorites',[]);
  const [compared,setCompared] = useSavedState('compare',[]);
  const [recent,setRecent] = useSavedState('recent',[]);
  const [cart,setCart] = useSavedState('cart',{});
  const [promo,setPromo] = useSavedState('promo','');
  const [delivery,setDelivery] = useSavedState('delivery','courier');
  const [reviews,setReviews] = useSavedState('reviews',[]);
  const [quickId,setQuickId] = useState(null);
  const [message,setMessage] = useState('');
  const [menuOpen,setMenuOpen] = useState(false);
  const quick = productById[quickId];

  useEffect(() => {
    document.documentElement.dataset.bsTheme = theme;
  }, [theme]);
  useEffect(() => {
    const title = route === 'product' ? productById[id]?.title :
      menu.find(([key]) => key === route)?.[1] || (route === 'cart' ? 'Корзина' : 'Оформление заказа');
    document.title = route === 'home' ? 'GamingShop — техника для игр и стримов' : (title || 'Товар не найден') + ' — GamingShop';
    if (route === 'home' && id === 'faq') document.getElementById('faq')?.scrollIntoView();
    setMenuOpen(false);
    setQuickId(null);
  }, [route,id]);
  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => setMessage(''),2200);
    return () => clearTimeout(timer);
  }, [message]);

  const remember = useCallback(id => {
    setRecent(current => [id,...current.filter(key => key !== id)].slice(0,3));
  }, [setRecent]);
  function add(id,qty = 1) {
    setCart(current => ({...current,[id]:(current[id] || 0) + qty}));
    setMessage('Товар добавлен в корзину');
  }
  function changeQty(id,delta) {
    setCart(current => {
      const next = {...current};
      const qty = (next[id] || 0) + delta;
      if (qty > 0) next[id] = qty;
      else delete next[id];
      return next;
    });
  }
  function remove(id) {
    setCart(current => {
      const next = {...current};
      delete next[id];
      return next;
    });
  }
  function toggleTheme() {
    setTheme(theme === 'light' ? 'dark' : 'light');
  }

  function toggleFavorite(id) {
    setFavorites(current => {
      if (current.includes(id)) {
        return current.filter(itemId => itemId !== id);
      }
      return [...current, id];
    });
  }

  function toggleCompared(id) {
    setCompared(current => {
      if (current.includes(id)) {
        return current.filter(itemId => itemId !== id);
      }
      if (current.length >= 3) return current;
      return [...current, id];
    });
  }

  function addReview(review) {
    setReviews(current => [review, ...current]);
  }

  const lines = Object.entries(cart).filter(([key,qty]) => productById[key] && qty > 0)
    .map(([key,qty]) => ({product:productById[key],qty}));
  const count = lines.reduce((sum,line) => sum + line.qty,0);
  const shop = {
    favorites, compared, recent:recent.filter(key => productById[key]),
    toggleFavorite, toggleCompared,
    clearCompared:() => setCompared([]),
    remember, add, changeQty, remove, lines, promo, setPromo, delivery, setDelivery,
    openQuickView:key => { remember(key); setQuickId(key); },
    totals:calculateOrder(lines,delivery,promo),
    finishOrder:() => { setCart({});setPromo(''); }
  };

  let content;
  switch (route) {
    case 'catalog': content = <Catalog key={id || 'all'} initialCategory={id} shop={shop}/>;break;
    case 'product': content = <ProductPage key={id} id={id} shop={shop}/>;break;
    case 'cart': content = <OrderPage key="cart" shop={shop}/>;break;
    case 'order': content = <OrderPage key="order" shop={shop} checkout/>;break;
    case 'reviews': content = <Reviews reviews={reviews} addReview={addReview}/>;break;
    case 'about': content = <About/>;break;
    case 'contacts': content = <Contacts/>;break;
    default: content = <Home shop={shop}/>;
  }

  return <>
    <header className="header sticky-top">
      <div className="container shop-header">
        <a className="navbar-brand header__logo" href="#/home"><i className="bi bi-bag me-2" aria-hidden="true"/>GamingShop</a>
        <nav className={'shop-navigation' + (menuOpen ? ' is-open' : '')} id="site-menu" aria-label="Главная навигация">
          {menu.map(([key,label]) => <a href={'#/'+key} className={'nav-link' + (route === key ? ' active' : '')}
            aria-current={route === key ? 'page' : undefined} key={key}>{label}</a>)}
        </nav>
        <div className="shop-header-actions">
          <button className="theme-button" type="button" aria-label="Тёмная тема" aria-pressed={theme === 'dark'} onClick={toggleTheme}>{theme === 'dark' ? '☀' : '☾'}</button>
          <a className="btn btn--gold rounded-pill" href="#/cart" aria-label={'Корзина, товаров: ' + count}><i className="bi bi-bag" aria-hidden="true"/> <span className="cart-word">Корзина</span> {count}</a>
          <button className="btn btn--outline menu-toggle" type="button" aria-label="Меню" aria-controls="site-menu" aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}><i className="bi bi-list" aria-hidden="true"/></button>
        </div>
      </div>
    </header>
    {content}
    <footer className="footer py-5">
      <div className="container">
        <div className="row g-4">
          <div className="col-12 col-md-5">
            <a className="navbar-brand header__logo fs-4" href="#/home"><i className="bi bi-bag me-2" aria-hidden="true"/>GamingShop</a>
            <p className="text-body-secondary mt-3 mb-0">Магазин техники для игр, стримов и работы.</p>
          </div>
          <nav className="col-12 col-sm-5 col-md-3" aria-labelledby="footer-shopping">
            <h2 className="footer__title" id="footer-shopping">Покупателям</h2>
            <ul className="list-unstyled mb-0">
              <li className="mb-2"><a className="footer__link" href="#/catalog">Каталог</a></li>
              <li className="mb-2"><a className="footer__link" href="#/cart">Корзина</a></li>
              <li className="mb-2"><a className="footer__link" href="#/about">О магазине</a></li>
              <li className="mb-2"><a className="footer__link" href="#/reviews">Отзывы</a></li>
              <li><a className="footer__link" href="#/home/faq" onClick={() => {
                if (route === 'home' && id === 'faq') document.getElementById('faq')?.scrollIntoView();
              }}>Доставка и возврат</a></li>
            </ul>
          </nav>
          <div className="col-12 col-sm-7 col-md-4">
            <h2 className="footer__title"><a className="text-reset text-decoration-none" href="#/contacts">Контакты</a></h2>
            <ul className="list-unstyled mb-0">
              <li className="mb-2 text-body-secondary"><i className="bi bi-geo-alt me-1" aria-hidden="true"/> Москва, ул. Магазинная, 1</li>
              <li className="mb-2"><a className="footer__link" href="tel:+74951234567"><i className="bi bi-telephone me-1" aria-hidden="true"/> +7 (495) 123-45-67</a></li>
              <li className="mb-2 text-body-secondary"><i className="bi bi-clock me-1" aria-hidden="true"/> Ежедневно 10:00–21:00</li>
              <li><a className="footer__link" href="mailto:info@shopproject.ru"><i className="bi bi-envelope me-1" aria-hidden="true"/> info@shopproject.ru</a></li>
            </ul>
          </div>
        </div>
        <hr/>
        <p className="text-body-secondary small mb-0">© 2026 GamingShop. Все права защищены.</p>
      </div>
    </footer>
    <div className="shop-toast" role="status">{message}</div>
    {quick && <Dialog title={quick.title} onClose={() => setQuickId(null)}>
      <div className="row g-4 align-items-center">
        <div className="col-md-6"><img className="quick-image" src={imageUrl(quick)} alt={quick.imageAlt}/></div>
        <div className="col-md-6"><p>{quick.description}</p><p className="product__price">{money(quick.price)}</p>
          <div className="d-flex gap-2 flex-wrap">
            <a className="btn btn--outline rounded-pill" href={productLink(quick.id)} onClick={() => setQuickId(null)}>Открыть товар</a>
            <button className="btn btn--gold rounded-pill" onClick={() => {add(quick.id);setQuickId(null);}}>В корзину</button>
          </div>
        </div>
      </div>
    </Dialog>}
  </>;
}

createRoot(document.getElementById('root')).render(<App/>);

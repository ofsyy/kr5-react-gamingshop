import React, {useEffect, useRef, useState} from 'react';
import {categories, imageUrl, money, productById, productLink, products} from './shop.js';

export function Dialog({title, onClose, children}) {
  const element = useRef(null);
  useEffect(() => {
    const dialog = element.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return <dialog className="shop-dialog box" ref={element} onClose={onClose} aria-label={title}>
    <div className="d-flex align-items-start gap-3 justify-content-between mb-3">
      <h2 className="h5 mb-0">{title}</h2>
      <button type="button" className="btn-close" aria-label="Закрыть" onClick={onClose}/>
    </div>
    {children}
  </dialog>;
}

export function Card({product, shop, compare = false}) {
  const favorite = shop.favorites.includes(product.id);
  const checked = shop.compared.includes(product.id);
  return <article className="card product-card h-100">
    <div className="product-card__image-wrap">
      <a href={productLink(product.id)} className="product-card__image-link">
        <img src={imageUrl(product)} alt={product.imageAlt} className="product-card__image" loading="lazy"/>
      </a>
      {product.badge && <span className="badge badge--gold product-card__badge">{product.badge}</span>}
      <button type="button" className="favorite-button" aria-pressed={favorite}
        aria-label={'В избранное — ' + product.title} onClick={() => shop.toggleFavorite(product.id)}>{favorite ? '♥' : '♡'}</button>
    </div>
    <div className="card-body">
      <p className="product-card__category mb-1">{product.group}</p>
      <h3 className="card-title h5"><a href={productLink(product.id)} className="link-body-emphasis text-decoration-none">{product.title}</a></h3>
      <p className="card-text text-body-secondary">{product.description}</p>
      {compare && <label className="form-check mb-0">
        <input className="form-check-input" type="checkbox" checked={checked}
          aria-label={'Сравнить ' + product.title} disabled={!checked && shop.compared.length === 3}
          onChange={() => shop.toggleCompared(product.id)}/>Сравнить
      </label>}
    </div>
    <div className="card-footer product-card__footer">
      <span className="product-card__price">{product.oldPrice > product.price && <del className="product-card__old-price">{money(product.oldPrice)}</del>}{money(product.price)}</span>
      <div className="card-actions">
        <button className="btn btn--outline btn-sm rounded-pill" type="button"
          aria-label={'Быстрый просмотр — ' + product.title} onClick={() => shop.openQuickView(product.id)}><i className="bi bi-eye" aria-hidden="true"/></button>
        <button className="btn btn--gold btn-sm rounded-pill" type="button" disabled={!product.isAvailable}
          onClick={() => shop.add(product.id)}>В корзину</button>
      </div>
    </div>
  </article>;
}

export function Catalog({shop, initialCategory}) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState(initialCategory || '');
  const [sort, setSort] = useState('popular');
  const [maxPrice, setMaxPrice] = useState(55000);
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [compareOpen, setCompareOpen] = useState(false);
  const visible = products.filter(product =>
    product.title.toLowerCase().includes(search.trim().toLowerCase())
    && (!category || product.category === category)
    && product.price <= maxPrice
    && (!onlyFavorites || shop.favorites.includes(product.id)));
  visible.sort((a, b) => {
    if (sort === 'cheap') return a.price - b.price;
    if (sort === 'expensive') return b.price - a.price;
    if (sort === 'name') return a.title.localeCompare(b.title, 'ru');
    return b.popular - a.popular;
  });
  function reset() {
    setSearch(''); setCategory(''); setSort('popular'); setMaxPrice(55000); setOnlyFavorites(false);
  }
  return <main id="content" className="section container">
    <span className="section__label">GamingShop</span><h1 className="section__title">Каталог товаров</h1>
    <form className="box h-auto catalog-controls mb-4" onSubmit={event => event.preventDefault()}>
      <label>Поиск<input type="search" className="form-control" placeholder="Название товара" value={search} onChange={e => setSearch(e.target.value)}/></label>
      <label>Категория<select className="form-select" value={category} onChange={e => setCategory(e.target.value)}>
        <option value="">Все товары</option>{Object.entries(categories).map(([id,title]) => <option key={id} value={id}>{title}</option>)}
      </select></label>
      <label>Сортировка<select className="form-select" value={sort} onChange={e => setSort(e.target.value)}>
        <option value="popular">По популярности</option><option value="cheap">Сначала дешевле</option>
        <option value="expensive">Сначала дороже</option><option value="name">По названию</option>
      </select></label>
      <label>Цена до {money(maxPrice)}<input className="form-range" type="range" min="1000" max="55000" step="1000" value={maxPrice} onChange={e => setMaxPrice(Number(e.target.value))}/></label>
      <label className="d-flex gap-2 align-items-center"><input className="form-check-input mt-0" type="checkbox" checked={onlyFavorites} onChange={e => setOnlyFavorites(e.target.checked)}/>Только избранное</label>
      <button className="btn btn--outline rounded-pill" type="button" onClick={reset}>Сбросить фильтры</button>
    </form>
    <div className="d-flex flex-wrap align-items-center gap-3 mb-3">
      <span role="status">Найдено товаров: <strong>{visible.length}</strong></span>
      <button className="btn btn--outline rounded-pill" disabled={shop.compared.length < 2} onClick={() => setCompareOpen(true)}>Сравнить ({shop.compared.length})</button>
      {shop.compared.length > 0 && <button className="btn btn--outline btn-sm rounded-pill" onClick={shop.clearCompared}>Очистить сравнение</button>}
    </div>
    <div className="items-grid">{visible.map(product => <Card key={product.id} product={product} shop={shop} compare/>)}</div>
    {!visible.length && <div className="box h-auto"><h2 className="h5">Товары не найдены</h2><p>Измените запрос или сбросьте фильтры.</p><button className="btn btn--outline rounded-pill" onClick={reset}>Сбросить</button></div>}
    {shop.recent.length > 0 && <section className="mt-5">
      <h2 className="section__title">Недавно смотрели</h2>
      <div className="d-flex flex-wrap gap-2">{shop.recent.map(id => <a key={id} className="btn btn--outline rounded-pill" href={productLink(id)}>{productById[id].title}</a>)}</div>
    </section>}
    {compareOpen && <Comparison ids={shop.compared} onClose={() => setCompareOpen(false)}/>}
  </main>;
}

function Comparison({ids,onClose}) {
  const selected = ids.map(id => productById[id]);
  const rows = [
    ['Категория', p => p.group], ['Цена', p => money(p.price)],
    ['Наличие', p => p.isAvailable ? 'В наличии' : 'Под заказ'], ['Описание', p => p.description]
  ];
  return <Dialog title="Сравнение товаров" onClose={onClose}>
    <div className="table-responsive" tabIndex={0} aria-label="Таблица сравнения">
      <table className="table comparison-table">
        <thead><tr><th scope="col">Параметр</th>{selected.map(p => <th scope="col" key={p.id}><a href={productLink(p.id)} onClick={onClose}>{p.title}</a></th>)}</tr></thead>
        <tbody>{rows.map(([title,value]) => <tr key={title}><th scope="row">{title}</th>{selected.map(p => <td key={p.id}>{value(p)}</td>)}</tr>)}</tbody>
      </table>
    </div>
  </Dialog>;
}

export function ProductPage({id,shop}) {
  const product = productById[id];
  const [qty,setQty] = useState(1);
  const [tab,setTab] = useState('description');
  const {remember} = shop;
  useEffect(() => { if (product) remember(id); }, [id, product, remember]);
  if (!product) return <main className="section container" id="content"><h1>Товар не найден</h1><a href="#/catalog">Вернуться в каталог</a></main>;
  const related = products.filter(p => p.id !== id).sort((a,b) => Number(b.category === product.category) - Number(a.category === product.category)).slice(0,3);
  return <main className="section container" id="content">
    <a href="#/catalog">Каталог</a>
    <div className="row g-4 align-items-center mt-1 mb-5">
      <div className="col-lg-6">
        <span className="section__label">{product.group}</span>
        <h1 className="section__title mb-3">{product.title}</h1>
        <p className="hero__text">{product.description}</p>
        <p className="product__price">{money(product.price)}</p>
        <div className="d-flex flex-wrap gap-2">
          <button className="btn btn--outline" aria-label="Меньше" disabled={qty === 1} onClick={() => setQty(qty - 1)}>−</button>
          <span className="qty-value" aria-label="Количество">{qty}</span>
          <button className="btn btn--outline" aria-label="Больше" disabled={qty === 10} onClick={() => setQty(qty + 1)}>+</button>
          <button className="btn btn--gold rounded-pill" onClick={() => shop.add(id,qty)}>В корзину</button>
        </div>
      </div>
      <div className="col-lg-6"><div className="product__gallery"><img className="product__image" src={imageUrl(product)} alt={product.imageAlt}/></div></div>
    </div>
    <section className="box h-auto mb-5">
      <div className="d-flex gap-2 flex-wrap mb-3">
        <button className="btn btn--outline rounded-pill" aria-pressed={tab === 'description'} onClick={() => setTab('description')}>Описание</button>
        <button className="btn btn--outline rounded-pill" aria-pressed={tab === 'delivery'} onClick={() => setTab('delivery')}>Доставка</button>
      </div>
      <p className="mb-0">{tab === 'description' ? product.description : 'Курьер по Москве, почта по России или самовывоз. Доставка бесплатна от 10 000 ₽.'}</p>
    </section>
    <h2 className="section__title">С этим товаром покупают</h2>
    <div className="items-grid">{related.map(p => <Card product={p} key={p.id} shop={shop}/>)}</div>
  </main>;
}

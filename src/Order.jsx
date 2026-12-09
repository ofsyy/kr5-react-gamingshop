import React, {useState} from 'react';
import {freeShippingFrom, imageUrl, money, productLink, shipping} from './shop.js';

export function OrderPage({shop, checkout = false}) {
  const [draft,setDraft] = useState(shop.promo);
  const [success,setSuccess] = useState(false);
  const [validated,setValidated] = useState(false);
  const {lines, totals, delivery} = shop;

  function placeOrder(event) {
    event.preventDefault();
    setValidated(true);
    if (!event.currentTarget.checkValidity() || !lines.length) return;
    event.currentTarget.reset();
    shop.finishOrder();
    setDraft('');
    setValidated(false);
    setSuccess(true);
  }

  if (checkout && success) return <main className="section container" id="content">
    <h1 className="section__title">Учебный заказ оформлен</h1>
    <div className="alert alert-success" role="status">Форма проверена. Корзина очищена.</div>
    <a href="#/catalog" className="btn btn--gold rounded-pill">Вернуться в каталог</a>
  </main>;

  return <main className="section container" id="content">
    <h1 className="section__title">{checkout ? 'Оформление заказа' : 'Корзина'}</h1>
    <div className="row g-4">
      <div className="col-lg-7">
        <section className="box h-auto">
          <h2 className="h5">Товары</h2>
          {lines.map(({product,qty}) => <article className="cart-item" key={product.id}>
            <a href={productLink(product.id)}><img className="cart-item__image" src={imageUrl(product)} alt={product.imageAlt}/></a>
            <div className="cart-item__info"><a href={productLink(product.id)} className="cart-item__name">{product.title}</a><div className="cart-item__price">{money(product.price)} за шт.</div></div>
            <div className="input-group input-group-sm qty">
              <button className="btn btn--outline" aria-label={'Меньше — ' + product.title} onClick={() => shop.changeQty(product.id,-1)}>−</button>
              <span className="form-control">{qty}</span>
              <button className="btn btn--outline" aria-label={'Больше — ' + product.title} onClick={() => shop.changeQty(product.id,1)}>+</button>
            </div>
            <strong className="cart-item__sum">{money(product.price * qty)}</strong>
            <button className="btn btn--outline rounded-circle" aria-label={'Удалить — ' + product.title} onClick={() => shop.remove(product.id)}>×</button>
          </article>)}
          {!lines.length && <p className="mb-0">Корзина пока пуста. <a href="#/catalog">Перейти в каталог</a></p>}
        </section>
        {checkout && <form id="checkout-form" noValidate className={'box h-auto mt-4 ' + (validated ? 'was-validated' : '')} onSubmit={placeOrder}>
          <h2 className="h5">Данные для доставки</h2>
          <div className="row g-3">
            <label className="col-md-6">Имя<input name="name" className="form-control" required minLength={2} autoComplete="name"/><span className="invalid-feedback">Введите имя.</span></label>
            <label className="col-md-6">Телефон<input name="phone" className="form-control" type="tel" inputMode="tel" pattern="[0-9]{10}" placeholder="9001234567" required/><span className="invalid-feedback">Введите 10 цифр.</span></label>
            <label className="col-md-6">Электронная почта<input name="email" className="form-control" type="email" required autoComplete="email"/><span className="invalid-feedback">Введите корректную почту.</span></label>
            {delivery !== 'pickup' && <label className="col-md-6">Адрес<input name="address" className="form-control" required minLength={5} autoComplete="street-address"/><span className="invalid-feedback">Введите адрес доставки.</span></label>}
            <label className="col-12"><input type="checkbox" required className="form-check-input me-2"/>Подтверждаю учебное оформление<span className="invalid-feedback">Поставьте галочку для продолжения.</span></label>
          </div>
          {validated && !lines.length && <p className="text-danger mt-3 mb-0" role="alert">Добавьте товар в корзину.</p>}
        </form>}
      </div>
      <div className="col-lg-5">
        <section className="box h-auto summary sticky-lg-top">
          <h2 className="h5">Ваш заказ</h2>
          <label className="d-block mb-2">Способ доставки
            <select className="form-select" value={delivery} onChange={e => shop.setDelivery(e.target.value)}>
              {Object.entries(shipping).map(([key,option]) => <option value={key} key={key}>{option.title} — {option.fee ? money(option.fee) : 'бесплатно'}</option>)}
            </select>
          </label>
          <progress className="shipping-progress" max={freeShippingFrom} value={freeShippingFrom - totals.remaining} aria-label="До бесплатной доставки"/>
          <p className="trust mb-2">{totals.remaining ? 'До бесплатной доставки ' + money(totals.remaining) : 'Бесплатная доставка доступна'}</p>
          <div className="summary__row"><span>Товары</span><span>{money(totals.subtotal)}</span></div>
          <div className="summary__row"><span>Доставка</span><span>{totals.delivery ? money(totals.delivery) : 'бесплатно'}</span></div>
          {totals.savings > 0 && <div className="summary__row"><span>Экономия на товарах</span><span>{money(totals.savings)}</span></div>}
          <form className="mb-3" onSubmit={e => {e.preventDefault(); shop.setPromo(draft.trim().toUpperCase());}}>
            <label className="d-block">Промокод<input className="form-control" value={draft} onChange={e => setDraft(e.target.value)} placeholder="GAME5" maxLength={24}/></label>
            <div className="d-flex gap-2 mt-2">
              <button className="btn btn--outline rounded-pill">Применить</button>
              {shop.promo && <button className="btn btn--outline rounded-pill" type="button" onClick={() => {setDraft('');shop.setPromo('');}}>Убрать</button>}
            </div>
            {shop.promo && <p role="status" className="trust mt-2 mb-0">{totals.promoValid ? 'Промокод применён. Скидка 5%.' : 'Промокод не найден.'}</p>}
          </form>
          {totals.discount > 0 && <div className="summary__row"><span>Скидка по промокоду</span><span>−{money(totals.discount)}</span></div>}
          <div className="summary__total"><strong>Итого</strong><strong className="summary__price" data-order-total>{money(totals.total)}</strong></div>
          {checkout ? <button type="submit" form="checkout-form" className="btn btn--gold rounded-pill mt-3">Оформить учебный заказ</button>
            : lines.length > 0 && <a className="btn btn--gold rounded-pill mt-3" href="#/order">Перейти к оформлению</a>}
        </section>
      </div>
    </div>
  </main>;
}

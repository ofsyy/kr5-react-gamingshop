import React, {useState} from 'react';
import {Card} from './Catalog.jsx';
import {categories,imageUrl,productById,productLink} from './shop.js';

const faq = [
  ['Сколько идёт доставка?', 'По Москве курьер обычно привозит заказ на следующий день. Доставка почтой занимает от 2 до 5 дней. Самовывоз бесплатный. Для заказов от 10 000 ₽ доставка бесплатна.'],
  ['Можно ли вернуть товар?', 'Свяжитесь с магазином в течение 14 дней после получения. Укажите товар и номер заказа. Сохраните упаковку, комплект и документы о покупке.'],
  ['Есть ли гарантия?', 'Гарантия в учебном каталоге составляет 12 месяцев. В обращении укажите модель и опишите неисправность.'],
  ['Как оплатить заказ?', 'Добавьте товары в корзину и укажите способ доставки. Форма показывает сумму и подтверждение учебного заказа. Оплата на сайте не списывается.']
];

export function Home({shop}) {
  const [question,setQuestion] = useState(0);
  const featured = ['headphones','mouse','keyboard'].map(id => productById[id]);

  return <main id="content">
    <section className="hero">
      <div className="container">
        <div className="row align-items-center g-5">
          <div className="col-lg-6">
            <span className="badge rounded-pill badge--soft mb-3"><i className="bi bi-truck me-1" aria-hidden="true"/>Доставка бесплатно от 10 000 ₽</span>
            <p className="hero__eyebrow">Игровая периферия</p>
            <h1 className="hero__title">Собери свой<br/><span className="accent-text">сетап</span></h1>
            <p className="hero__text">Наушники, микрофоны, клавиатуры и мониторы для игр, стримов и работы.</p>
            <a className="btn btn--gold rounded-pill px-4" href="#/catalog">Перейти в каталог</a>
          </div>
          <div className="col-lg-6">
            <div className="hero__grid">
              <a className="hero__tile hero__lead" href={productLink('headphones')}><img src={imageUrl(productById.headphones)} alt={productById.headphones.imageAlt}/><span className="hero-caption">Beyerdynamic · DT 1990 Pro</span></a>
              <a className="hero__tile" href={productLink('dualsense')}><img src={imageUrl(productById.dualsense)} alt={productById.dualsense.imageAlt}/></a>
              <a className="hero__tile" href={productLink('kingston-xs1000r')}><img src={imageUrl(productById['kingston-xs1000r'])} alt={productById['kingston-xs1000r'].imageAlt}/></a>
              <a className="hero__tile hero__tile--gold text-decoration-none" href={productLink('mouse')}><span className="h3 fw-bold mb-1">−23%</span><span>на игровую мышь</span></a>
            </div>
          </div>
        </div>
      </div>
    </section>
    <section className="container section pt-0">
      <h2 className="section__title">Категории</h2>
      <div className="row g-3">
        {Object.entries(categories).map(([id,name]) => <div className="col-md-4" key={id}><a className="category-card" href={'#/catalog/'+id}><strong className="category-card__title">{name}</strong><i className={'category-card__icon bi bi-' + {audio:'headphones',periphery:'controller',video:'display'}[id]} aria-hidden="true"/></a></div>)}
      </div>
    </section>
    <section className="container section pt-0">
      <h2 className="section__title">Популярные товары</h2>
      <div className="items-grid">{featured.map(product => <Card key={product.id} product={product} shop={shop}/>)}</div>
    </section>
    <section className="container section pt-0">
      <div className="cta">
        <h2 className="h4">Отзывы покупателей</h2>
        <p>Поделитесь впечатлениями о технике: выберите товар, поставьте оценку и проверьте отзыв перед публикацией.</p>
        <a className="btn btn--gold rounded-pill" href="#/reviews">Оставить отзыв</a>
      </div>
    </section>
    <section className="container section pt-0" id="faq">
      <h2 className="section__title">Доставка, оплата и возврат</h2>
      <div className="accordion">{faq.map(([title,answer], index) => <div className="accordion-item" key={title}>
        <h3 className="accordion-header"><button className={'accordion-button ' + (question === index ? '' : 'collapsed')}
          aria-expanded={question === index} aria-controls={'answer-'+index} onClick={() => setQuestion(question === index ? -1 : index)}>{title}</button></h3>
        <div id={'answer-'+index} hidden={question !== index} className="accordion-body text-body-secondary">{answer}</div>
      </div>)}</div>
    </section>
  </main>;
}

export function About() {
  return <main className="section container" id="content">
    <div className="row g-4 align-items-center mb-5">
      <div className="col-lg-6">
        <h1 className="section__title">О магазине</h1>
        <p className="hero__text">GamingShop — магазин техники для игр, стримов и работы за компьютером.</p>
        <p className="text-body-secondary">В каталоге можно собрать сетап под свою задачу или подобрать одну вещь: мышь для игр, микрофон для записи, геймпад или внешний накопитель.</p>
        <a className="btn btn--gold rounded-pill" href="#/catalog">Посмотреть каталог</a>
      </div>
      <div className="col-lg-6"><div className="product__gallery"><img className="product__image" src={imageUrl(productById.dualsense)} alt={productById.dualsense.imageAlt}/></div></div>
    </div>
    <h2 className="section__title">Как выбрать технику</h2>
    <div className="features">
      {Object.entries({audio:'Наушники и микрофоны для игр, звонков и записи голоса.',periphery:'Геймпады, клавиатуры, мыши и внешний накопитель.',video:'Монитор для игр и веб-камера для стримов.'}).map(([id,desc]) =>
        <article className="feature" key={id}><h3 className="feature__title">{categories[id]}</h3><p>{desc}</p><a href={'#/catalog/'+id}>Посмотреть товары</a></article>)}
    </div>
  </main>;
}

export function Contacts() {
  const [sent,setSent] = useState(false);
  return <main className="section container" id="content">
    <h1 className="section__title">Контакты</h1>
    <div className="features mb-4">
      <div className="feature"><h2 className="h5">Магазин и самовывоз</h2><p className="mb-0">Москва, ул. Магазинная, 1</p></div>
      <div className="feature"><h2 className="h5">Режим работы</h2><p className="mb-0">Ежедневно, 10:00–21:00</p></div>
      <div className="feature"><h2 className="h5">Связь</h2><a href="tel:+74951234567">+7 (495) 123-45-67</a></div>
    </div>
    <form className="box h-auto" onSubmit={e => {e.preventDefault();e.currentTarget.reset();setSent(true);}}>
      <h2 className="h5">Напишите нам</h2>
      <div className="row g-3">
        <label className="col-md-6">Имя<input className="form-control" required minLength={2}/></label>
        <label className="col-md-6">Почта<input className="form-control" type="email" required/></label>
        <label className="col-12">Сообщение<textarea className="form-control" rows={4} required minLength={10}/></label>
      </div>
      <button className="btn btn--gold rounded-pill mt-3">Отправить</button>
      {sent && <p role="status" className="alert alert-success mb-0 mt-3">Сообщение подготовлено в учебной форме.</p>}
    </form>
  </main>;
}

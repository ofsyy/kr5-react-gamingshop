import React, {useState} from 'react';
import {products,productById} from './shop.js';

const labels = ['Товар и оценка', 'Ваш отзыв', 'Предпросмотр'];
const emptyReview = { productId: '', rating: 0, name: '', text: '' };

export function Reviews({ reviews, addReview }) {
  const [step, setStep] = useState(0);
  const [draft, setDraft] = useState(emptyReview);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  function update(field, value) {
    setDraft(current => ({ ...current, [field]: value }));
    setError('');
    setSuccess(false);
  }

  function goBack() {
    setStep(step - 1);
    setError('');
  }

  function handleSubmit(event) {
    event.preventDefault();

    if (step === 0 && (!draft.productId || !draft.rating)) {
      setError('Выберите товар и поставьте оценку.');
      return;
    }

    const name = draft.name.trim();
    const text = draft.text.trim();
    if (step === 1 && (name.length < 2 || text.length < 10)) {
      setError('Введите имя и напишите отзыв длиной от 10 символов.');
      return;
    }

    if (step < 2) {
      setStep(step + 1);
      return;
    }

    addReview({ ...draft, id: crypto.randomUUID(), name, text });
    setDraft(emptyReview);
    setStep(0);
    setSuccess(true);
  }

  return <main className="section container" id="content">
    <h1 className="section__title">Отзывы о товарах</h1>
    <div className="row g-4">
      <section className="col-lg-6">
        <form className="box h-auto" onSubmit={handleSubmit} noValidate>
          <h2 className="h5">Оставить отзыв</h2>
          <ol className="review-steps">
            {labels.map((label,i) => <li key={label} aria-current={i === step ? 'step' : undefined}>{label}</li>)}
          </ol>
          {success && <p className="alert alert-success" role="status">Отзыв опубликован в этом браузере.</p>}
          {step === 0 && <>
            <div className="mb-3"><label htmlFor="review-product" className="form-label">Товар</label><select id="review-product" className="form-select" value={draft.productId} onChange={event => update('productId', event.target.value)}>
              <option value="">Выберите товар</option>{products.map(p => <option key={p.id} value={p.id}>{p.title}</option>)}
            </select></div>
            <fieldset className="mb-3">
              <legend className="fs-6">Ваша оценка</legend>
              <div className="d-flex gap-2 flex-wrap">{[1,2,3,4,5].map(stars => <button key={stars} type="button"
                className={'btn rounded-pill '+(draft.rating === stars ? 'btn--gold' : 'btn--outline')}
                aria-label={stars + ' из 5'} aria-pressed={draft.rating === stars}
                onClick={() => update('rating', stars)}>{stars} ★</button>)}</div>
            </fieldset>
          </>}
          {step === 1 && <>
            <label className="d-block mb-3">Имя<input className="form-control" value={draft.name} maxLength={50} onChange={e => update('name',e.target.value)}/></label>
            <label className="d-block mb-3">Текст отзыва<textarea className="form-control" rows={4} maxLength={500} value={draft.text} onChange={e => update('text',e.target.value)}/></label>
          </>}
          {step === 2 && <Review review={draft}/>}
          {error && <p className="text-danger" role="alert">{error}</p>}
          <div className="d-flex flex-wrap gap-2 mt-3">
            {step > 0 && <button type="button" className="btn btn--outline rounded-pill" onClick={goBack}>Назад</button>}
            <button type="submit" className="btn btn--gold rounded-pill">{step === 2 ? 'Опубликовать отзыв' : 'Далее'}</button>
          </div>
        </form>
      </section>
      <section className="col-lg-6">
        <div className="box h-auto">
          <h2 className="h5">Отзывы покупателей</h2>
          {reviews.length ? reviews.map(review => <Review review={review} key={review.id}/>) : <p className="mb-0">Здесь появится первый отзыв, когда вы его опубликуете.</p>}
        </div>
      </section>
    </div>
  </main>;
}

function Review({review}) {
  return <article className="review-entry">
    <p className="mb-1 accent-text" aria-label={'Оценка ' + review.rating + ' из 5'}>{'★'.repeat(review.rating)}</p>
    <strong>{review.name}</strong>
    <p className="text-body-secondary mb-2">{productById[review.productId]?.title}</p>
    <p className="mb-0">{review.text}</p>
  </article>;
}

import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';

export default function ReviewsPage() {
  const [reviews, setReviews] = useState([]);
  const [newReview, setNewReview] = useState({ text: '', rating: 5 });
  const { user, token } = useContext(AuthContext);

  useEffect(() => {
    fetch('http://localhost:5006/api/reviews').then(res => res.json()).then(setReviews);
  }, []);

  const handleReviewSubmit = (e) => {
    e.preventDefault();
    fetch('http://localhost:5006/api/reviews', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify(newReview)
    }).then(res => res.json()).then(review => {
      setReviews([review, ...reviews]);
      setNewReview({ text: '', rating: 5 });
    });
  };

  return (
    <div className="animate-fade-in" style={{ maxWidth: '700px', margin: '0 auto' }}>
      <h2>💬 Отзывы наших клиентов</h2>
      
      {user ? (
        <form onSubmit={handleReviewSubmit} style={{ background: '#edf2f7', padding: '25px', borderRadius: '12px', marginBottom: '30px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <h3>Написать отзыв</h3>
          <input type="text" placeholder="Ваше мнение о нашем сервисе..." value={newReview.text} onChange={e => setNewReview({...newReview, text: e.target.value})} required />
          <div>
            <label>Оценка: </label>
            <select value={newReview.rating} onChange={e => setNewReview({...newReview, rating: Number(e.target.value)})}>
              {[5,4,3,2,1].map(num => <option key={num} value={num}>{num} ★</option>)}
            </select>
          </div>
          <button type="submit" style={{ alignSelf: 'flex-start' }}>Отправить</button>
        </form>
      ) : <p>🔒 Войдите, чтобы иметь возможность публиковать отзывы.</p>}

      <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
        {reviews.map(r => (
          <div key={r.id} style={{ background: '#fff', padding: '15px', borderRadius: '12px', border: '1px solid #edf2f7' }}>
            <strong>{r.username}</strong> <span style={{ color: '#ecc94b' }}>{'★'.repeat(r.rating)}</span>
            <p>{r.text}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

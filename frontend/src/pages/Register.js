import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';

export default function Register() {
  const [credentials, setCredentials] = useState({ username: '', password: '' });
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();

    // Дополнительная строгая проверка перед отправкой на сервер
    const englishRegex = /^[a-zA-Z0-9]+$/;
    if (!englishRegex.test(credentials.username)) {
      return alert("Логин должен состоять только из английских букв и цифр!");
    }
    if (credentials.password.length < 8) {
      return alert("Пароль должен быть не менее 8 символов!");
    }

    fetch('http://localhost:5006/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(credentials)
    })
    .then(res => {
      if (!res.ok) {
        return res.json().then(err => { throw new Error(err.message) });
      }
      return res.json();
    })
    .then(data => {
      alert(data.message || "Успешная регистрация!");
      navigate('/login');
    })
    .catch((err) => alert(err.message || "Ошибка при регистрации"));
  };

  return (
    <div className="animate-fade-in" style={{ maxWidth: '400px', margin: '60px auto', padding: '30px', background: '#fff', borderRadius: '12px', boxShadow: 'var(--shadow-md)', border: '1px solid var(--border-light)' }}>
      <h2 style={{ textAlign: 'center', marginBottom: '25px', color: 'var(--text-dark)' }}>📝 Регистрация профиля</h2>
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
        
        <div>
          <label style={{ fontSize: '13px', color: 'var(--text-muted)', display: 'block', marginBottom: '4px' }}>Логин (только английские буквы и цифры):</label>
          <input 
            type="text" 
            placeholder="Придумайте логин" 
            required 
            pattern="^[a-zA-Z0-9]+$"
            title="Только латинские буквы и цифры"
            value={credentials.username}
            onChange={e => setCredentials({...credentials, username: e.target.value.trim()})} 
            style={{ width: '100%' }}
          />
        </div>

        <div>
          <label style={{ fontSize: '13px', color: 'var(--text-muted)', display: 'block', marginBottom: '4px' }}>Пароль (минимум 8 символов, латиница):</label>
          <input 
            type="password" 
            placeholder="Придумайте пароль" 
            required 
            minLength="8"
            pattern="^[a-zA-Z0-9!@#$%^&*()_+=-]+$"
            title="Минимум 8 символов, только латинские буквы, цифры или спецсимволы"
            value={credentials.password}
            onChange={e => setCredentials({...credentials, password: e.target.value.trim()})} 
            style={{ width: '100%' }}
          />
        </div>

        {/* ИСПРАВЛЕНО: Кнопка привязана к глобальному красному стилю бренда БАРРЕЛЬ */}
        <button type="submit" style={{ padding: '14px', marginTop: '10px', width: '100%' }}>
          Создать аккаунт
        </button>
      </form>
      <p style={{ textAlign: 'center', marginTop: '20px', fontSize: '14px', color: 'var(--text-muted)' }}>
        Уже зарегистрированы? <Link to="/login" style={{ color: 'var(--primary)', fontWeight: '600' }}>Войти</Link>
      </p>
    </div>
  );
}

import React, { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

export default function Login() {
  const [credentials, setCredentials] = useState({ username: '', password: '' });
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    fetch('http://localhost:5006/api/auth/login', { // ИСПРАВЛЕНО НА 5006
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(credentials)
    })
    .then(res => res.json())
    .then(data => {
      if (data.token) {
        login(data.user, data.token);
        alert(`С возвращением!`);
        navigate('/profile');
      } else {
        alert(data.message || "Ошибка входа");
      }
    })
    .catch(() => alert("Ошибка подключения к серверу"));
  };

  return (
    <div className="animate-fade-in" style={{ maxWidth: '400px', margin: '60px auto', padding: '30px', background: '#fff', borderRadius: '12px', boxShadow: 'var(--shadow-md)', border: '1px solid var(--border-light)' }}>
      <h2 style={{ textAlign: 'center', marginBottom: '25px', color: 'var(--primary)' }}>🔑 Вход в БАРРЕЛЬ</h2>
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
        <input type="text" placeholder="Ваш логин" required onChange={e => setCredentials({...credentials, username: e.target.value})} />
        <input type="password" placeholder="Ваш пароль" required onChange={e => setCredentials({...credentials, password: e.target.value})} />
        <button type="submit" style={{ padding: '12px', marginTop: '10px' }}>Войти в аккаунт</button>
      </form>
      <p style={{ textAlign: 'center', marginTop: '20px', fontSize: '14px', color: 'var(--text-muted)' }}>
        Ещё нет аккаунта? <Link to="/register" style={{ color: 'var(--primary)', fontWeight: '600' }}>Зарегистрироваться</Link>
      </p>
    </div>
  );
}

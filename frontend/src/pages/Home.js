import React from 'react';
import { Link } from 'react-router-dom';

export default function Home() {
  return (
    <div className="home-hero-container animate-fade-in">
      {/* Иконка бочки */}
      <div className="hero-icon">🛢️</div>
      
      {/* Главный заголовок */}
      <h1 className="hero-title">БАРРЕЛЬ</h1>
      
      {/* Ваш фирменный слоган */}
      <p className="hero-slogan">Свежесть в каждом пузырьке!</p>
      
      {/* Описание */}
      <p className="hero-description">
        Крафтовые разливные напитки и свежайшие хрустящие закуски к ним. 
        Выберите категорию, чтобы собрать свой идеальный заказ.
      </p>

      {/* Блок с кнопками навигации */}
      <div className="hero-buttons-group">
        <Link to="/lemonades">
          <button className="btn-hero-primary">
            🍹 Меню Лимонадов
          </button>
        </Link>
        <Link to="/snacks">
          <button className="btn-hero-secondary">
            🍿 Меню Закусок
          </button>
        </Link>
      </div>
    </div>
  );
}

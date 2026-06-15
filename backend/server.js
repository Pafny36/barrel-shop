const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const jwt = require('jsonwebtoken');

const app = express();
const PORT = 5006;
const SECRET_KEY = 'super_secret_lemonade_key';

app.use(cors());
app.use(express.json());

// НАСТРОЙКА УМНОГО КЭШИРОВАНИЯ (ОТКЛЮЧЕНО ДЛЯ СТАБИЛЬНОЙ РАЗРАБОТКИ)
app.use((req, res, next) => {
  res.set('Cache-Control', 'no-store, no-cache, must-revalidate, private');
  res.set('Pragma', 'no-cache');
  res.set('Expires', '0');
  next();
});

// Проверка и создание папки базы данных
const dataDir = path.join(__dirname, 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir);
}

// ФУНКЦИЯ ПРИНУДИТЕЛЬНОГО ОБНОВЛЕНИЯ МЕНЮ С ЛОКАЛЬНЫМИ КАРТИНКАМИ
const forceUpdateMenuFile = () => {
  const filePath = path.join(dataDir, 'menu.json');
  const freshMenuData = [
    { "id": 1, "name": "Классический Мохито", "category": "lemonade", "description": "Освежающий микс лайма, свежей мяты и газированной основы.", "variants": [{ "name": "0.5 л", "price": 150 }, { "name": "1.0 л", "price": 280 }, { "name": "1.5 л", "price": 390 }], "image": "/images/moxito.jpg" },
    { "id": 2, "name": "Клубника-Базилик", "category": "lemonade", "description": "Яркое сочетание спелой клубники и ароматного зеленого базилика.", "variants": [{ "name": "0.5 л", "price": 170 }, { "name": "1.0 л", "price": 310 }, { "name": "1.5 л", "price": 430 }], "image": "/images/klubnika.jpg" },
    { "id": 3, "name": "Тархун Домашний", "category": "lemonade", "description": "Насыщенный вкус свежего эстрагона с легкой лимонной кислинкой.", "variants": [{ "name": "0.5 л", "price": 140 }, { "name": "1.0 л", "price": 260 }, { "name": "1.5 л", "price": 360 }], "image": "/images/tarxun.jpg" },
    { "id": 4, "name": "Цитрусовый Бум", "category": "lemonade", "description": "Заряд бодрости из сока спелых апельсинов, грейпфрута и лимона.", "variants": [{ "name": "0.5 л", "price": 160 }, { "name": "1.0 л", "price": 290 }, { "name": "1.5 л", "price": 400 }], "image": "/images/citrus.jpg" },
    { "id": 5, "name": "Манго-Маракуйя", "category": "lemonade", "description": "Экзотический тропический лимонад с густым пюре спелого манго.", "variants": [{ "name": "0.5 л", "price": 190 }, { "name": "1.0 л", "price": 350 }, { "name": "1.5 л", "price": 490 }], "image": "/images/mango.jpg" },
    { "id": 6, "name": "Груша-Имбирь", "category": "lemonade", "description": "Пряный согревающий напиток со сладкой грушей и свежим имбирем.", "variants": [{ "name": "0.5 л", "price": 160 }, { "name": "1.0 л", "price": 290 }, { "name": "1.5 л", "price": 400 }], "image": "/images/grusha.jpg" },
    { "id": 7, "name": "Лаванда-Черника", "category": "lemonade", "description": "Изысканный крафтовый лимонад с тонкими цветочными нотками.", "variants": [{ "name": "0.5 л", "price": 180 }, { "name": "1.0 л", "price": 330 }, { "name": "1.5 л", "price": 460 }], "image": "/images/chernika.jpg" },
    
    { "id": 8, "name": "Чесночные Гренки", "category": "snacks", "description": "Хрустящие сухарики из бородинского хлеба с чесноком и зеленью.", "variants": [{ "name": "100 г", "price": 120 }, { "name": "200 г", "price": 200 }], "image": "/images/grenki.jpg" },
    { "id": 9, "name": "Арахис в глазури", "category": "snacks", "description": "Хрустящий арахис в солоноватой глазури со вкусом бекона.", "variants": [{ "name": "100 г", "price": 90 }, { "name": "250 г", "price": 190 }], "image": "/images/araxis.jpg" },
    { "id": 10, "name": "Сырные палочки", "category": "snacks", "description": "Горячая закуска из тягучего сыра моцарелла в панировке.", "variants": [{ "name": "150 г", "price": 180 }, { "name": "300 г", "price": 320 }], "image": "/images/palki.jpg" },
    { "id": 11, "name": "Кольца кальмара", "category": "snacks", "description": "Нежные кольца кальмара в воздушном кляре. Подаются с соусом.", "variants": [{ "name": "120 г", "price": 210 }, { "name": "240 г", "price": 380 }], "image": "/images/kolca.jpg" },
    { "id": 12, "name": "Картофельные дольки", "category": "snacks", "description": "Запеченный картофель со специями, хрустящий снаружи и мягкий внутри.", "variants": [{ "name": "150 г", "price": 130 }, { "name": "300 г", "price": 220 }], "image": "/images/kartoshka.jpg" },
    { "id": 13, "name": "Куриные наггетсы", "category": "snacks", "description": "Сочное филе в золотистой панировке по секретному рецепту.", "variants": [{ "name": "6 шт", "price": 150 }, { "name": "12 шт", "price": 270 }], "image": "/images/nagets.jpg" },
    { "id": 14, "name": "Чипсы из лаваша", "category": "snacks", "description": "Легкие домашние чипсы с паприкой, морской солью и оливковым маслом.", "variants": [{ "name": "80 г", "price": 110 }, { "name": "160 г", "price": 190 }], "image": "/images/chips.jpg" }
  ];
  fs.writeFileSync(filePath, JSON.stringify(freshMenuData, null, 2));
};

// Принудительно перезаписываем меню локальными путями
forceUpdateMenuFile();

const checkAndCreateFile = (filename, initialData = []) => {
  const filePath = path.join(dataDir, filename);
  if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, JSON.stringify(initialData, null, 2));
  }
};

checkAndCreateFile('users.json', [
  { "id": 1, "username": "admin", "password": "admin123", "role": "admin" },
  { "id": 2, "username": "user", "password": "user123", "role": "client" }
]);
checkAndCreateFile('reviews.json', []);
checkAndCreateFile('orders.json', []);

const readData = (file) => JSON.parse(fs.readFileSync(path.join(dataDir, file), 'utf8'));
const writeData = (file, data) => fs.writeFileSync(path.join(dataDir, file), JSON.stringify(data, null, 2));

// --- ИСПРАВЛЕННЫЙ МИДЛВАР АВТОРИЗАЦИИ (БЕРЕМ ТОКЕН ПО ИНДЕКСУ 1) ---
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  // Добавили, чтобы брать именно сам токен, отсекая слово Bearer
  const token = authHeader && authHeader.split(' ')[1]; 
  
  if (!token) return res.sendStatus(401);

  jwt.verify(token, SECRET_KEY, (err, user) => {
    if (err) return res.sendStatus(403);
    req.user = user;
    next();
  });
};


// --- СТРОГАЯ РЕГИСТРАЦИЯ С ПРОВЕРКОЙ БЕЗОПАСНОСТИ ---
app.post('/api/auth/register', (req, res) => {
  const { username, password } = req.body;
  
  if (!username || !password) {
    return res.status(400).json({ message: 'Все поля обязательны для заполнения' });
  }

  // 1. Проверка логина на английский язык и цифры
  const englishRegex = /^[a-zA-Z0-9]+$/;
  if (!englishRegex.test(username)) {
    return res.status(400).json({ message: 'Логин должен содержать только английские буквы и цифры!' });
  }

  // 2. Проверка длины пароля
  if (password.length < 8) {
    return res.status(400).json({ message: 'Пароль должен быть не короче 8 символов!' });
  }

  const users = readData('users.json');
  if (users.find(u => u.username.toLowerCase() === username.toLowerCase())) {
    return res.status(400).json({ message: 'Пользователь с таким логином уже существует' });
  }
  
  const newUser = { id: Date.now(), username, password, role: 'client' };
  users.push(newUser);
  writeData('users.json', users);
  res.status(201).json({ message: 'Успешная регистрация' });
});

// --- ВХОД В СИСТЕМУ ---
app.post('/api/auth/login', (req, res) => {
  const { username, password } = req.body;
  const users = readData('users.json');
  const user = users.find(u => u.username === username && u.password === password);
  if (!user) {
    return res.status(400).json({ message: 'Неверный логин или пароль' });
  }

  const token = jwt.sign({ id: user.id, username: user.username, role: user.role }, SECRET_KEY, { expiresIn: '2h' });
  res.json({ token, user: { username: user.username, role: user.role } });
});

// --- ПОЛУЧЕНИЕ И ИЗМЕНЕНИЕ МЕНЮ БАРРЕЛЬ ---
app.get('/api/menu', (req, res) => res.json(readData('menu.json')));

app.post('/api/menu', authenticateToken, (req, res) => {
  if (req.user.role !== 'admin') return res.sendStatus(403);
  const menu = readData('menu.json');
  const newItem = { id: Date.now(), ...req.body };
  menu.push(newItem);
  writeData('menu.json', menu);
  res.status(201).json(newItem);
});

// --- СИСТЕМА ОТЗЫВОВ КЛИЕНТОВ ---
app.get('/api/reviews', (req, res) => res.json(readData('reviews.json')));

app.post('/api/reviews', authenticateToken, (req, res) => {
  const reviews = readData('reviews.json');
  const newReview = { id: Date.now(), username: req.user.username, ...req.body };
  reviews.push(newReview);
  writeData('reviews.json', reviews);
  res.status(201).json(newReview);
});

// --- ОБРАБОТКА И УПРАВЛЕНИЕ ЗАКАЗАМИ ---
app.get('/api/orders', authenticateToken, (req, res) => {
  const orders = readData('orders.json');
  if (req.user.role === 'admin') return res.json(orders);
  res.json(orders.filter(o => o.userId === req.user.id));
});

app.post('/api/orders', authenticateToken, (req, res) => {
  const orders = readData('orders.json');
  const newOrder = {
    id: Date.now(),
    userId: req.user.id,
    username: req.user.username,
    items: req.body.items,
    totalPrice: req.body.totalPrice,
    tips: req.body.tips || 0,
    status: 'Готовится',
    createdAt: Date.now(),
    deliveryMinutes: 30
  };
  orders.push(newOrder);
  writeData('orders.json', orders);
  res.status(201).json(newOrder);
});

app.put('/api/orders/:id', authenticateToken, (req, res) => {
  if (req.user.role !== 'admin') return res.sendStatus(403);
  const orders = readData('orders.json');
  const orderIdx = orders.findIndex(o => o.id === parseInt(req.params.id));
  if (orderIdx === -1) return res.status(404).json({ message: 'Заказ не найден' });

  orders[orderIdx] = { ...orders[orderIdx], ...req.body };
  writeData('orders.json', orders);
  res.json(orders[orderIdx]);
});

// --- ПРОВЕРКА КУПОНОВ И ПРОМОКОДОВ ---
app.post('/api/coupons/validate', (req, res) => {
  const codeFromClient = req.body.code ? req.body.code.trim().toUpperCase() : '';
  try {
    const couponsPath = path.join(__dirname, 'data', 'coupons.json');
    if (!fs.existsSync(couponsPath)) {
      const defaultCoupons = [
        { "code": "LEMON10", "discountPercent": 10, "isActive": true },
        { "code": "SNACK20", "discountPercent": 20, "isActive": true },
        { "code": "SUMMER50", "discountPercent": 50, "isActive": true }
      ];
      fs.writeFileSync(couponsPath, JSON.stringify(defaultCoupons, null, 2));
    }
    const coupons = JSON.parse(fs.readFileSync(couponsPath, 'utf8'));
    const coupon = coupons.find(c => c.code.trim().toUpperCase() === codeFromClient && c.isActive);
    if (!coupon) return res.status(404).json({ message: 'Неверный купон' });
    res.json({ discountPercent: coupon.discountPercent });
  } catch (error) {
    res.status(500).json({ message: 'Ошибка сервера' });
  }
});

// СЛУШАТЕЛЬ ПОРТА ДЛЯ СТАБИЛЬНОЙ РАБОТЫ И ЗАЩИТА ПРОЦЕССА НА MAC
app.listen(PORT, () => {
  console.log(`🚀 Сервер успешно запущен на порту ${PORT}`);
});

setInterval(() => {}, 1000);

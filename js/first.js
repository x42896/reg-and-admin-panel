// first.js — регистрация/вход на localStorage (учебный код)
const regForm = document.getElementById('regForm');
const regError = document.getElementById('reg-error');

const loginForm = document.getElementById('loginForm');
const loginError = document.getElementById('login-error');

const dashboard = document.getElementById('dashboard');
const dashName = document.getElementById('dash-name');
const dashBalance = document.getElementById('dash-balance');
const logoutBtn = document.getElementById('logoutBtn');

const LS_USERS = 'uc_users';        // ключ в localStorage
const LS_CURRENT = 'uc_currentUser';// текущий пользователь (имитация сессии)

// Утилиты
const getUsers = () => JSON.parse(localStorage.getItem(LS_USERS) || '[]');
const saveUsers = users => localStorage.setItem(LS_USERS, JSON.stringify(users));
const setCurrent = user => localStorage.setItem(LS_CURRENT, JSON.stringify(user));
const getCurrent = () => JSON.parse(localStorage.getItem(LS_CURRENT) || 'null');

function showDashboard(user){
  document.getElementById('forms').hidden = true;
  document.getElementById('login').hidden = true;
  dashboard.hidden = false;
  dashName.textContent = user.username;
  dashBalance.textContent = user.balance;
}

function hideDashboard(){
  document.getElementById('forms').hidden = false;
  document.getElementById('login').hidden = false;
  dashboard.hidden = true;
  dashName.textContent = '';
  dashBalance.textContent = '';
}

// Инициализация — если уже залогинен
const cur = getCurrent();
if (cur) showDashboard(cur);

// --- Регистрация ---
regForm.addEventListener('submit', e => {
  e.preventDefault();
  regError.textContent = '';

  const username = regForm['username'].value.trim();
  const email = regForm['email'].value.trim().toLowerCase();
  const password = regForm['password'].value;

  // Простая клиентская валидация (UX) — обязательна и на сервере потом!
  if (username.length < 2) { regError.textContent = 'Имя должно быть не менее 2 символов.'; return; }
  if (!/^\S+@\S+\.\S+$/.test(email)) { regError.textContent = 'Введите корректный email.'; return; }
  if (password.length < 6) { regError.textContent = 'Пароль должен быть минимум 6 символов.'; return; }

  const users = getUsers();
  if (users.some(u => u.email === email)) { regError.textContent = 'Пользователь с таким email уже зарегистрирован.'; return; }

  // Создаём локального пользователя. В продакшене пароль не хранить в открытом виде — хешировать на сервере.
  const newUser = {
    id: Date.now(),
    username,
    email,
    password,      // учебный проект: хранение пароля в localStorage только для урока!
    balance: 1000  // начисление 1000 бонусов при регистрации — как в вашем PHP-конспекте.
  };

  users.push(newUser);
  saveUsers(users);

  // Считаем, что пользователь "залогинился" после регистрации
  setCurrent({ id: newUser.id, username: newUser.username, email: newUser.email, balance: newUser.balance });
  showDashboard(newUser);
});

// --- Вход ---
loginForm.addEventListener('submit', e => {
  e.preventDefault();
  loginError.textContent = '';

  const email = loginForm['email'].value.trim().toLowerCase();
  const password = loginForm['password'].value;

  const users = getUsers();
  const user = users.find(u => u.email === email);

  if (!user) { loginError.textContent = 'Пользователь не найден.'; return; }
  if (user.password !== password) { loginError.textContent = 'Неверный пароль.'; return; }

  setCurrent({ id: user.id, username: user.username, email: user.email, balance: user.balance });
  showDashboard(user);
});

// --- Выход ---
logoutBtn.addEventListener('click', () => {
  localStorage.removeItem(LS_CURRENT);
  hideDashboard();
});

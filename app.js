const API_URL = 'https://fakestoreapi.com/products';
const AUTH_URL = 'https://fakestoreapi.com/auth/login';

const customDescriptions = {
  1: 'Perfecto para el día a día con estilo y comodidad.',
  2: 'Diseño elegante y materiales duraderos.',
  3: 'Versátil y ligero, ideal para cualquier ocasión.',
};

const carrito = {
  items: [],
  agregarItem(producto) {
    const existente = this.items.find(i => i.id === producto.id);
    if (existente) {
      existente.qty += 1;
    } else {
      this.items.push({
        id: producto.id,
        title: producto.title,
        price: producto.price,
        image: producto.image,
        desc: customDescriptions[producto.id] || `Producto destacado de la categoría ${producto.category}`,
        qty: 1,
      });
    }
    this.renderizarCarrito();
  },
  quitarItem(id) {
    this.items = this.items.filter(i => i.id !== id);
    this.renderizarCarrito();
  },
  cambiarCantidad(id, delta) {
    const item = this.items.find(i => i.id === id);
    if (!item) return;
    item.qty += delta;
    if (item.qty <= 0) this.quitarItem(id);
    else this.renderizarCarrito();
  },
  calcularTotal() {
    return this.items.reduce((sum, i) => sum + i.price * i.qty, 0);
  },
  renderizarCarrito() {
    const list = document.getElementById('carrito-items');
    const total = document.getElementById('carrito-total');
    list.innerHTML = '';

    this.items.forEach(item => {
      const li = document.createElement('li');
      li.className = 'carrito-item';
      li.innerHTML = `
        <img src="${item.image}" alt="${item.title}"/>
        <div>
          <div class="title">${item.title}</div>
          <div class="qty">Cantidad: ${item.qty}</div>
        </div>
        <div class="price">$${item.price.toFixed(2)}</div>
        <div>
          <button class="remove" data-action="dec" data-id="${item.id}">-</button>
          <button class="remove" data-action="inc" data-id="${item.id}">+</button>
          <button class="remove" data-action="del" data-id="${item.id}">Eliminar</button>
        </div>
      `;
      list.appendChild(li);
    });

    total.textContent = `$${this.calcularTotal().toFixed(2)}`;

    list.querySelectorAll('button.remove').forEach(btn => {
      const id = Number(btn.dataset.id);
      const action = btn.dataset.action;
      btn.addEventListener('click', () => {
        if (action === 'dec') carrito.cambiarCantidad(id, -1);
        if (action === 'inc') carrito.cambiarCantidad(id, +1);
        if (action === 'del') carrito.quitarItem(id);
      });
    });
  }
};

async function cargarProductos() {
  const contenedor = document.getElementById('catalogo-productos');
  contenedor.innerHTML = '<p>Cargando productos...</p>';

  try {
    const res = await fetch(API_URL);
    const productos = await res.json();

    contenedor.innerHTML = '';
    productos.forEach(p => {
      const card = document.createElement('article');
      card.className = 'card';
      const desc = customDescriptions[p.id] || `Producto destacado de la categoría ${p.category}`;

      card.innerHTML = `
        <img src="${p.image}" alt="${p.title}"/>
        <h3>${p.title}</h3>
        <p class="desc">${desc}</p>
        <div class="price">$${p.price.toFixed(2)}</div>
        <button data-id="${p.id}">Añadir al carrito</button>
      `;

      card.querySelector('button').addEventListener('click', () => carrito.agregarItem(p));
      contenedor.appendChild(card);
    });
  } catch (err) {
    contenedor.innerHTML = '<p>Error al cargar productos. Intenta nuevamente.</p>';
    console.error(err);
  }
}

async function login(username, password) {
  const status = document.getElementById('login-status');
  status.textContent = 'Validando...';

  try {
    const res = await fetch(AUTH_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })
    });
    if (!res.ok) throw new Error('Credenciales inválidas');
    const data = await res.json();
    localStorage.setItem('qs_token', data.token);
    localStorage.setItem('qs_user', username);
    status.textContent = 'Sesión iniciada ✔';
    mostrarUsuario(username);
    setTimeout(() => document.getElementById('login-modal').close(), 500);
  } catch (e) {
    status.textContent = 'Error de inicio de sesión. Verifica tus datos.';
  }
}

function mostrarUsuario(username) {
  const badge = document.getElementById('user-badge');
  badge.textContent = `Conectado: ${username}`;
  badge.classList.remove('hidden');
}

function restoreSession() {
  const token = localStorage.getItem('qs_token');
  const user = localStorage.getItem('qs_user');
  if (token && user) mostrarUsuario(user);
}

function initUI() {
  document.getElementById('btn-vaciar').addEventListener('click', () => {
    carrito.items = [];
    carrito.renderizarCarrito();
  });

  const modal = document.getElementById('login-modal');
  const btnOpen = document.getElementById('btn-open-login');
  const btnCancel = document.getElementById('login-cancel');
  const btnAutofill = document.getElementById('login-autofill');
  const form = document.getElementById('login-form');

  btnOpen.addEventListener('click', () => modal.showModal());
  btnCancel.addEventListener('click', () => modal.close());

  btnAutofill.addEventListener('click', () => {
    document.getElementById('login-username').value = 'johnd';
    document.getElementById('login-password').value = 'm38rmF$';
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const username = document.getElementById('login-username').value.trim();
    const password = document.getElementById('login-password').value.trim();
    if (!username || !password) return;
    login(username, password);
  });

  restoreSession();
}

document.addEventListener('DOMContentLoaded', () => {
  initUI();
  cargarProductos();
});

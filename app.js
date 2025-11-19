const catalogo = document.getElementById('catalogo-productos');
const listaCarrito = document.getElementById('lista-carrito');
const totalCarrito = document.getElementById('total');
const contadorCarrito = document.getElementById('contador');
const toast = document.getElementById('toast');

// Controles de autenticación
const loginBtn = document.getElementById('login-btn');
const autocompletarBtn = document.getElementById('autocompletar-btn');
const usernameInput = document.getElementById('username');
const passwordInput = document.getElementById('password');
const loginControls = document.getElementById('login-controls');
const authControls = document.getElementById('auth-controls');
const userGreeting = document.getElementById('user-greeting');
const logoutBtn = document.getElementById('logout-btn');

const carrito = {
  items: JSON.parse(localStorage.getItem('carrito')) || [],
  agregarItem(producto) {
    this.items.push(producto);
    this.guardar();
    this.renderizarCarrito();
    mostrarToast('Producto añadido al carrito');
  },
  calcularTotal() {
    return this.items.reduce((sum, item) => sum + item.price, 0).toFixed(2);
  },
  renderizarCarrito() {
    listaCarrito.innerHTML = '';
    this.items.forEach(item => {
      const li = document.createElement('li');
      li.textContent = `${item.title} - $${item.price}`;
      listaCarrito.appendChild(li);
    });
    totalCarrito.textContent = this.calcularTotal();
    contadorCarrito.textContent = this.items.length;
  },
  vaciar() {
    this.items = [];
    this.guardar();
    this.renderizarCarrito();
    mostrarToast('Carrito vaciado');
  },
  guardar() {
    localStorage.setItem('carrito', JSON.stringify(this.items));
  }
};

document.getElementById('vaciar-carrito').addEventListener('click', () => carrito.vaciar());

function mostrarToast(mensaje) {
  toast.textContent = mensaje;
  toast.style.display = 'block';
  setTimeout(() => toast.style.display = 'none', 2000);
}

function updateAuthUI(){
  const token = localStorage.getItem('token');
  const user = localStorage.getItem('user');
  if(token && user){
    loginControls.classList.add('hidden');
    authControls.classList.remove('hidden');
    userGreeting.textContent = `Hola, ${user}`;
  } else {
    loginControls.classList.remove('hidden');
    authControls.classList.add('hidden');
    userGreeting.textContent = '';
  }
}

async function cargarProductos() {
  const respuesta = await fetch('https://fakestoreapi.com/products');
  const productos = await respuesta.json();
  renderizarProductos(productos);

  // Filtros y buscador
  document.getElementById('categoria').addEventListener('change', () => {
    filtrarYBuscar(productos);
  });
  document.getElementById('buscador').addEventListener('input', () => {
    filtrarYBuscar(productos);
  });
}

function descripcionPara(p){
  const cat = (p.category || '').toLowerCase();
  if(cat.includes("men")){
    return "Ropa masculina: diseño resistente y cómodo para el día a día.";
  }
  if(cat.includes("women") || cat.includes("women's")){
    return "Ropa para mujer: estilo moderno y comodidad pensada para ti.";
  }
  if(cat.includes("elect")){
    return "Electrónica: tecnología confiable para tu hogar y oficina.";
  }
  if(cat.includes("jewel")){
    return "Joyería: piezas elegantes y con acabado de calidad.";
  }
  return "Descripción no disponible.";
}

function renderizarProductos(productos) {
  catalogo.innerHTML = '';
  productos.forEach(prod => {
    const tarjeta = document.createElement('div');
    tarjeta.className = 'producto';
    tarjeta.innerHTML = `
      <img src="${prod.image}" alt="${prod.title}">
      <h3>${prod.title}</h3>
        <p class="price">$${prod.price}</p>
        <p class="desc">Descripción: ${descripcionPara(prod)}</p>
      <button>Añadir al carrito</button>
    `;
    tarjeta.querySelector('button').addEventListener('click', () => {
      carrito.agregarItem(prod);
    });
    catalogo.appendChild(tarjeta);
  });
}

function filtrarYBuscar(productos) {
  const categoria = document.getElementById('categoria').value;
  const texto = document.getElementById('buscador').value.toLowerCase();
  let filtrados = productos.filter(p => (categoria === 'all' || p.category === categoria));
  filtrados = filtrados.filter(p => p.title.toLowerCase().includes(texto));
  renderizarProductos(filtrados);
}

// Login y Autocompletar
autocompletarBtn.addEventListener('click', () => {
  usernameInput.value = 'mor_2314';
  passwordInput.value = '83r5^_';
});

// Login mejorado: validación, feedback y persistencia
loginBtn.addEventListener('click', async () => {
  const username = usernameInput.value.trim();
  const password = passwordInput.value.trim();
  if(!username || !password){
    mostrarToast('Por favor completa usuario y contraseña');
    return;
  }

  loginBtn.disabled = true;
  const prevText = loginBtn.textContent;
  loginBtn.textContent = 'Iniciando...';

  try {
    const res = await fetch('https://fakestoreapi.com/auth/login', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({username, password})
    });
    const data = await res.json();
    if(data.token) {
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', username);
      mostrarToast('Inicio de sesión exitoso');
      updateAuthUI();
    } else {
      mostrarToast('Usuario o contraseña incorrectos');
    }
  } catch (error) {
    console.error(error);
    mostrarToast('Error en la conexión');
  } finally {
    loginBtn.disabled = false;
    loginBtn.textContent = prevText;
  }
});

// Enter para inputs
[usernameInput, passwordInput].forEach(inp => {
  inp.addEventListener('keydown', (e) => { if(e.key === 'Enter') loginBtn.click(); });
});

logoutBtn.addEventListener('click', () => {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  updateAuthUI();
  mostrarToast('Sesión cerrada');
});

cargarProductos();
carrito.renderizarCarrito();
updateAuthUI();
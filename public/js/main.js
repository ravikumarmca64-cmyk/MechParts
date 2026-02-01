// Simple frontend interactions (no frameworks)
const api = {
  login: async (email, password) => {
    const response = await fetch('/api/auth/login', { // Ensure this URL matches your backend
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    return response.json();
  }
};

function renderProducts(node, products, onAdd){
  node.innerHTML = '';
  const loggedIn = isAuthenticated();
  products.forEach(p => {
    const div = document.createElement('div'); div.className = 'card';
    const img = document.createElement('img'); img.src = p.image || '/public/images/placeholder.jpg';
    const title = document.createElement('h4'); title.textContent = p.name;
    const price = document.createElement('div'); price.textContent = '$' + Number(p.price).toFixed(2);
    const btn = document.createElement('button'); btn.className = 'btn';
    if (!loggedIn) { btn.textContent = 'Login to add'; btn.onclick = () => window.location = '/auth.html'; btn.classList.add('secondary'); }
    else { btn.textContent = 'Add to cart'; btn.onclick = () => onAdd(p); }
    div.append(img,title,price,btn);
    node.appendChild(div);
  });
}

// basic cart stored in localStorage
const Cart = {
  get: () => JSON.parse(localStorage.getItem('cart')||'[]'),
  add: (product) => {
    if (!localStorage.getItem('token')) { alert('Please login to add items to cart'); window.location = '/auth.html'; return; }
    const c = Cart.get();
    const item = c.find(x=>x.product_id===product.id);
    if (item) item.quantity++;
    else c.push({product_id:product.id, name: product.name, price: product.price, quantity:1});
    localStorage.setItem('cart', JSON.stringify(c));
    alert('Added to cart');
  },
  clear: () => { localStorage.removeItem('cart'); }
}

// auth helpers
const Auth = {
  login: async (email,password) => {
    return api.login(email,password);
  },
  signup: async (name,email,password) => {
    return api.signup(name,email,password);
  },
  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    localStorage.removeItem('name');
    if (window.renderHeader) window.renderHeader();
    window.location = '/';
  }
}

function renderHeader(){
  const node = document.getElementById('header-right');
  if (!node) return;
  const name = localStorage.getItem('name');
  const role = localStorage.getItem('role');
  node.innerHTML = '';
  if (name) {
    const home = document.createElement('a'); home.href='/'; home.textContent='Home'; home.style.marginRight='10px'; home.style.fontWeight='600'; node.appendChild(home);
    const span = document.createElement('span'); span.style.marginRight='10px'; span.textContent = `Hi, ${name}`;
    const logout = document.createElement('button'); logout.className='btn secondary'; logout.textContent='Logout'; logout.onclick = Auth.logout;
    node.appendChild(span);
    if (role === 'admin') {
      const adm = document.createElement('a'); adm.href='/admin/dashboard.html'; adm.textContent='Admin'; adm.style.marginRight='8px'; node.appendChild(adm);
    }
    const cart = document.createElement('a'); cart.href='/cart.html'; cart.textContent='Cart'; cart.style.marginLeft='8px'; node.appendChild(cart);
    node.appendChild(logout);
  } else {
    const home = document.createElement('a'); home.href='/'; home.textContent='Home'; home.style.marginRight='10px'; home.style.fontWeight='600'; node.appendChild(home);
    const a = document.createElement('a'); a.href='/auth.html'; a.textContent='Login / Signup'; a.style.marginRight='8px';
    const cart = document.createElement('a'); cart.href='/cart.html'; cart.textContent='Cart'; cart.style.marginLeft='8px';
    node.appendChild(a); node.appendChild(cart);
  }
}

// helper to check auth
function isAuthenticated(){
  return !!localStorage.getItem('token');
}

// helper to load home products
async function loadHome(){
  const holder = document.getElementById('products');
  const loginMsg = document.getElementById('products-login-msg');
  const title = document.getElementById('products-title');
  if (window.renderHeader) window.renderHeader();
  if (!holder) return;

  if (!isAuthenticated()){
    // hide products and show login prompt
    holder.innerHTML = '';
    if (title) title.style.display = 'none';
    if (loginMsg) loginMsg.style.display = 'block';
    return;
  }

  if (title) title.style.display = '';
  if (loginMsg) loginMsg.style.display = 'none';



  const products = await api.getProducts();
  renderProducts(holder, products, (p)=>Cart.add(p));
}

// checkout
async function checkout(){
  const token = localStorage.getItem('token');
  if (!token) return alert('Please login to checkout');
  const items = Cart.get();
  const res = await api.placeOrder(token, items);
  if (res.orderId) { alert('Order placed: ' + res.orderId); Cart.clear(); window.location = '/'; }
  else alert(res.message || 'Failed');
}

// Handle OAuth redirect token (from /api/auth/google/callback)
(function handleOAuthToken(){
  try{
    const params = new URLSearchParams(window.location.search);
    const token = params.get('token');
    const name = params.get('name');
    const role = params.get('role');
    if (token) {
      localStorage.setItem('token', token);
      if (name) localStorage.setItem('name', decodeURIComponent(name));
      if (role) localStorage.setItem('role', role);
      // clean URL and navigate home
      const url = new URL(window.location.href);
      url.search = '';
      window.history.replaceState({}, '', url.toString());
      if (window.renderHeader) window.renderHeader();
      window.location = '/';
    }
  }catch(e){ console.error(e); }
})();

window.Auth = Auth;
window.renderHeader = renderHeader;
window.loadHome = loadHome;
window.checkout = checkout;
window.Cart = Cart;
window.api = api;

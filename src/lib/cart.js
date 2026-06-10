class CartManager {
  constructor() {
    this.items = [];
    this.listeners = [];
  }

  add(product) {
    if (this.items.find(c => c.id === product.id)) return false;
    this.items.push({ ...product, quantity: 1 });
    this._notify();
    return true;
  }

  remove(productId) {
    const idx = this.items.findIndex(c => c.id === productId);
    if (idx === -1) return;
    this.items.splice(idx, 1);
    this._notify();
  }

  getTotal() {
    return this.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  }

  getCount() {
    return this.items.length;
  }

  getAll() {
    return [...this.items];
  }

  subscribe(fn) {
    this.listeners.push(fn);
    return () => {
      this.listeners = this.listeners.filter(l => l !== fn);
    };
  }

  _notify() {
    this.listeners.forEach(fn => fn(this.getAll()));
  }
}

export const cart = new CartManager();

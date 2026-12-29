"use client";

import Image from "next/image";
import { useEffect, useMemo, useState } from "react";

type Item = { id: number; name: string; category: string; price: number; image: string; label: string };
type Booking = { id: string; name: string; phone: string; service: string; date: string; time: string; createdAt: string };
type CartLine = { item: Item; quantity: number };

const services = [
  { icon: "✳", name: "Corte & styling", detail: "Un look que habla por ti", price: 120, time: "45 min" },
  { icon: "◒", name: "Coloración", detail: "Color con dimensión y brillo", price: 280, time: "2 h" },
  { icon: "⌁", name: "Manicure", detail: "Detalles impecables", price: 90, time: "50 min" },
  { icon: "✺", name: "Tratamiento facial", detail: "Tu ritual de renovación", price: 180, time: "60 min" },
];

const initialProducts: Item[] = [
  { id: 1, name: "Glow Serum", category: "Piel", price: 185, image: "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=700&q=85", label: "Favorito" },
  { id: 2, name: "Ritual Hair Oil", category: "Cabello", price: 220, image: "https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?auto=format&fit=crop&w=700&q=85", label: "Nuevo" },
  { id: 3, name: "Soft Touch Cream", category: "Piel", price: 145, image: "https://images.unsplash.com/photo-1556229010-6c3f2c9ca5f8?auto=format&fit=crop&w=700&q=85", label: "Esencial" },
  { id: 4, name: "Everyday Mist", category: "Cuidado", price: 165, image: "https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&w=700&q=85", label: "Top ventas" },
];

const money = (n: number) => `Bs ${n.toFixed(0)}`;

export default function Home() {
  const [products, setProducts] = useState(initialProducts);
  const [cart, setCart] = useState<CartLine[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [bookingOpen, setBookingOpen] = useState(false);
  const [selectedService, setSelectedService] = useState(services[0].name);
  const [notice, setNotice] = useState("");
  const [booking, setBooking] = useState({ name: "", phone: "", date: "", time: "" });
  const [checkout, setCheckout] = useState({ name: "", phone: "" });
  const [category, setCategory] = useState("Todo");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const savedCart = localStorage.getItem("salonja-cart");
      const savedProducts = localStorage.getItem("salonja-products");
      if (savedCart) setCart(JSON.parse(savedCart) as CartLine[]);
      if (savedProducts) setProducts(JSON.parse(savedProducts) as Item[]);
    } catch { /* Start with the sample catalog when storage is unavailable. */ }
    setReady(true);
  }, []);

  useEffect(() => { if (ready) localStorage.setItem("salonja-cart", JSON.stringify(cart)); }, [cart, ready]);

  const shownProducts = useMemo(() => category === "Todo" ? products : products.filter((p) => p.category === category), [category, products]);
  const count = cart.reduce((sum, line) => sum + line.quantity, 0);
  const total = cart.reduce((sum, line) => sum + line.item.price * line.quantity, 0);

  function addToCart(item: Item) {
    setCart((current) => {
      const found = current.find((line) => line.item.id === item.id);
      return found ? current.map((line) => line.item.id === item.id ? { ...line, quantity: line.quantity + 1 } : line) : [...current, { item, quantity: 1 }];
    });
    setNotice(`${item.name} añadido a tu bolsa`);
    window.setTimeout(() => setNotice(""), 2200);
  }

  function sendBooking(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const next: Booking = { ...booking, service: selectedService, id: crypto.randomUUID(), createdAt: new Date().toISOString() };
    const all = JSON.parse(localStorage.getItem("salonja-bookings") || "[]") as Booking[];
    localStorage.setItem("salonja-bookings", JSON.stringify([...all, next]));
    setBookingOpen(false);
    setNotice("¡Listo! Recibimos tu solicitud de cita.");
    setBooking({ name: "", phone: "", date: "", time: "" });
    window.setTimeout(() => setNotice(""), 3500);
  }

  function sendOrder(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const all = JSON.parse(localStorage.getItem("salonja-orders") || "[]") as object[];
    localStorage.setItem("salonja-orders", JSON.stringify([...all, { id: crypto.randomUUID(), ...checkout, lines: cart, total, createdAt: new Date().toISOString() }]));
    setCart([]);
    setCartOpen(false);
    setNotice("¡Gracias! Tu pedido fue registrado.");
    setCheckout({ name: "", phone: "" });
    window.setTimeout(() => setNotice(""), 3500);
  }

  return (
    <main>
      <div className="announcement">Un ratito para ti. Reserva tu momento de belleza <a href="#reservas">→</a></div>
      <header className="nav shell">
        <a href="#inicio" className="brand" aria-label="Salón JA inicio"><Image className="brand-logo" src="/salon-ja-logo.svg" width={480} height={120} priority alt="Salón JA · Beauty Studio" /></a>
        <nav><a href="#servicios">Servicios</a><a href="#tienda">Tienda</a><a href="#nosotros">Nosotros</a></nav>
        <div className="nav-actions"><a className="nav-book" href="#reservas">Reserva tu cita <span>↗</span></a><button className="bag-button" onClick={() => setCartOpen(true)} aria-label={`Abrir bolsa, ${count} productos`}>Bolsa <span>({count})</span></button><a className="admin-link" href="/admin">Panel</a></div>
      </header>

      <section className="hero" id="inicio">
        <div className="hero-photo" />
        <div className="hero-content shell"><div className="eyebrow"><i /> BELLEZA CON INTENCIÓN</div><h1>Tu belleza,<br /><em>a tu manera.</em></h1><p>Un espacio para volver a ti. Servicios que te hacen sentir bien, productos que te acompañan todos los días.</p><div className="hero-actions"><a className="button dark" href="#servicios">Explorar servicios <span>↗</span></a><a className="text-link" href="#tienda">Descubrir la tienda <span>↓</span></a></div><div className="hero-note"><span>✳</span><div><b>Un espacio solo tuyo</b><small>En el corazón de la ciudad</small></div></div></div>
        <span className="hero-index">01 — 04</span><a className="scroll-label" href="#servicios">DESLIZA PARA DESCUBRIR <span>↓</span></a>
      </section>

      <section className="intro shell" id="nosotros"><span className="eyebrow">HOLA, QUÉ BUENO VERTE</span><div><h2>No se trata de cambiar.<br /><em>Se trata de sentirte tú.</em></h2><p>En Salón JA creemos que la belleza está en los pequeños rituales. Ven por un cambio, quédate por cómo te sientes.</p></div><span className="intro-spark">✳</span></section>

      <section className="services-section" id="servicios"><div className="shell"><div className="section-heading"><div><span className="eyebrow">NUESTROS SERVICIOS</span><h2>Tu próximo <em>favorito.</em></h2></div><a href="#reservas" className="text-link">Ver todos los servicios <span>↗</span></a></div><div className="service-grid">{services.map((service, index) => <article className="service-card" key={service.name}><div className="service-top"><span className="service-icon">{service.icon}</span><span className="service-num">0{index + 1}</span></div><h3>{service.name}</h3><p>{service.detail}</p><div className="service-bottom"><span>{service.time} <i>·</i> desde {money(service.price)}</span><button aria-label={`Reservar ${service.name}`} onClick={() => { setSelectedService(service.name); setBookingOpen(true); }}>↗</button></div></article>)}</div></div></section>

      <section className="shop-section" id="tienda"><div className="shell"><div className="section-heading shop-heading"><div><span className="eyebrow">SELECCIONADOS PARA TI</span><h2>El ritual <em>continúa.</em></h2></div><p>Pequeños esenciales, grandes momentos.<br />Encuentra tu nuevo favorito.</p></div><div className="shop-toolbar"><div className="filters">{["Todo", "Piel", "Cabello", "Cuidado"].map((filter) => <button key={filter} className={category === filter ? "filter active" : "filter"} onClick={() => setCategory(filter)}>{filter}</button>)}</div><span>{shownProducts.length} productos</span></div><div className="product-grid">{shownProducts.map((product) => <article className="product-card" key={product.id}><div className="product-image" style={{ backgroundImage: `url("${product.image}")` }}><span className="product-label">{product.label}</span><button className="quick-add" onClick={() => addToCart(product)} aria-label={`Añadir ${product.name} a la bolsa`}>+</button></div><div className="product-info"><div><span className="product-category">{product.category}</span><h3>{product.name}</h3></div><strong>{money(product.price)}</strong></div></article>)}</div><a className="button outline shop-all" href="#tienda">Ver colección completa <span>↗</span></a></div></section>

      <section className="booking-section" id="reservas"><div className="booking-image" /><div className="booking-copy"><span className="eyebrow">TU MOMENTO EMPIEZA AQUÍ</span><h2>Haz espacio<br />para <em>sentirte bien.</em></h2><p>Elige el servicio, encuentra tu horario y deja el resto en nuestras manos.</p><button className="button light" onClick={() => setBookingOpen(true)}>Reservar una cita <span>↗</span></button><span className="booking-stamp">JA<br /><small>BEAUTY<br />STUDIO</small></span></div></section>

      <section className="quote-section"><span>✳</span><blockquote>“La belleza comienza en el instante en que decides ser tú.”</blockquote><small>— SALÓN JA</small></section>
      <footer className="footer"><div className="shell footer-main"><div><a href="#inicio" className="brand footer-brand" aria-label="Salón JA inicio"><Image className="brand-logo" src="/salon-ja-logo.svg" width={480} height={120} alt="Salón JA · Beauty Studio" /></a><p>Un espacio para ti.<br />Belleza, cuidado y buenos momentos.</p></div><div className="footer-links"><div><span>EXPLORA</span><a href="#servicios">Servicios</a><a href="#tienda">Tienda</a><a href="#reservas">Reservas</a></div><div><span>ENCUÉNTRANOS</span><a href="https://instagram.com" target="_blank" rel="noreferrer">Instagram ↗</a><a href="https://wa.me/59170248024" target="_blank" rel="noreferrer">WhatsApp ↗</a><a href="https://maps.app.goo.gl/QmKJCX7akPxsvvxg7" target="_blank" rel="noreferrer">Cómo llegar ↗</a></div></div></div><div className="shell footer-bottom"><span>© 2026 SALÓN JA · TODOS LOS DERECHOS RESERVADOS</span><a href="/admin">ACCESO ADMINISTRATIVO ↗</a><span>HECHO CON CARIÑO ✳</span></div></footer>

      <nav className="mobile-app-nav" aria-label="Navegación principal">
        <a href="#inicio"><span>⌂</span>Inicio</a>
        <a href="#servicios"><span>✳</span>Servicios</a>
        <a href="#tienda"><span>▤</span>Tienda</a>
        <button onClick={() => setBookingOpen(true)}><span>＋</span>Reservar</button>
      </nav>

      {notice && <div className="toast">✳ &nbsp; {notice}</div>}
      {bookingOpen && <div className="overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) setBookingOpen(false); }}><section className="modal"><button className="modal-close" onClick={() => setBookingOpen(false)} aria-label="Cerrar">×</button><span className="eyebrow">RESERVA TU MOMENTO</span><h2>Tu cita <em>empieza aquí.</em></h2><form onSubmit={sendBooking}><label>Servicio<select value={selectedService} onChange={(e) => setSelectedService(e.target.value)}>{services.map((s) => <option key={s.name}>{s.name}</option>)}</select></label><div className="form-row"><label>Tu nombre<input required value={booking.name} onChange={(e) => setBooking({ ...booking, name: e.target.value })} placeholder="Nombre completo" /></label><label>WhatsApp<input required type="tel" value={booking.phone} onChange={(e) => setBooking({ ...booking, phone: e.target.value })} placeholder="+591 ..." /></label></div><div className="form-row"><label>Fecha<input required type="date" min={new Date().toISOString().slice(0, 10)} value={booking.date} onChange={(e) => setBooking({ ...booking, date: e.target.value })} /></label><label>Hora<select required value={booking.time} onChange={(e) => setBooking({ ...booking, time: e.target.value })}><option value="">Seleccionar</option>{["09:00", "10:00", "11:00", "14:00", "15:00", "16:00", "17:00"].map((t) => <option key={t}>{t}</option>)}</select></label></div><button className="button dark full" type="submit">Solicitar cita <span>↗</span></button><small className="form-hint">Te contactaremos por WhatsApp para confirmar tu horario.</small></form></section></div>}
      {cartOpen && <div className="overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) setCartOpen(false); }}><aside className="cart-panel"><div className="cart-title"><div><span className="eyebrow">TU SELECCIÓN</span><h2>Tu bolsa <em>({count})</em></h2></div><button className="modal-close" onClick={() => setCartOpen(false)} aria-label="Cerrar">×</button></div>{cart.length === 0 ? <div className="empty-cart"><span>✳</span><p>Tu bolsa está esperando<br />algo especial.</p><button className="text-link" onClick={() => setCartOpen(false)}>Explorar la tienda ↗</button></div> : <><div className="cart-lines">{cart.map((line) => <div className="cart-line" key={line.item.id}><div className="cart-thumb" style={{ backgroundImage: `url("${line.item.image}")` }} /><div className="cart-line-copy"><b>{line.item.name}</b><small>{money(line.item.price)} · Cantidad {line.quantity}</small><button onClick={() => setCart((current) => current.filter((c) => c.item.id !== line.item.id))}>Quitar</button></div><strong>{money(line.item.price * line.quantity)}</strong></div>)}</div><div className="cart-total"><span>Subtotal</span><b>{money(total)}</b></div><form className="checkout-form" onSubmit={sendOrder}><label>Nombre<input required value={checkout.name} onChange={(e) => setCheckout({ ...checkout, name: e.target.value })} /></label><label>WhatsApp<input required type="tel" value={checkout.phone} onChange={(e) => setCheckout({ ...checkout, phone: e.target.value })} /></label><button className="button dark full">Solicitar pedido <span>↗</span></button><small className="form-hint">Confirmaremos disponibilidad y entrega por WhatsApp.</small></form></>}</aside></div>}
    </main>
  );
}

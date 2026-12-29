"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";

type BookingStatus = "Pendiente" | "Confirmada" | "Atendida" | "Cancelada";
type OrderStatus = "Pendiente" | "Confirmado" | "Preparado" | "Entregado" | "Cancelado";
type Booking = { id: string; name: string; phone: string; service: string; date: string; time: string; createdAt: string; status?: BookingStatus };
type OrderLine = { item: { name: string; price: number }; quantity: number };
type Order = { id: string; name: string; phone: string; lines: OrderLine[]; total: number; createdAt: string; status?: OrderStatus };
type Product = { id: number; name: string; category: string; price: number; image: string; label: string };
const money = (n: number) => `Bs ${n.toFixed(0)}`;
const dateLabel = (value: string) => value ? new Date(`${value}T12:00:00`).toLocaleDateString("es-BO", { day: "2-digit", month: "short", year: "numeric" }) : "—";
const bookingStatuses: BookingStatus[] = ["Pendiente", "Confirmada", "Atendida", "Cancelada"];
const orderStatuses: OrderStatus[] = ["Pendiente", "Confirmado", "Preparado", "Entregado", "Cancelado"];
const statusClass = (status: string) => status.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

export default function AdminPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [tab, setTab] = useState("Resumen");
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState("Piel");
  const [image, setImage] = useState("");
  const [message, setMessage] = useState("");
  const [query, setQuery] = useState("");

  useEffect(() => {
    try {
      setBookings(JSON.parse(localStorage.getItem("salonja-bookings") || "[]") as Booking[]);
      setOrders(JSON.parse(localStorage.getItem("salonja-orders") || "[]") as Order[]);
      setProducts(JSON.parse(localStorage.getItem("salonja-products") || "[]") as Product[]);
    } catch { setMessage("No se pudieron leer los datos guardados en este navegador."); }
  }, []);

  function saveProducts(next: Product[]) { setProducts(next); localStorage.setItem("salonja-products", JSON.stringify(next)); }
  function updateBooking(id: string, status: BookingStatus) {
    const next = bookings.map((booking) => booking.id === id ? { ...booking, status } : booking);
    setBookings(next);
    localStorage.setItem("salonja-bookings", JSON.stringify(next));
  }
  function updateOrder(id: string, status: OrderStatus) {
    const next = orders.map((order) => order.id === id ? { ...order, status } : order);
    setOrders(next);
    localStorage.setItem("salonja-orders", JSON.stringify(next));
  }

  const normalizedQuery = query.trim().toLocaleLowerCase("es");
  const visibleBookings = [...bookings]
    .filter((booking) => `${booking.name} ${booking.phone} ${booking.service} ${booking.date}`.toLocaleLowerCase("es").includes(normalizedQuery))
    .sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`));
  const visibleOrders = [...orders]
    .filter((order) => `${order.name} ${order.phone} ${order.lines.map((line) => line.item.name).join(" ")}`.toLocaleLowerCase("es").includes(normalizedQuery))
    .reverse();
  function addProduct(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const next = [...products, { id: Date.now(), name, category, price: Number(price), image: image || "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=700&q=85", label: "Nuevo" }];
    saveProducts(next); setName(""); setPrice(""); setImage(""); setMessage("Producto guardado en este navegador.");
  }

  return <main className="admin-layout"><aside className="admin-sidebar"><Link href="/" className="brand" aria-label="Salón JA"><Image className="brand-logo" src="/salon-ja-logo.svg" width={480} height={120} alt="Salón JA · Beauty Studio" /></Link><span className="admin-caption">ESPACIO DE TRABAJO</span><nav>{["Resumen", "Citas", "Pedidos", "Productos"].map((item) => <button key={item} className={tab === item ? "admin-nav active" : "admin-nav"} onClick={() => setTab(item)}><span>{item === "Resumen" ? "◫" : item === "Citas" ? "◷" : item === "Pedidos" ? "▢" : "✳"}</span>{item}{item === "Citas" && bookings.length > 0 && <i>{bookings.length}</i>}</button>)}</nav><div className="admin-sidebar-bottom"><span className="admin-avatar">JA</span><div><b>Salón JA</b><small>Administración</small></div></div></aside><section className="admin-main"><header className="admin-top"><div><span className="eyebrow">SALÓN JA / ADMIN</span><h1>{tab}</h1></div><Link className="admin-view-site" href="/">Ver tienda pública ↗</Link></header><div className="admin-content"><div className="admin-welcome"><div><span className="eyebrow">TU ESPACIO, TU RITMO</span><h2>Hola, <em>Salón JA.</em></h2><p>Este es el resumen de tu actividad guardada en este dispositivo.</p></div><span className="welcome-flower">✳</span></div><div className="admin-stats"><article><span>CITAS REGISTRADAS</span><b>{bookings.length.toString().padStart(2, "0")}</b><small>En este navegador</small></article><article><span>PEDIDOS RECIBIDOS</span><b>{orders.length.toString().padStart(2, "0")}</b><small>En este navegador</small></article><article><span>PRODUCTOS PROPIOS</span><b>{products.length.toString().padStart(2, "0")}</b><small>Catálogo personalizado</small></article><article><span>VENTAS SOLICITADAS</span><b>{money(orders.reduce((sum, order) => sum + order.total, 0))}</b><small>Valor de pedidos</small></article></div>

      {(tab === "Resumen" || tab === "Citas") && <section className="admin-table-card"><div className="admin-card-heading"><div><span className="eyebrow">AGENDA</span><h2>{tab === "Resumen" ? "Próximas citas" : "Todas las citas"}</h2></div><div className="admin-card-actions">{tab === "Citas" && <label className="admin-search"><span>⌕</span><input aria-label="Buscar citas" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Buscar cliente o servicio" /></label>}{tab === "Resumen" && <button onClick={() => setTab("Citas")}>Ver todas ↗</button>}</div></div>{bookings.length === 0 ? <div className="admin-empty"><span>◷</span><p>Aún no hay citas registradas.<br />Cuando alguien reserve, aparecerá aquí.</p></div> : visibleBookings.length === 0 ? <div className="admin-empty compact-empty"><p>No hay citas que coincidan con “{query}”.</p></div> : <div className="admin-table-wrap"><table><thead><tr><th>CLIENTE</th><th>SERVICIO</th><th>FECHA</th><th>HORA</th><th>ESTADO</th><th>CONTACTO</th></tr></thead><tbody>{(tab === "Resumen" ? visibleBookings.slice(0, 5) : visibleBookings).map((b) => { const status = b.status || "Pendiente"; return <tr key={b.id}><td data-label="Cliente"><b>{b.name}</b></td><td data-label="Servicio">{b.service}</td><td data-label="Fecha">{dateLabel(b.date)}</td><td data-label="Hora">{b.time}</td><td data-label="Estado"><label className={`status-control status-${statusClass(status)}`}><span /> <select aria-label={`Estado de cita de ${b.name}`} value={status} onChange={(event) => updateBooking(b.id, event.target.value as BookingStatus)}>{bookingStatuses.map((option) => <option key={option}>{option}</option>)}</select></label></td><td data-label="Contacto"><a href={`https://wa.me/${b.phone.replace(/\D/g, "")}`} target="_blank" rel="noreferrer">WhatsApp ↗</a></td></tr>; })}</tbody></table></div>}</section>}

      {(tab === "Resumen" || tab === "Pedidos") && <section className="admin-table-card"><div className="admin-card-heading"><div><span className="eyebrow">TIENDA</span><h2>{tab === "Resumen" ? "Pedidos recientes" : "Todos los pedidos"}</h2></div><div className="admin-card-actions">{tab === "Pedidos" && <label className="admin-search"><span>⌕</span><input aria-label="Buscar pedidos" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Buscar cliente o producto" /></label>}{tab === "Resumen" && <button onClick={() => setTab("Pedidos")}>Ver todos ↗</button>}</div></div>{orders.length === 0 ? <div className="admin-empty"><span>▢</span><p>Todavía no hay pedidos.<br />Los pedidos de la tienda aparecerán aquí.</p></div> : visibleOrders.length === 0 ? <div className="admin-empty compact-empty"><p>No hay pedidos que coincidan con “{query}”.</p></div> : <div className="admin-table-wrap"><table><thead><tr><th>CLIENTE</th><th>ARTÍCULOS</th><th>TOTAL</th><th>ESTADO</th><th>CONTACTO</th><th>FECHA</th></tr></thead><tbody>{(tab === "Resumen" ? visibleOrders.slice(0, 5) : visibleOrders).map((order) => { const status = order.status || "Pendiente"; return <tr key={order.id}><td data-label="Cliente"><b>{order.name}</b></td><td data-label="Artículos">{order.lines.map((line) => `${line.item.name} ×${line.quantity}`).join(", ")}</td><td data-label="Total"><b>{money(order.total)}</b></td><td data-label="Estado"><label className={`status-control status-${statusClass(status)}`}><span /> <select aria-label={`Estado del pedido de ${order.name}`} value={status} onChange={(event) => updateOrder(order.id, event.target.value as OrderStatus)}>{orderStatuses.map((option) => <option key={option}>{option}</option>)}</select></label></td><td data-label="Contacto"><a href={`https://wa.me/${order.phone.replace(/\D/g, "")}`} target="_blank" rel="noreferrer">WhatsApp ↗</a></td><td data-label="Fecha">{new Date(order.createdAt).toLocaleDateString("es-BO")}</td></tr>; })}</tbody></table></div>}</section>}

      {tab === "Productos" && <section className="admin-table-card"><div className="admin-card-heading"><div><span className="eyebrow">CATÁLOGO</span><h2>Gestionar productos</h2></div><span className="admin-count">{products.length} productos agregados</span></div><form className="product-form" onSubmit={addProduct}><label>Nombre<input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Ej. Glow Serum" /></label><label>Categoría<select value={category} onChange={(e) => setCategory(e.target.value)}><option>Piel</option><option>Cabello</option><option>Cuidado</option></select></label><label>Precio (Bs)<input required type="number" min="1" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="150" /></label><label>URL de imagen (opcional)<input value={image} onChange={(e) => setImage(e.target.value)} placeholder="https://..." /></label><button className="button dark">Añadir producto +</button></form>{products.length > 0 && <div className="admin-product-list">{products.map((p) => <div key={p.id}><div className="admin-product-photo" style={{ backgroundImage: `url("${p.image}")` }} /><b>{p.name}</b><span>{p.category}</span><strong>{money(p.price)}</strong><button aria-label={`Eliminar ${p.name}`} onClick={() => saveProducts(products.filter((item) => item.id !== p.id))}>Eliminar</button></div>)}</div>}</section>}
      {message && <p className="admin-message">{message}</p>}<div className="admin-local-note"><span>ℹ</span><p><b>Modo de demostración local.</b> Los datos se guardan únicamente en este navegador y no se sincronizan entre dispositivos. Antes de operar públicamente, conecta una base de datos y protege este panel con autenticación.</p></div></div></section></main>;
}

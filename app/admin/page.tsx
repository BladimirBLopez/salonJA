"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type Booking = { id: string; name: string; phone: string; service: string; date: string; time: string; createdAt: string };
type OrderLine = { item: { name: string; price: number }; quantity: number };
type Order = { id: string; name: string; phone: string; lines: OrderLine[]; total: number; createdAt: string };
type Product = { id: number; name: string; category: string; price: number; image: string; label: string };
const money = (n: number) => `Bs ${n.toFixed(0)}`;
const dateLabel = (value: string) => value ? new Date(`${value}T12:00:00`).toLocaleDateString("es-BO", { day: "2-digit", month: "short", year: "numeric" }) : "—";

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

  useEffect(() => {
    try {
      setBookings(JSON.parse(localStorage.getItem("salonja-bookings") || "[]") as Booking[]);
      setOrders(JSON.parse(localStorage.getItem("salonja-orders") || "[]") as Order[]);
      setProducts(JSON.parse(localStorage.getItem("salonja-products") || "[]") as Product[]);
    } catch { setMessage("No se pudieron leer los datos guardados en este navegador."); }
  }, []);

  function saveProducts(next: Product[]) { setProducts(next); localStorage.setItem("salonja-products", JSON.stringify(next)); }
  function addProduct(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const next = [...products, { id: Date.now(), name, category, price: Number(price), image: image || "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=700&q=85", label: "Nuevo" }];
    saveProducts(next); setName(""); setPrice(""); setImage(""); setMessage("Producto guardado en este navegador.");
  }

  return <main className="admin-layout"><aside className="admin-sidebar"><Link href="/" className="brand"><span className="brand-mark">J<span>A</span></span><span className="brand-copy">SALÓN <b>JA</b></span></Link><span className="admin-caption">ESPACIO DE TRABAJO</span><nav>{["Resumen", "Citas", "Pedidos", "Productos"].map((item) => <button key={item} className={tab === item ? "admin-nav active" : "admin-nav"} onClick={() => setTab(item)}><span>{item === "Resumen" ? "◫" : item === "Citas" ? "◷" : item === "Pedidos" ? "▢" : "✳"}</span>{item}{item === "Citas" && bookings.length > 0 && <i>{bookings.length}</i>}</button>)}</nav><div className="admin-sidebar-bottom"><span className="admin-avatar">JA</span><div><b>Salón JA</b><small>Administración</small></div></div></aside><section className="admin-main"><header className="admin-top"><div><span className="eyebrow">SALÓN JA / ADMIN</span><h1>{tab}</h1></div><Link className="admin-view-site" href="/">Ver tienda pública ↗</Link></header><div className="admin-content"><div className="admin-welcome"><div><span className="eyebrow">TU ESPACIO, TU RITMO</span><h2>Hola, <em>Salón JA.</em></h2><p>Este es el resumen de tu actividad guardada en este dispositivo.</p></div><span className="welcome-flower">✳</span></div><div className="admin-stats"><article><span>CITAS REGISTRADAS</span><b>{bookings.length.toString().padStart(2, "0")}</b><small>En este navegador</small></article><article><span>PEDIDOS RECIBIDOS</span><b>{orders.length.toString().padStart(2, "0")}</b><small>En este navegador</small></article><article><span>PRODUCTOS PROPIOS</span><b>{products.length.toString().padStart(2, "0")}</b><small>Catálogo personalizado</small></article><article><span>VENTAS SOLICITADAS</span><b>{money(orders.reduce((sum, order) => sum + order.total, 0))}</b><small>Valor de pedidos</small></article></div>

      {(tab === "Resumen" || tab === "Citas") && <section className="admin-table-card"><div className="admin-card-heading"><div><span className="eyebrow">AGENDA</span><h2>Próximas citas</h2></div><button onClick={() => setTab("Citas")}>Ver todas ↗</button></div>{bookings.length === 0 ? <div className="admin-empty"><span>◷</span><p>Aún no hay citas registradas.<br />Cuando alguien reserve, aparecerá aquí.</p></div> : <div className="admin-table-wrap"><table><thead><tr><th>CLIENTE</th><th>SERVICIO</th><th>FECHA</th><th>HORA</th><th>CONTACTO</th></tr></thead><tbody>{[...bookings].sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`)).map((b) => <tr key={b.id}><td><b>{b.name}</b></td><td>{b.service}</td><td>{dateLabel(b.date)}</td><td>{b.time}</td><td><a href={`https://wa.me/${b.phone.replace(/\D/g, "")}`} target="_blank" rel="noreferrer">{b.phone} ↗</a></td></tr>)}</tbody></table></div>}</section>}

      {(tab === "Resumen" || tab === "Pedidos") && <section className="admin-table-card"><div className="admin-card-heading"><div><span className="eyebrow">TIENDA</span><h2>Pedidos recientes</h2></div><button onClick={() => setTab("Pedidos")}>Ver todos ↗</button></div>{orders.length === 0 ? <div className="admin-empty"><span>▢</span><p>Todavía no hay pedidos.<br />Los pedidos de la tienda aparecerán aquí.</p></div> : <div className="admin-table-wrap"><table><thead><tr><th>CLIENTE</th><th>ARTÍCULOS</th><th>TOTAL</th><th>CONTACTO</th><th>FECHA</th></tr></thead><tbody>{[...orders].reverse().map((order) => <tr key={order.id}><td><b>{order.name}</b></td><td>{order.lines.map((line) => `${line.item.name} ×${line.quantity}`).join(", ")}</td><td><b>{money(order.total)}</b></td><td><a href={`https://wa.me/${order.phone.replace(/\D/g, "")}`} target="_blank" rel="noreferrer">WhatsApp ↗</a></td><td>{new Date(order.createdAt).toLocaleDateString("es-BO")}</td></tr>)}</tbody></table></div>}</section>}

      {tab === "Productos" && <section className="admin-table-card"><div className="admin-card-heading"><div><span className="eyebrow">CATÁLOGO</span><h2>Gestionar productos</h2></div><span className="admin-count">{products.length} productos agregados</span></div><form className="product-form" onSubmit={addProduct}><label>Nombre<input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Ej. Glow Serum" /></label><label>Categoría<select value={category} onChange={(e) => setCategory(e.target.value)}><option>Piel</option><option>Cabello</option><option>Cuidado</option></select></label><label>Precio (Bs)<input required type="number" min="1" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="150" /></label><label>URL de imagen (opcional)<input value={image} onChange={(e) => setImage(e.target.value)} placeholder="https://..." /></label><button className="button dark">Añadir producto +</button></form>{products.length > 0 && <div className="admin-product-list">{products.map((p) => <div key={p.id}><div className="admin-product-photo" style={{ backgroundImage: `url("${p.image}")` }} /><b>{p.name}</b><span>{p.category}</span><strong>{money(p.price)}</strong><button aria-label={`Eliminar ${p.name}`} onClick={() => saveProducts(products.filter((item) => item.id !== p.id))}>Eliminar</button></div>)}</div>}</section>}
      {message && <p className="admin-message">{message}</p>}<div className="admin-local-note"><span>ℹ</span><p><b>Modo de demostración local.</b> Los datos se guardan únicamente en este navegador y no se sincronizan entre dispositivos. Antes de operar públicamente, conecta una base de datos y protege este panel con autenticación.</p></div></div></section></main>;
}

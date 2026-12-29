# Salón JA

Sitio público y panel de gestión de un salón de belleza, construido con Next.js App Router, React y TypeScript.

## Ejecutar localmente

```bash
npm install
npm run dev
```

Abre `http://localhost:3000`. El panel de gestión está en `/admin`.

## Funcionalidades

- Catálogo público de servicios y productos con filtros.
- Bolsa de compra y registro de solicitudes de pedido.
- Formulario de solicitud de citas.
- Panel para consultar citas y pedidos y administrar productos.
- Diseño adaptable a móvil y escritorio.

## Alcance actual

Esta primera versión guarda pedidos, citas y productos en `localStorage` del navegador; los datos no se sincronizan entre usuarios ni dispositivos. El panel `/admin` no tiene autenticación. No procesa pagos ni confirma automáticamente citas. Para operar en producción se debe conectar una base de datos, añadir autenticación/autorización de administración y configurar el canal real de confirmación y entrega.

Los precios, servicios, ubicación, contactos y textos son valores de ejemplo editables para Salón JA.

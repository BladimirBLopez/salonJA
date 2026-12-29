import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Salón JA | Tu belleza, a tu manera",
  description: "Reserva tu cita y descubre nuestros servicios y productos de belleza en Salón JA.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="es"><body>{children}</body></html>;
}

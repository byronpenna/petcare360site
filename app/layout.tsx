import type { Metadata, Viewport } from "next";
import { Inter, Nunito_Sans } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const nunito = Nunito_Sans({
  subsets: ["latin"],
  weight: ["700", "800", "900"],
  variable: "--font-nunito",
  display: "swap",
});

export const metadata: Metadata = {
  title: "PetCare 360 Veterinaria · Especialistas para tu mascota",
  description:
    "Oncología, neurología, cardiología, neumología, odontología y cirugías para perros y gatos. Conoce a quien atenderá a tu mascota y pide tu cita.",
};

export const viewport: Viewport = {
  themeColor: "#07525c",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={`${inter.variable} ${nunito.variable}`}>
      <body>{children}</body>
    </html>
  );
}

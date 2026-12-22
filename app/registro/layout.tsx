import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Crea tu cuenta · PetCare 360 Veterinaria",
  robots: { index: false, follow: false },
};

export default function RegistroLayout({ children }: { children: React.ReactNode }) {
  return children;
}

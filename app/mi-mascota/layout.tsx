import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Mi mascota · PetCare 360 Veterinaria",
  robots: { index: false, follow: false },
};

export default function MiMascotaLayout({ children }: { children: React.ReactNode }) {
  return children;
}

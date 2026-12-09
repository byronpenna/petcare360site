import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Sitio estático: no hay lógica de servidor. El formulario de cita arma un
  // mensaje de WhatsApp en el navegador hasta que exista el sistema de reservas.
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
};

export default nextConfig;

import type { NextConfig } from 'next';

// Configurația globală Next.js.
// În acest demo rămâne intenționat foarte mică pentru a păstra proiectul ușor de înțeles.
const nextConfig: NextConfig = {
  // React Strict Mode ajută la detectarea mai rapidă a unor probleme în dezvoltare.
  // Nu schimbă API-ul aplicației, ci doar activează verificări suplimentare.
  reactStrictMode: true,
};

// Exportăm configurația pentru a fi citită de Next la pornire și la build.
export default nextConfig;

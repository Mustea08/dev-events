import type { Metadata } from "next";
import { Geist, Martian_Mono, Schibsted_Grotesk } from "next/font/google";
import LightRays from "./components/LightRays";
import Navbar from "./components/Navbar";
import "./globals.css";

const geist = Geist({ subsets: ["latin"], variable: "--font-sans" });

const schibstedGrotesk = Schibsted_Grotesk({
  variable: "--font-schibsted",
  subsets: ["latin"],
});

const martianMono = Martian_Mono({
  variable: "--font-martian-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Dev Event",
  description: "The Hub for All Things Tech",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body
        className={`${schibstedGrotesk.variable} ${martianMono.variable} ${geist.variable} min-h-screen`}
      >
        <Navbar />
        <div className="absolute inset-0 top-0 z-[-1] min-h-screen">
          <LightRays
            raysOrigin="top-center-offset"
            raysColor="#5dfeca"
            raysSpeed={0.5}
            lightSpread={0.9}
            rayLength={1.4}
            followMouse
            mouseInfluence={0.02}
            noiseAmount={0}
            distortion={0}
          />
        </div>
        <main>{children}</main>
      </body>
    </html>
  );
}

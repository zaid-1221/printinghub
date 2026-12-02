import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import "../globals.css";
import "../(live)/storefront-overrides.css";

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-headline",
  subsets: ["latin"],
  weight: ["600", "700", "800"],
});

const inter = Inter({
  variable: "--font-body",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export default function StitchLayout({ children }: LayoutProps<"/">) {
  return (
    <div className={`stitch-app ${plusJakarta.variable} ${inter.variable} min-h-screen antialiased`}>
      <link
        href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200&display=swap"
        rel="stylesheet"
      />
      {children}
    </div>
  );
}
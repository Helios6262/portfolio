import type { Metadata } from "next";
import "@fontsource/jost/400.css";
import "@fontsource/jost/500.css";
import "@fontsource/ibm-plex-sans/400.css";
import "@fontsource/ibm-plex-sans/500.css";
import "@fontsource/ibm-plex-mono/400.css";
import "@fontsource/ibm-plex-mono/500.css";
import "./globals.css";
import { site } from "@/content/site";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Motion } from "@/components/Motion";
import { SmoothScroll } from "@/components/SmoothScroll";

export const metadata: Metadata = {
  title: { default: `${site.shortName} · Portfolio`, template: `%s · ${site.shortName}` },
  description: site.description,
};

// Layout rule: the page never reflows.
// Computers show the 1024px layout at real size, whatever the window width.
// Tablets fit the 1024px layout to their screen. Phones get the 360px layout, fitted to their screen.
// The script sets the "phone" class and a --fit scale on <html>; globals.css applies it with "zoom".
const fitScript = `(function(){
  var d=document.documentElement;
  if(!window.matchMedia('(pointer: coarse)').matches) return;
  var phone=Math.min(screen.width,screen.height)<600;
  if(phone) d.classList.add('phone');
  function fit(){
    var w=d.clientWidth||window.innerWidth;
    d.style.setProperty('--fit', String(phone ? w/360 : Math.min(w/1024,1)));
  }
  fit();
  window.addEventListener('resize',fit);
})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: fitScript }} />
      </head>
      <body>
        <Header />
        {children}
        <Footer />
        <Motion />
        <SmoothScroll />
      </body>
    </html>
  );
}

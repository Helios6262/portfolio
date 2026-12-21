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
// Visitor counts (Vercel Web Analytics): no cookies, nothing stored on the visitor's device, so no consent banner.
import { Analytics } from "@vercel/analytics/next";

// The card that shows when the address is pasted into WhatsApp, LinkedIn, an email or a message (public/og.jpg),
// and the tab icon (app/icon.svg).
export const metadata: Metadata = {
  metadataBase: new URL("https://www.heliosestevez.com"),
  title: { default: `${site.shortName} · Portfolio`, template: `%s · ${site.shortName}` },
  description: site.description,
  openGraph: {
    type: "website",
    siteName: site.name,
    title: `${site.name} · Portfolio`,
    description: site.description,
    images: [{ url: "/og.jpg", width: 1200, height: 630, alt: `${site.name}: portfolio` }],
  },
  twitter: { card: "summary_large_image", images: ["/og.jpg"] },
};

// Layout rule: the page never reflows.
// Computers show the 1024px layout at real size, whatever the window width.
// Tablets fit the 1024px layout to their screen. Phones get the 360px layout, fitted to their screen.
// On phones and tablets the fitting is done by the browser itself, through the viewport width (360 or 1024):
// it scales the finished page on the graphics chip, so scrolling stays smooth. CSS "zoom" did the same job
// but made every scrolled frame cost about twice as much (measured on a throttled phone), so it is now only
// used on a computer whose window is narrower than 1024px.
// The script sets the "phone" (or "tablet") class on <html>, the viewport width, and --fit for globals.css.
const fitScript = `(function(){
  var d=document.documentElement;
  if(!window.matchMedia('(pointer: coarse)').matches){
    var fitDesk=function(){ d.style.setProperty('--fit', String(Math.min((d.clientWidth||window.innerWidth)/1024,1))); };
    fitDesk(); window.addEventListener('resize',fitDesk); return;
  }
  var phone=Math.min(screen.width,screen.height)<600;
  d.classList.add(phone?'phone':'tablet');
  var want=phone?'width=360':'width=1024';
  function apply(){
    var ms=document.querySelectorAll('meta[name="viewport"]');
    if(!ms.length){ var n=document.createElement('meta'); n.name='viewport'; document.head.appendChild(n); ms=[n]; }
    for(var i=0;i<ms.length;i++) if(ms[i].getAttribute('content')!==want) ms[i].setAttribute('content',want);
  }
  apply();
  // React adds a second viewport tag when the page wakes up: every viewport tag gets our width.
  new MutationObserver(apply).observe(document.head,{subtree:true,childList:true,attributes:true,attributeFilter:['content']});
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
        <Analytics />
      </body>
    </html>
  );
}

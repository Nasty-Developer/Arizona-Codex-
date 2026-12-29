import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { Providers } from "./providers";
import { BrandIntro } from "@/components/brand/brand-intro";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { MobileTabBar } from "@/components/layout/mobile-tab-bar";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-jakarta",
});

export const metadata: Metadata = {
  title: {
    default: "Arizona — Everything you need. One place.",
    template: "%s · Arizona",
  },
  description:
    "Arizona brings local businesses, products, food, services, freelancers and mobility discovery into one place, with catalogue browsing, booking requests and enquiries.",
  applicationName: "Arizona",
  authors: [{ name: "Tanvi Tapase" }],
  robots: { index: false, follow: false },
  openGraph: {
    title: "Arizona — Everything you need. One place.",
    description: "Arizona: local businesses, services and products with catalogue browsing, booking requests and enquiries.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fffaf2" },
    { media: "(prefers-color-scheme: dark)", color: "#080f20" },
  ],
  width: "device-width",
  initialScale: 1,
};

const THEME_SCRIPT = `(function(){try{if(!sessionStorage.getItem("arizona.intro.v1")&&!matchMedia("(prefers-reduced-motion: reduce)").matches)document.documentElement.dataset.intro="start";var raw=localStorage.getItem('arizona.demo.v1');var theme='system';if(raw){var parsed=JSON.parse(raw);if(parsed&&parsed.theme){theme=parsed.theme;}}var dark=theme==='dark'||(theme!=='light'&&window.matchMedia('(prefers-color-scheme: dark)').matches);document.documentElement.dataset.theme=dark?'dark':'light';document.documentElement.style.colorScheme=dark?'dark':'light';}catch(e){document.documentElement.dataset.theme='light';}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={jakarta.variable}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="min-h-dvh">
        <Providers>
          <BrandIntro />
          <a href="#main" className="skip-link">
            Skip to content
          </a>
          <Header />
          <main id="main" className="pb-24 md:pb-0">
            {children}
          </main>
          <Footer />
          <MobileTabBar />
        </Providers>
      </body>
    </html>
  );
}

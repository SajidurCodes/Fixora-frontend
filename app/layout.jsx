import "./globals.css";
import { Header, Footer } from "@/components/shell";
export const metadata = {
  title: {
    default: "Fixora — Home care, considered.",
    template: "%s · Fixora",
  },
  description:
    "Find home services, schedule experienced technicians, and follow each visit from booking to completion.",
};
export default function Layout({ children }) {
  return (
    <html lang="en" data-theme="dark" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{let t=localStorage.getItem('fx_theme');if(['dark','slate','light'].includes(t))document.documentElement.dataset.theme=t}catch{}",
          }}
        />
      </head>
      <body>
        <a className="skip" href="#main">
          Skip to content
        </a>
        <Header />
        <main id="main">{children}</main>
        <Footer />
      </body>
    </html>
  );
}

"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Sun, Moon, SunMoon, Menu, X, ArrowUpRight } from "lucide-react";
import { Button } from "./ui/button";
export function Brand() {
  return (
    <Link href="/" className="brand" aria-label="Fixora home">
      <i aria-hidden="true">
        <b />
        <b />
        <b />
      </i>
      fixora<span>.</span>
    </Link>
  );
}
export function Header() {
  const path = usePathname(),
    [menu, setMenu] = useState(false),
    [theme, setTheme] = useState("dark");
  useEffect(() => setMenu(false), [path]);
  useEffect(
    () => setTheme(document.documentElement.dataset.theme || "dark"),
    [],
  );
  function change(e) {
    const v = e.target.value;
    setTheme(v);
    document.documentElement.dataset.theme = v;
    try {
      localStorage.setItem("fx_theme", v);
    } catch {}
  }
  const Icon = theme === "light" ? Sun : theme === "slate" ? SunMoon : Moon;
  return (
    <header className="header">
      <div className="wrap nav">
        <Brand />
        <nav className={menu ? "opened" : ""} aria-label="Main navigation">
          <Link href="/services">Services</Link>
          <Link href="/technicians">Technicians</Link>
          <Link href="/#process" onClick={() => setMenu(false)}>
            How it works
          </Link>
          <Link href="/register/technician">For professionals</Link>
        </nav>
        <div className="nav-end">
          <label className="theme">
            <Icon size={17} />
            <select aria-label="Color theme" value={theme} onChange={change}>
              <option value="dark">Dark</option>
              <option value="slate">Semi-dark</option>
              <option value="light">Light</option>
            </select>
          </label>
          <Button asChild size="small">
            <Link href="/workspace">
              My account <ArrowUpRight size={14} />
            </Link>
          </Button>
          <button
            className="mobile-nav"
            aria-label="Toggle navigation"
            aria-expanded={menu}
            onClick={() => setMenu(!menu)}
          >
            {menu ? <X /> : <Menu />}
          </button>
        </div>
      </div>
    </header>
  );
}
export function Footer() {
  return (
    <footer className="wrap footer">
      <Brand />
      <span>Care for the place you call home.</span>
      <Link href="/services">Find a service ↗</Link>
      <Link href="/register/technician">Become a technician ↗</Link>
    </footer>
  );
}

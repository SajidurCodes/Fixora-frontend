import Link from "next/link";
import {
  Search,
  ArrowUpRight,
  ArrowRight,
  ShieldCheck,
  CalendarClock,
  ScanLine,
  Armchair,
  PlugZap,
  Droplets,
  Compass,
  Wrench,
  Check,
  MoveDown,
} from "lucide-react";
import { Button } from "@/components/ui/button";
const editorial = [
  [
    "Climate & comfort",
    "Cooling, heating and the air around you.",
    "/comfort.jpg",
    "air",
    Armchair,
  ],
  [
    "Electrical care",
    "Lighting and power for everyday living.",
    "/lighting.jpg",
    "electrical",
    PlugZap,
  ],
  [
    "Water & plumbing",
    "Care for the fixtures you rely on.",
    "/bathroom.jpg",
    "plumbing",
    Droplets,
  ],
];
export default function Home() {
  return (
    <div className="home">
      <section className="wrap hero">
        <div className="hero-copy">
          <div className="kicker">
            <span className="line" />
            HOME SERVICES
          </div>
          <h1>
            A home that
            <br />
            works <em>for you.</em>
          </h1>
          <p>
            From a small repair to a seasonal tune-up, find the right service
            and follow every visit in one place.
          </p>
          <div className="row hero-actions">
            <Button asChild>
              <Link href="/services">
                Explore services <ArrowUpRight size={18} />
              </Link>
            </Button>
            <Link className="textlink" href="#process">
              How it works <MoveDown size={14} />
            </Link>
          </div>
          <div className="hero-notes">
            <span>
              <ShieldCheck /> Approved technicians
            </span>
            <span>
              <CalendarClock /> Scheduled visits
            </span>
          </div>
        </div>
        <figure className="hero-photo">
          <img
            src="/living-room.jpg"
            alt="Sunlight across a carefully furnished living room"
            fetchPriority="high"
          />
          <figcaption>
            <span className="photo-mark">
              <ScanLine size={23} />
            </span>
            <span>
              <small>THE HOME EDIT</small>
              <strong>Living spaces</strong>
            </span>
            <a href="#collection" aria-label="Browse the home edit">
              <ArrowUpRight />
            </a>
          </figcaption>
        </figure>
      </section>
      <section id="collection" className="wrap section">
        <div className="section-heading">
          <div>
            <div className="kicker">
              <span className="line" />
              THE SERVICE EDIT
            </div>
            <h2>
              Care for every corner<span>.</span>
            </h2>
          </div>
          <form className="home-search" action="/services">
            <Search size={17} />
            <input
              type="search"
              name="q"
              aria-label="Find a home service"
              placeholder="Search home services"
            />
            <button aria-label="Search services">
              <ArrowRight size={17} />
            </button>
          </form>
        </div>
        <div className="ed-grid">
          {editorial.map(([title, desc, img, q, Icon]) => (
            <Link key={title} href={"/services?q=" + q} className="ed-card">
              <div className="ed-img">
                <img src={img} alt="" loading="lazy" />
                <span>
                  <Icon size={21} />
                </span>
              </div>
              <div className="ed-body">
                <div>
                  <h3>{title}</h3>
                  <p>{desc}</p>
                </div>
                <ArrowUpRight size={20} />
              </div>
            </Link>
          ))}
        </div>
      </section>
      <section id="process" className="process section">
        <div className="wrap">
          <div className="kicker">
            <span className="line" />
            HOW IT WORKS
          </div>
          <h2>
            From request to <em>resolved.</em>
          </h2>
          <div className="steps">
            {[
              [
                Compass,
                "Find your service",
                "Browse the catalog and choose the care your home needs.",
              ],
              [
                Wrench,
                "Plan the visit",
                "Choose an address and time. Follow your technician’s progress from your workspace.",
              ],
              [
                Check,
                "Close the loop",
                "Pay after the job is complete and leave a review of the visit.",
              ],
            ].map(([Icon, t, d], i) => (
              <article key={t}>
                <div className="step-icon">
                  <Icon />
                </div>
                <small>STEP 0{i + 1}</small>
                <h3>{t}</h3>
                <p>{d}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
      <section className="wrap final-cta">
        <div>
          <div className="kicker">FOR TECHNICIANS</div>
          <h2>
            Make your skills
            <br />
            <em>feel at home.</em>
          </h2>
          <Button asChild>
            <Link href="/register/technician">
              Apply as a technician <ArrowUpRight size={17} />
            </Link>
          </Button>
        </div>
        <img
          loading="lazy"
          src="/kitchen.jpg"
          alt="A bright residential kitchen with carefully fitted cabinetry"
        />
      </section>
    </div>
  );
}

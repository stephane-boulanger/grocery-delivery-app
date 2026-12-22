import { Link } from "react-router-dom";
import { Logo } from "../components/Logo";

export function Home() {
  return (
    <main className="home">
      <div className="home-top-section">
        <div className="home-top-text">
          <div className="home-logo">
            <Logo />
          </div>
          <h1 className="intro-section">
            Everyday groceries, delivered in minutes
          </h1>
          <p className="text-section">
            Fresh produce and pantry staples at supermarket prices. Delivery
            every day from 8 am to midnight.
          </p>
          <Link className="btn-buy" to="/products">
            Shop now
          </Link>
        </div>
        <div className="home-top-images">
          <img
            className="hero-image"
            src={`${import.meta.env.BASE_URL}images/hero.webp`}
            alt="A paper grocery bag filled with fresh produce on a kitchen counter"
            width={640}
            height={480}
            fetchPriority="high"
          />
        </div>
      </div>
      <div className="home-bottom-section">
        <h2 className="text-map">Where we deliver</h2>
        <p className="img-map">Riverside, Hillcrest and Old Town</p>
        <p className="text-map">
          Demo app by{" "}
          <a href="https://github.com/stephane-boulanger">Stéphane Boulanger</a>
          : the neighbourhoods and products are fictional.{" "}
          <a href="https://github.com/stephane-boulanger/grocery-delivery-app">
            Source on GitHub
          </a>
        </p>
      </div>
    </main>
  );
}

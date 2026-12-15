import { Link } from "react-router-dom";
import Logo from "../brand/Logo";
import BasketIllustration from "../brand/BasketIllustration";
import "./app.css";

function App() {
  return (
    <main className="home">
      <div className="home-top-section">
        <div className="home-top-text">
          <div className="home-logo">
            <Logo inverted />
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
          <BasketIllustration />
        </div>
      </div>
      <div className="home-bottom-section">
        <h2 className="text-map">Where we deliver</h2>
        <p className="img-map">Riverside, Hillcrest and Old Town</p>
        <p className="text-map">
          Demo app: the neighbourhoods and products are made up.
        </p>
      </div>
    </main>
  );
}
export default App;

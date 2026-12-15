import React from "react";
import { Link } from "react-router-dom";
import Logo from "../brand/Logo";
import "./header.css";

const Header = () => {
  return (
    <header className="header">
      <div className="left-header">
        <Link to="/" aria-label="Corner Basket home">
          <Logo />
        </Link>
        <input
          className="searchbar-header"
          type="search"
          placeholder="Search..."
          aria-label="Search products"
        />
      </div>
      <div className="right-header">
        <button type="button" className="btn-cart header-btn">
          Cart
        </button>
      </div>
    </header>
  );
};

export default Header;

import React from "react";
import "./sidebar.css";

const HomeIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M3 11 12 3l9 8v10h-6v-6H9v6H3z" fill="currentColor" />
  </svg>
);

const Sidebar = () => {
  return (
    <aside className="sidebar">
      <div className="side-delivery">
        <div className="address-btn">
          <div className="time-delivery">12 mins</div>
          <div className="address-delivery">Add address</div>
        </div>
      </div>
      <nav className="sidebar-menu" aria-label="Shop sections">
        <div className="navigation">
          <p>Navigation</p>
          <div>
            <p>
              <HomeIcon /> Home
            </p>
          </div>
        </div>
        <div className="categories">
          <p>Categories</p>
          <div>
            <p>
              <HomeIcon /> Drinks
            </p>
          </div>
        </div>
        <div className="sidebar-faq">
          <p>
            <HomeIcon /> FAQ
          </p>
        </div>
      </nav>
    </aside>
  );
};

export default Sidebar;

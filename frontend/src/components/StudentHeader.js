import React from "react";

function Footer() {
  return (
    <footer className="site-footer">
      <div>
        <strong>PaperWallet</strong>
        <span>
          {" "}• Online Paper Management System
        </span>
      </div>

      <div>
        © {new Date().getFullYear()} PaperWallet
      </div>
    </footer>
  );
}

export default Footer;
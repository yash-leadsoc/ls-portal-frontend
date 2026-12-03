import { useState } from "react";
import { createPortal } from "react-dom";
import { QRCodeSVG } from "qrcode.react";
import "./MobileAppPopup.css";

export default function MobileAppPopup() {
  const [open, setOpen] = useState(false);

  const installUrl = "https://tedp.leadsoc.com/";

  const popup = open && (
    <div className="mobile-app-overlay" onClick={() => setOpen(false)}>
      <div
        className="mobile-app-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="mobile-app-title"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          className="mobile-app-close"
          onClick={() => setOpen(false)}
          aria-label="Close popup"
        >
          ×
        </button>

        <div className="mobile-app-modal-icon">📱</div>

        <h2 id="mobile-app-title">LeadSoc Mobile App</h2>

        <p>Scan this QR code to download the application.</p>

        <div className="mobile-app-qr">
          <QRCodeSVG value={installUrl} size={180} level="H" includeMargin />
        </div>

        {/* <a
          href={installUrl}
          className="mobile-app-install"
          target="_blank"
          rel="noopener noreferrer"
        >
          Open LeadSoc Portal
        </a> */}

        <small className="mobile-app-note">Available for Android</small>
      </div>
    </div>
  );

  return (
    <>
      <button
        className="mobile-app-trigger"
        type="button"
        onClick={() => setOpen(true)}
      >
        <span className="mobile-app-icon">📱</span>

        <span className="mobile-app-label">
          <strong>Mobile App</strong>
          <small>Install LeadSoc</small>
        </span>

        <span className="mobile-app-arrow">↗</span>
      </button>

      {popup && createPortal(popup, document.body)}
    </>
  );
}

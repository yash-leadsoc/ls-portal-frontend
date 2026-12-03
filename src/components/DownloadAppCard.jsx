
import React from "react";
import { QRCodeSVG } from "qrcode.react";
import { MdDownload, MdPhoneAndroid } from "react-icons/md";
import "../../src/index.css";

export default function DownloadAppCard() {
  const installUrl = `${window.location.origin}/install`;

  return (
    <div className="download-app-card">
      <div className="download-app-content">
        <span className="download-app-label">
          MOBILE APPLICATION
        </span>

        <h2>Download LeadSoc App</h2>

        <p>
          Get quick access to your training portal.
          Scan the QR code and install LeadSoc
          directly on your mobile device.
        </p>

        <a href="/install" className="download-app-button">
          <MdDownload size={19} />
          Install Mobile App
        </a>

        <span className="download-app-note">
          <MdPhoneAndroid size={16} />
          Available for Android & iOS
        </span>
      </div>

      <div className="download-app-qr">
        <div className="qr-white-box">
          <QRCodeSVG
            value={installUrl}
            size={145}
            level="H"
            includeMargin
          />
        </div>

        <span>SCAN TO INSTALL</span>
      </div>
    </div>
  );
}


import React, { useEffect, useState } from "react";
import { QRCodeSVG } from "qrcode.react";

export function InstallButton() {
  const [installPrompt, setInstallPrompt] = useState(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isIOS, setIsIOS] = useState(false);

  useEffect(() => {
    const installed =
      window.matchMedia("(display-mode: standalone)").matches ||
      window.navigator.standalone === true;

    setIsInstalled(installed);

    const ios = /iphone|ipad|ipod/i.test(
      window.navigator.userAgent
    );

    setIsIOS(ios);

    const handleInstall = (event) => {
      event.preventDefault();
      setInstallPrompt(event);
    };

    window.addEventListener(
      "beforeinstallprompt",
      handleInstall
    );

    window.addEventListener("appinstalled", () => {
      setIsInstalled(true);
      setInstallPrompt(null);
    });

    return () => {
      window.removeEventListener(
        "beforeinstallprompt",
        handleInstall
      );
    };
  }, []);

  const installApp = async () => {
    if (!installPrompt) return;

    await installPrompt.prompt();

    const result = await installPrompt.userChoice;

    if (result.outcome === "accepted") {
      setInstallPrompt(null);
    }
  };

  if (isInstalled) {
    return (
      <p>LeadSoc is already installed!</p>
    );
  }

  if (installPrompt) {
    return (
      <button onClick={installApp}>
        Install LeadSoc App
      </button>
    );
  }

  if (isIOS) {
    return (
      <div>
        <h3>Install LeadSoc on iPhone</h3>
        <p>1. Open this page in Safari.</p>
        <p>2. Tap the Share icon.</p>
        <p>3. Select Add to Home Screen.</p>
        <p>4. Tap Add.</p>
      </div>
    );
  }

  return (
    <p>
      Open this website in Chrome or another
      supported browser and use its Install App
      or Add to Home Screen option.
    </p>
  );
}

export default function PWAInstall() {
  const installUrl =
    `${window.location.origin}/install`;

  return (
    <div style={{
      padding: 24,
      textAlign: "center",
      maxWidth: 400,
      margin: "auto"
    }}>
      <h2>Install LeadSoc</h2>

      <p>
        Access your LeadSoc portal directly
        from your mobile home screen.
      </p>

      <InstallButton />

      <hr />

      <h3>Scan to install</h3>

      <QRCodeSVG
        value={installUrl}
        size={220}
        level="H"
        includeMargin
      />

      <p>
        Scan this QR code using your mobile phone.
      </p>
    </div>
  );
}

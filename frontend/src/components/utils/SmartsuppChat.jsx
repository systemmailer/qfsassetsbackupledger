// components/SmartsuppChat.js
import { useEffect } from 'react';

const SmartsuppChat = () => {
  useEffect(() => {
    // Don't inject in standalone PWA — external scripts break iOS standalone mode
    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      window.navigator.standalone === true
    if (isStandalone) return

    window._smartsupp = window._smartsupp || {};
    window._smartsupp.key = '45a265c07affcfc19bf26d1ebfb4aeb248da59a6';

    const script = document.createElement('script');
    script.type = 'text/javascript';
    script.async = true;
    script.src = 'https://www.smartsuppchat.com/loader.js?';
    document.body.appendChild(script);

    return () => {
      delete window._smartsupp;
    };
  }, []);

  return null; // No visible output
};

export default SmartsuppChat;

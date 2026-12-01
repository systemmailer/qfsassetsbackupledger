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
    window._smartsupp.key = '25fe53ad861aebd5122ad8c697162184e601037c';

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

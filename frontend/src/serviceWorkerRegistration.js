export const registerSW = () => {
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker
        .register('/sw.js')
        .then(() => console.log('✅ PWA enabled'))
        .catch(() => console.log('❌ PWA failed'));
    });
  }
};

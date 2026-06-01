import { Capacitor } from '@capacitor/core';
import { StatusBar, Style } from '@capacitor/status-bar';
import { SplashScreen } from '@capacitor/splash-screen';
import { App } from '@capacitor/app';

export function isNative() {
  return Capacitor.isNativePlatform();
}

export async function setupMobileApp(darkMode) {
  if (!isNative()) return;

  await SplashScreen.hide({ fadeOutDuration: 300 });

  await StatusBar.setStyle({ style: darkMode ? Style.Dark : Style.Light });
  await StatusBar.setBackgroundColor({ color: darkMode ? '#1C1B1F' : '#F3EFF4' });
  await StatusBar.setOverlaysWebView({ overlay: false });
}

export function setupBackButton(navigate, location) {
  if (!isNative()) return () => {};

  const handler = App.addListener('backButton', ({ canGoBack }) => {
    if (location.pathname !== '/') {
      navigate(-1);
    } else {
      App.exitApp();
    }
  });

  return () => handler.then(h => h.remove());
}

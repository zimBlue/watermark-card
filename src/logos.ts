const LOGOS: Record<string, string> = {
  sony: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 60"><text x="0" y="46" font-family="Arial,Helvetica,sans-serif" font-size="48" font-weight="700" fill="currentColor" letter-spacing="3">SONY</text></svg>`,
  canon: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 60"><text x="0" y="46" font-family="Arial,Helvetica,sans-serif" font-size="48" font-weight="700" fill="currentColor" letter-spacing="2">Canon</text></svg>`,
  nikon: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 60"><text x="0" y="44" font-family="Arial,Helvetica,sans-serif" font-size="46" font-weight="900" fill="currentColor" letter-spacing="4">Nikon</text></svg>`,
  fujifilm: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 280 60"><text x="0" y="44" font-family="Arial,Helvetica,sans-serif" font-size="42" font-weight="700" fill="currentColor" letter-spacing="1">FUJIFILM</text></svg>`,
  leica: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 60"><circle cx="24" cy="30" r="22" fill="none" stroke="currentColor" stroke-width="3"/><text x="56" y="44" font-family="Georgia,serif" font-size="40" font-weight="700" fill="currentColor" letter-spacing="2">Leica</text></svg>`,
  olympus: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 60"><text x="0" y="44" font-family="Arial,Helvetica,sans-serif" font-size="42" font-weight="700" fill="currentColor" letter-spacing="1">OLYMPUS</text></svg>`,
  panasonic: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 60"><text x="0" y="44" font-family="Arial,Helvetica,sans-serif" font-size="42" font-weight="700" fill="currentColor" letter-spacing="1">Panasonic</text></svg>`,
  hasselblad: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 60"><text x="0" y="44" font-family="Arial,Helvetica,sans-serif" font-size="40" font-weight="700" fill="currentColor" letter-spacing="2">Hasselblad</text></svg>`,
  pentax: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 60"><text x="0" y="44" font-family="Arial,Helvetica,sans-serif" font-size="46" font-weight="900" fill="currentColor" letter-spacing="3">PENTAX</text></svg>`,
  ricoh: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 60"><text x="0" y="44" font-family="Arial,Helvetica,sans-serif" font-size="46" font-weight="700" fill="currentColor" letter-spacing="2">RICOH</text></svg>`,
  sigma: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 60"><text x="0" y="44" font-family="Arial,Helvetica,sans-serif" font-size="48" font-weight="700" fill="currentColor" letter-spacing="3">SIGMA</text></svg>`,
  dji: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 60"><text x="0" y="46" font-family="Arial,Helvetica,sans-serif" font-size="52" font-weight="900" fill="currentColor" letter-spacing="4">DJI</text></svg>`,
  gopro: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 60"><text x="0" y="44" font-family="Arial,Helvetica,sans-serif" font-size="44" font-weight="900" fill="currentColor" letter-spacing="1">GoPro</text></svg>`,
  samsung: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 260 60"><text x="0" y="44" font-family="Arial,Helvetica,sans-serif" font-size="42" font-weight="700" fill="currentColor" letter-spacing="2">SAMSUNG</text></svg>`,
  apple: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 60"><text x="0" y="46" font-family="Arial,Helvetica,sans-serif" font-size="48" font-weight="600" fill="currentColor" letter-spacing="0">Apple</text></svg>`,
  huawei: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 60"><text x="0" y="44" font-family="Arial,Helvetica,sans-serif" font-size="42" font-weight="700" fill="currentColor" letter-spacing="2">HUAWEI</text></svg>`,
  xiaomi: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 60"><text x="0" y="44" font-family="Arial,Helvetica,sans-serif" font-size="42" font-weight="700" fill="currentColor" letter-spacing="1">Xiaomi</text></svg>`,
  zeiss: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 60"><text x="0" y="44" font-family="Arial,Helvetica,sans-serif" font-size="46" font-weight="700" fill="currentColor" letter-spacing="3">ZEISS</text></svg>`,
  tamron: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 60"><text x="0" y="44" font-family="Arial,Helvetica,sans-serif" font-size="44" font-weight="700" fill="currentColor" letter-spacing="2">TAMRON</text></svg>`,
  tokina: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 60"><text x="0" y="44" font-family="Arial,Helvetica,sans-serif" font-size="44" font-weight="700" fill="currentColor" letter-spacing="2">Tokina</text></svg>`,
};

let imageCache: Record<string, HTMLImageElement> = {};

export function getBrandLogo(make: string): HTMLImageElement | null {
  const key = make.toLowerCase().trim();
  const svg = LOGOS[key];
  if (!svg) return null;

  if (imageCache[key]) return imageCache[key];

  const blob = new Blob([svg], { type: 'image/svg+xml' });
  const url = URL.createObjectURL(blob);
  const img = new Image();
  img.src = url;
  imageCache[key] = img;
  return img;
}

export function hasBrandLogo(make: string): boolean {
  return make.toLowerCase().trim() in LOGOS;
}

export function getBrandNames(): string[] {
  return Object.keys(LOGOS);
}

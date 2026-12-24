export const thumb = (c) => c.image ? { backgroundImage: `url(${JSON.stringify(c.image)})` } : { backgroundImage: `linear-gradient(135deg,hsl(${c.hue} 65% 28%),hsl(${(c.hue + 60) % 360} 70% 12%))` };
export const levelClass = (l) => ({ "Débutant": "lv-ok", "Intermédiaire": "lv-mid", "Avancé": "lv-hi" })[l];

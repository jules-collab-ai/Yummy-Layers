// Small hand-drawn icon set — brand-flavoured, not traced from official logo
// files, so they're safe to ship while still being instantly recognizable.
const ICONS = {
  whatsapp: `<svg viewBox="0 0 32 32" width="26" height="26"><circle cx="16" cy="16" r="16" fill="#25D366"/><path d="M23 9a9.8 9.8 0 0 0-14 0 9.7 9.7 0 0 0-1.6 11.4L6 27l6.8-1.8A9.8 9.8 0 0 0 23 9zm-7 15.6a8 8 0 0 1-4.1-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8.1 8.1 0 1 1 16 24.6zm4.4-6.1c-.2-.1-1.4-.7-1.7-.8-.2-.1-.4-.1-.6.1s-.6.8-.8 1c-.1.2-.3.2-.5.1a6.6 6.6 0 0 1-3.3-2.9c-.2-.4.2-.4.6-1.3.1-.2 0-.4 0-.5l-.7-1.7c-.2-.4-.4-.4-.6-.4h-.5c-.2 0-.5.1-.7.3a2.7 2.7 0 0 0-.9 2 4.9 4.9 0 0 0 1 2.5 10.7 10.7 0 0 0 4.5 4c.6.3 1.1.4 1.5.5.6.2 1.2.2 1.6.1a2.7 2.7 0 0 0 1.8-1.3c.2-.4.2-.7.1-.8z" fill="#fff"/></svg>`,

  instagram: `<svg viewBox="0 0 32 32" width="26" height="26"><defs><linearGradient id="igGrad" x1="0" y1="32" x2="32" y2="0"><stop offset="0" stop-color="#FEC053"/><stop offset="0.35" stop-color="#F2405A"/><stop offset="0.7" stop-color="#C13584"/><stop offset="1" stop-color="#5851DB"/></linearGradient></defs><rect width="32" height="32" rx="9" fill="url(#igGrad)"/><rect x="9" y="9" width="14" height="14" rx="4" fill="none" stroke="#fff" stroke-width="1.8"/><circle cx="16" cy="16" r="3.6" fill="none" stroke="#fff" stroke-width="1.8"/><circle cx="21.3" cy="10.7" r="1" fill="#fff"/></svg>`,

  tiktok: `<svg viewBox="0 0 32 32" width="26" height="26"><rect width="32" height="32" rx="9" fill="#010101"/><path d="M20.1 7.6c.4 2.1 1.8 3.5 4 3.7v3a7.3 7.3 0 0 1-4-1.3v6.6a5.8 5.8 0 1 1-5.8-5.8c.3 0 .6 0 .9.1v3.1a2.7 2.7 0 1 0 1.9 2.6V7.6h3z" fill="#25F4EE"/><path d="M19.3 7.6c.4 2.1 1.8 3.5 4 3.7v3a7.3 7.3 0 0 1-4-1.3v6.6a5.8 5.8 0 1 1-5.8-5.8c.3 0 .6 0 .9.1v3.1a2.7 2.7 0 1 0 1.9 2.6V7.6h3z" fill="#FE2C55" opacity="0.8"/><path d="M19.7 7.6c.4 2.1 1.8 3.5 4 3.7v3a7.3 7.3 0 0 1-4-1.3v6.6a5.8 5.8 0 1 1-5.8-5.8c.3 0 .6 0 .9.1v3.1a2.7 2.7 0 1 0 1.9 2.6V7.6h3z" fill="#fff"/></svg>`,

  phone: `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.3 1.8.6 2.7a2 2 0 0 1-.5 2.1L8 9.7a16 16 0 0 0 6 6l1.2-1.2a2 2 0 0 1 2.1-.5c.9.3 1.8.5 2.7.6a2 2 0 0 1 1.7 2z"/></svg>`,

  cake: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-8H4v8"/><path d="M4 16.5c1.3 1 2.7 1 4 0s2.7-1 4 0 2.7 1 4 0 2.7-1 4 0"/><rect x="9" y="7" width="6" height="4" rx="1"/><path d="M12 7V4"/><path d="M12 3v.01"/></svg>`,

  cupcake: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 10h14l-1.5 9a2 2 0 0 1-2 1.7H8.5a2 2 0 0 1-2-1.7L5 10Z"/><path d="M8 10a4 4 0 0 1 8 0"/><path d="M12 3c-1 1-1 2 0 3s1 2 0 3"/></svg>`,

  slice: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12 12 3l9 9-9 9-9-9Z"/><path d="M8 12h8"/></svg>`,

  cakesicle: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="8" y="3" width="8" height="10" rx="3"/><path d="M12 13v8"/></svg>`,

  cookie: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><circle cx="9" cy="10" r="0.9" fill="currentColor"/><circle cx="14" cy="9" r="0.9" fill="currentColor"/><circle cx="15" cy="14" r="0.9" fill="currentColor"/><circle cx="10" cy="15" r="0.9" fill="currentColor"/></svg>`,

  plus: `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>`,
  minus: `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M5 12h14"/></svg>`,
  x: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>`,
  message: `<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.4 8.4 0 0 1-8.9 8.4A9 9 0 0 1 8 19L3 20l1-4.9a8.4 8.4 0 0 1-.5-3.6 8.4 8.4 0 0 1 8.9-8.4 8.5 8.5 0 0 1 8.6 8.4Z"/></svg>`,
  bag: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>`,
  pencil: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 3a2.85 2.85 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/></svg>`,
  trash: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/></svg>`,
  lock: `<svg viewBox="0 0 24 24" width="11" height="11" fill="none" stroke="currentColor" stroke-width="2"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>`,
};

const CATEGORIES = [
  { id: "cakes", label: "Custom Cakes", icon: "cake" },
  { id: "cupcakes", label: "Cupcakes", icon: "cupcake" },
  { id: "slices", label: "Cake Slices", icon: "slice" },
  { id: "cakesicles", label: "Cakesicles", icon: "cakesicle" },
  { id: "cookies", label: "Cookies", icon: "cookie" },
];

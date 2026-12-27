import React from "react";

const WHATSAPP_NUMBER = "923170002289";
const WHATSAPP_MESSAGE = "Hi Soledrop! I have a question about a product or order.";

export const WHATSAPP_HREF = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(WHATSAPP_MESSAGE)}`;

export function WhatsAppIcon({ className = "h-7 w-7" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 32 32"
      className={className}
      fill="currentColor"
    >
      <path d="M16.004 3.2c-7.07 0-12.8 5.73-12.8 12.8 0 2.256.59 4.46 1.71 6.404L3.2 28.8l6.58-1.674a12.74 12.74 0 0 0 6.224 1.616h.006c7.07 0 12.8-5.73 12.8-12.8 0-3.42-1.332-6.635-3.75-9.052A12.716 12.716 0 0 0 16.004 3.2Zm0 23.382h-.005a10.58 10.58 0 0 1-5.394-1.477l-.387-.23-3.904.994 1.042-3.806-.252-.4a10.576 10.576 0 0 1-1.622-5.663c0-5.844 4.756-10.6 10.604-10.6 2.83 0 5.492 1.104 7.492 3.106a10.533 10.533 0 0 1 3.102 7.498c0 5.846-4.756 10.578-10.676 10.578Zm5.816-7.93c-.318-.16-1.884-.93-2.176-1.036-.292-.106-.504-.16-.716.16-.212.318-.822 1.036-1.008 1.248-.186.212-.372.238-.69.08-.318-.16-1.344-.496-2.56-1.58-.946-.844-1.584-1.886-1.77-2.204-.186-.318-.02-.49.14-.648.144-.144.318-.372.478-.558.16-.186.212-.318.318-.53.106-.212.054-.398-.026-.558-.08-.16-.716-1.726-.982-2.362-.258-.62-.52-.536-.716-.546l-.61-.01c-.212 0-.558.08-.85.398-.292.318-1.114 1.088-1.114 2.654 0 1.566 1.14 3.078 1.3 3.29.16.212 2.244 3.428 5.436 4.806.76.328 1.352.524 1.814.67.762.242 1.456.208 2.004.126.612-.092 1.884-.77 2.15-1.514.266-.744.266-1.38.186-1.514-.08-.132-.292-.212-.61-.372Z" />
    </svg>
  );
}

export function WhatsAppButton() {
  return (
    <a
      href={WHATSAPP_HREF}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp (+92 317 0002289)"
      title="Chat on WhatsApp (+92 317 0002289)"
      className="fixed bottom-5 right-5 z-[150] h-14 w-14 rounded-full bg-[#25D366] text-white shadow-lg flex items-center justify-center transition-transform duration-150 hover:scale-105 hover:bg-[#1ebe5d] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink print:hidden"
    >
      <WhatsAppIcon className="h-8 w-8" />
    </a>
  );
}

const WHATSAPP = "919551441115";
const PHONE = "+919551441115";

export function FloatingContact() {
  return (
    <div className="fixed bottom-5 left-4 z-50 flex flex-col gap-4 sm:left-6">
      <a
        href={`https://wa.me/${WHATSAPP}?text=${encodeURIComponent("Hello VK Industries, I would like to enquire about your components.")}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with VK Industries on WhatsApp"
        className="contact-fab bg-[#25d366] [--glow:#3b82f6]"
      >
        <svg viewBox="0 0 24 24" className="size-7 fill-white" aria-hidden="true">
          <path d="M12.04 2a9.9 9.9 0 0 0-8.5 14.9L2 22l5.25-1.38A9.9 9.9 0 1 0 12.04 2Zm0 18.1a8.2 8.2 0 0 1-4.2-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.2 8.2 0 1 1 7 3.86Zm4.5-6.13c-.25-.12-1.46-.72-1.69-.8-.22-.08-.39-.12-.55.12-.16.25-.63.8-.78.96-.14.17-.29.19-.53.06a6.7 6.7 0 0 1-3.3-2.88c-.25-.43.25-.4.71-1.33.08-.16.04-.3-.02-.43-.06-.12-.55-1.33-.76-1.82-.2-.48-.4-.41-.55-.42h-.47c-.16 0-.43.06-.65.3-.22.25-.86.84-.86 2.05s.88 2.38 1 2.55c.12.16 1.73 2.64 4.2 3.7 1.56.67 2.17.73 2.95.62.48-.07 1.46-.6 1.67-1.17.2-.58.2-1.07.14-1.17-.06-.1-.22-.16-.47-.28Z" />
        </svg>
      </a>
      <a href={`tel:${PHONE}`} aria-label="Call VK Industries" className="contact-fab bg-[#00b4d8] [--glow:#4ade80]">
        <svg viewBox="0 0 24 24" className="size-7 fill-white" aria-hidden="true">
          <path d="M6.62 10.79a15.05 15.05 0 0 0 6.59 6.59l2.2-2.2a1 1 0 0 1 1.02-.24c1.12.37 2.33.57 3.57.57a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1.02l-2.2 2.2Z" />
        </svg>
      </a>
    </div>
  );
}

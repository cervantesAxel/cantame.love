/** The wa.me link that opens WhatsApp with a message ready to send */
export function whatsappShareUrl(url: string, message: string): string {
  // The message already carries the link; `url` is only here to keep callers honest about what they share
  const text = message.includes(url) ? message : `${message} ${url}`;
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}

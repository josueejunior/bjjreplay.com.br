/** Dados de contato oficiais — fonte única para rodapé, hero e seção de academias. */
export const CONTATO = {
  telefone: '(86) 98112-9272',
  whatsapp: 'https://wa.me/5586981129272',
  email: 'contato@bjjreplay.com.br',
  cidade: 'Parnaíba — PI, Brasil',
  cnpj: '60.823.969/0001-94',
  instagram: 'https://www.instagram.com/bjjreplaybr',
};

/** WhatsApp com a mensagem já preenchida para dono de academia. */
export const WHATSAPP_ACADEMIA = `${CONTATO.whatsapp}?text=${encodeURIComponent(
  'Olá! Sou dono de academia e quero conhecer o BJJ Replay.'
)}`;

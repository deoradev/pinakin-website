/** The message form on the help page. It writes a WhatsApp message. */
import { whatsappUrl } from './orders.js';
import { $ } from './util.js';

export function startHelp() {
  const name = $('#mname');
  const text = $('#mtext');
  const send = $('#messageSend');
  const check = (input, message) => {
    const missing = !input.value.trim();
    $(`#${input.id}-err`).textContent = missing ? message : '';
    return missing;
  };
  send.addEventListener('click', (e) => {
    const noName = check(name, 'Enter your name');
    const noText = check(text, 'Write your message');
    if (noName || noText) {
      e.preventDefault();
      (noName ? name : text).focus();
      return;
    }
    send.href = whatsappUrl(`Hello Pinakin, this is ${name.value.trim()}.\n\n${text.value.trim()}`);
  });
  $('#messageForm').addEventListener('submit', (e) => {
    e.preventDefault();
    send.click();
  });
}

'use strict';

const languageButtons = document.querySelectorAll('[data-lang]');
const partButtons = document.querySelectorAll('[data-part]');
const photoLink = document.querySelector('[data-photo]');
const chatUrl = photoLink.href;
const labels = Array.from(document.querySelectorAll('[data-ru]'), element => ({
  element,
  uz: element.textContent,
  ru: element.dataset.ru
}));
const descriptions = Array.from(document.querySelectorAll('[data-ru-aria]'), element => ({
  element,
  uz: element.getAttribute('aria-label'),
  ru: element.dataset.ruAria
}));

function messageLink(key) {
  const message = document.querySelector(`[data-message="${key}"]`).textContent;
  return chatUrl + '?text=' + encodeURIComponent(message);
}

function showPart(part) {
  partButtons.forEach(button => button.setAttribute('aria-pressed', button.dataset.part === part));
  document.querySelectorAll('[data-view], [data-tip]').forEach(element => {
    element.toggleAttribute('hidden', (element.dataset.view || element.dataset.tip) !== part);
  });
  photoLink.href = messageLink(part);
}

function setLanguage(lang) {
  document.documentElement.lang = lang;
  languageButtons.forEach(button => button.setAttribute('aria-pressed', button.dataset.lang === lang));
  labels.forEach(label => {
    label.element.textContent = label[lang];
  });
  descriptions.forEach(label => label.element.setAttribute('aria-label', label[lang]));
  document.querySelectorAll('[data-chat]').forEach(link => {
    link.href = messageLink('intro');
  });
  showPart(document.querySelector('[data-part][aria-pressed="true"]').dataset.part);
}

languageButtons.forEach(button => button.addEventListener('click', () => setLanguage(button.dataset.lang)));
partButtons.forEach(button => button.addEventListener('click', () => showPart(button.dataset.part)));
setLanguage('uz');

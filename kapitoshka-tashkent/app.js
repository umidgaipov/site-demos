const sentence = document.querySelector('.sentence');
const words = Array.from(sentence.children);
const alternatives = [
  ['Лисичка'],
  ['прячет', 'рисует', 'находит'],
  ['зелёный шарик.', 'зеркало.', 'домик из кубиков.', 'сокровище.']
];

const spoken = document.getElementById('spoken');
words.forEach((word, index) => {
  const choices = [word.textContent, ...alternatives[index]];
  const button = document.createElement('button');
  button.type = 'button';
  button.innerHTML = '<svg aria-hidden="true"><use href="#swap"></use></svg>';
  button.prepend(word);
  sentence.append(button);

  let current = 0;
  button.addEventListener('click', () => {
    current = (current + 1) % choices.length;
    word.textContent = choices[current];
    spoken.textContent = words.map(part => part.textContent).join(' ');
  });
});
document.getElementById('hint').hidden = false;

const example = document.querySelector('.example').textContent.replace(/[«»]/g, '');
const copied = document.getElementById('copied');
document.querySelectorAll('a[href^="https://instagram.com/"]').forEach(link => {
  link.addEventListener('click', () => {
    navigator.clipboard?.writeText(example).then(() => {
      copied.textContent = ' скопирован, вставьте его в Instagram';
    }, () => {});
  });
});

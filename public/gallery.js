'use strict';
const gallery = document.querySelector('#gallery');
const lightbox = document.querySelector('#lightbox');
const large = document.querySelector('#large');
let trigger;
function showImage(image, button) {
  trigger = button;
  large.src = image.url;
  large.alt = image.alt;
  document.querySelector('#caption').textContent = image.title + ' · ' + image.category;
  lightbox.showModal();
}
document.querySelector('#close').addEventListener('click', () => lightbox.close());
lightbox.addEventListener('click', event => { if (event.target === lightbox) lightbox.close(); });
lightbox.addEventListener('close', () => trigger?.focus());
function addImage(image) {
  const button = document.createElement('button');
  button.type = 'button'; button.className = 'card';
  button.setAttribute('aria-label', 'View ' + image.title);
  const img = document.createElement('img');
  img.src = image.url; img.alt = image.alt;
  img.addEventListener('error', () => {
    document.querySelector('#message').textContent = 'An image could not load. Check its S3 object URL and permission.';
    button.disabled = true;
  });
  const info = document.createElement('span'); info.className = 'card-info';
  const text = document.createElement('span');
  const title = document.createElement('strong'); title.textContent = image.title;
  const category = document.createElement('small'); category.textContent = image.category;
  text.append(title, category);
  const arrow = document.createElement('span'); arrow.className = 'arrow'; arrow.textContent = '↗'; arrow.setAttribute('aria-hidden', 'true');
  info.append(text, arrow); button.append(img, info);
  button.addEventListener('click', () => showImage(image, button));
  gallery.append(button);
}
(async function init() {
  try {
    const response = await fetch('/api/gallery');
    if (!response.ok) throw new Error('Invalid response');
    const data = await response.json();
    document.querySelector('#mode').textContent = data.mode === 's3' ? '● S3 configuration' : '● Local demo';
    document.querySelector('#count').textContent = data.images.length + ' images';
    data.images.forEach(addImage);
  } catch {
    document.querySelector('#mode').textContent = 'Unavailable';
    document.querySelector('#message').textContent = 'The gallery could not be loaded. Refresh to try again.';
    document.querySelector('#count').textContent = '0 images';
  }
})();

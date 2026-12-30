// Tanda "?" berisi penjelasan: muncul saat disorot, difokus, atau diketuk.
// Induknya harus berkelas "tipbox" supaya balon penjelasan selebar kotak itu.
export function help(text){
  const h = document.createElement('span');
  h.className = 'help'; h.textContent = '?'; h.tabIndex = 0;
  h.dataset.tip = text; h.setAttribute('aria-label', text);
  // di dalam <label>, klik jangan memindahkan fokus ke isiannya
  h.onclick = e => e.preventDefault();
  return h;
}

// Builds the whole index.html from the site's content. The editor uses it to save.
function sitePage(C){
  const e=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
  // a new number each time the files change, so nobody sees an old copy
  const q=C.build?'?v='+C.build:'';
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>${e(C.title)}</title>
<meta name="claude:search" content="Portfolio site of Rieth, a music producer who remakes songs for orchestra. Who he is, what he is proud of, featured videos with viewers' comments that appear at the right moment, a grid of playable songs, reviews and an order sentence. The owner can edit everything.">
<meta name="description" content="${e(C.tag)}">
<meta property="og:title" content="${e(C.title)}">
<meta property="og:description" content="${e(C.tag)}">
<meta property="og:type" content="website">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="referrer" content="strict-origin-when-cross-origin">
<link rel="stylesheet" href="style.css${q}">
</head>
<body>
<main id="app"><h1 class="word">${e(C.word)}.</h1></main>
<script type="application/json" id="content">${JSON.stringify(C).replace(/</g,'\\u003c')}</script>
<script src="shell.js${q}"></script>
<script src="game.js${q}"></script>
<script src="light.js${q}"></script>
<script src="rings.js${q}"></script>
<script src="hero.js${q}"></script>
<script src="app.js${q}"></script>
</body>
</html>
`;
}
if(typeof module!=='undefined')module.exports=sitePage;

import { parseDocument } from 'htmlparser2';
import { selectAll, selectOne } from 'css-select';
import { textContent, getAttributeValue } from 'domutils';

// The selections the bot's commands and tools make on fetched pages, without the network.
const page = parseDocument(`<html><body>
<font face="Arial"><strong>Sacrebleu</strong> et <b>x</b> <strong>mille sabords</strong></font>
<strong>hors font</strong>
<div id="nav1"><p>Page 1 sur 12</p><p>suivante</p></div>
<p>Un film avec &eacute;clat &amp; panache.</p>
<a class="tag" href="/son/ouiche">ouiche</a>
<div class="art-post-inner"><h2 class="art-postheader"><a class="PostHeader">Titre</a></h2><audio src="/a.mp3"></audio></div>
</body></html>`);

test("strong inside font, as expressionotron reads it", () => {
    expect(textContent(selectAll('font strong', page))).toBe('Sacrebleumille sabords');
});

test("text of every paragraph, as christianclavier reads it", () => {
    expect(textContent(selectAll('p', page))).toBe('Page 1 sur 12suivanteUn film avec éclat & panache.');
});

test("first match and attributes, as the scraping tools read them", () => {
    expect(textContent(selectOne('#nav1 p', page))).toBe('Page 1 sur 12');
    expect(getAttributeValue(selectAll('a.tag', page)[0], 'href')).toBe('/son/ouiche');
    const post = selectAll('div.art-post-inner', page)[0];
    expect(textContent(selectAll('h2.art-postheader a.PostHeader', post))).toBe('Titre');
    expect(getAttributeValue(selectOne('audio', post), 'src')).toBe('/a.mp3');
});

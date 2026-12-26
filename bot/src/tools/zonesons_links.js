const fs = require('fs');
const { selectAll, selectOne } = require('css-select');
const { textContent, getAttributeValue } = require('domutils');
const http = require('../utils/http.js');
const zonesonsJSON = require('./zonesons.json');

function forgePagePath(path, page) {
    return `${path}/page-${page}`;
}

function getMaxPage(page) {
    const pageText = textContent(selectOne('#nav1 p', page) || []);
    const re = /^Page\s*\d*\s*sur\s*(?<maxPage>\d*)$/;
    const match = re.exec(pageText);

    return parseInt(match.groups.maxPage);
}

function getQuotesFromPage(page) {
    const results = [];
    for (const div of selectAll('div.art-post-inner', page)) {
        const title = selectAll('h2.art-postheader a.PostHeader', div);
        const audio = selectOne('audio', div);

        if (title.length > 0 && audio) {
            results.push({
                title: textContent(title),
                file: getAttributeValue(audio, 'src'),
            });
        }
    }

    return results;
}

async function parsePage(path, page) {
    const pagePath = forgePagePath(path, page);
    console.log(`${pagePath}`);

    const htmlPage = await http.getPage(zonesonsJSON.host, pagePath, 443);
    return getQuotesFromPage(htmlPage);
}

async function parseMoviePage(moviePagePath) {
    const htmlPage = await http.getPage(zonesonsJSON.host, moviePagePath, 443);
    const maxPage = getMaxPage(htmlPage);
    console.log(`Number of pages found: ${maxPage}`);

    let quotes = [];
    quotes = [].concat(quotes, getQuotesFromPage(htmlPage));

    for (let i = 2; i <= maxPage; i++) {
        const pageQuotes = await parsePage(moviePagePath, i);
        quotes = [].concat(quotes, pageQuotes);
    }
    return quotes;
}

async function parseMovies(json) {
    for (const movie of json.movies) {
        if (!('sounds' in movie)) {
            const newQuotes = await parseMoviePage(movie.path);
            movie['sounds'] = newQuotes;
        } else {
            console.log(`Skip ${movie.path}`);
        }

    }
    return json;
}

(async () => {
    const json = await parseMovies(zonesonsJSON);

    const jsonContent = JSON.stringify(json, null, 4);
    fs.writeFile('./zonesons.json', jsonContent, 'utf8', function (err) {
        if (err) {
            console.log('An error occured while writing JSON Object to File.');
            return console.log(err);
        }

        console.log('JSON file has been saved.');
    });
})();
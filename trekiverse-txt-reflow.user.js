// ==UserScript==
// @name         Trekiverse TXT 段落重排
// @namespace    trekiverse-plain-text-reflow
// @version      1.0.0
// @description  合并正文段内的硬换行，保留段落边界和存档头。
// @updateURL    https://raw.githubusercontent.com/solarpowerinncr/my-userscripts/master/trekiverse-txt-reflow.user.js
// @downloadURL  https://raw.githubusercontent.com/solarpowerinncr/my-userscripts/master/trekiverse-txt-reflow.user.js
// @match        *://*.trekiverse.org/archive/*
// @run-at       document-end
// @grant        none
// ==/UserScript==

(() => {
    'use strict';

    if (document.contentType !== 'text/plain') {
        return;
    }

    const original = document.querySelector('body > pre');
    if (!original) {
        return;
    }

    const text = original.textContent.replace(/\r\n?/g, '\n');
    if (!text.trim()) {
        return;
    }

    // 存档头以等号起始，包含 Newsgroups 字段，并以短横线收尾。
    const archiveHeader = /(^[ \t]*={3,}[ \t]*\nNewsgroups:[^\n]*(?:\n[^\n]+)*?\n[ \t]*-{3,}[ \t]*$)/m;
    const paragraphBreak = /\n(?:[ \t]*\n)+/;
    const article = document.createElement('article');
    article.style.overflowWrap = 'anywhere';

    for (const [index, section] of text.split(archiveHeader).entries()) {
        if (index % 2 === 1) {
            const header = document.createElement('pre');
            header.style.whiteSpace = 'pre-wrap';
            header.textContent = section;
            article.append(header);
            continue;
        }

        for (const block of section.split(paragraphBreak)) {
            const paragraph = block.trim();
            if (!paragraph) {
                continue;
            }

            const element = document.createElement('p');
            element.textContent = paragraph.replace(/[ \t]*\n[ \t]*/g, ' ');
            article.append(element);
        }
    }

    original.replaceWith(article);
})();

import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
for(const file of ['ornament-flourish.svg','ornament-corners.svg']){
 const s=readFileSync(new URL('./static/'+file,import.meta.url),'utf8');
 assert.match(s,/<svg\s/);
 assert.match(s,/viewBox=/);
 assert.match(s,/<title/);
 assert.doesNotMatch(s,/<script|onload\s*=|<foreignObject/i);
}
const html=readFileSync(new URL('./ornament-tiers-preview.html',import.meta.url),'utf8');
const css=readFileSync(new URL('./static/ornament-preview-enhancement.css',import.meta.url),'utf8');
assert.match(html,/ornament-preview-enhancement\.css/);
assert.match(css,/ornament-corners\.svg/);
console.log('VenueOS SVG and preview integration source checks passed.');

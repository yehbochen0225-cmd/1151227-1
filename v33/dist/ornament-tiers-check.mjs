import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
const css=readFileSync(new URL('./static/ornament-tiers.css',import.meta.url),'utf8');
const html=readFileSync(new URL('./ornament-tiers-preview.html',import.meta.url),'utf8');
for(const tier of ['bronze','silver','gold','diamond','vip','vvip']){
 assert.match(css,new RegExp('\\.tier-'+tier+'\\b'));
 assert.match(html,new RegExp('tier-'+tier+'\\b'));
}
assert.ok(existsSync(new URL('./static/ornament-flourish.svg',import.meta.url)));
assert.doesNotMatch(css,/(^|\})\s*(body|button|table|aside|header)\s*\{/);
console.log('VenueOS ornament tiers source checks passed; visual contrast requires browser review.');

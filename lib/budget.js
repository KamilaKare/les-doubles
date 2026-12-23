'use strict';
// Budget du contexte variable en octets UTF-8, distinct des tokens facturés.
// Priorité au personnage actif et à la dernière intervention.
const INPUT_BYTES = 6000;
const MAX_TOKENS = 120;
function context(data) {
  const ctx = {...data, messages:data.messages.slice(-10),
    membres:data.membres.slice(0,20), rebondissements:data.rebondissements.slice(-3)};
  for (;;) {
    const serialized = JSON.stringify(ctx);
    if (Buffer.byteLength(serialized, 'utf8') <= INPUT_BYTES) return serialized;
    if (ctx.messages.length > 1) ctx.messages.shift();
    else if (ctx.membres.length) ctx.membres.pop();
    else if (ctx.rebondissements.length) ctx.rebondissements.shift();
    else throw new Error('Profil trop volumineux'); // secours local, aucun appel
  }
}
function shortLine(value) {
  const tokens = value.trim().split(/\s+/u);
  const words = tokens.slice(0,32).join(' ');
  if (tokens.length<=32 && words.length<=250) return words;
  const cut = Array.from(words).slice(0,249).join('');
  let result = cut;
  while (result.length>249) result=Array.from(result).slice(0,-1).join('');
  if (result.length<words.length && words[result.length]!==' ' && result.includes(' ')) {
    result=result.slice(0,result.lastIndexOf(' '));
  }
  return result.trimEnd()+'…';
}
module.exports={INPUT_BYTES,MAX_TOKENS,context,shortLine};

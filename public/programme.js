'use strict';
// Le complément d’adresse reste dans le fragment du lien partagé aux invités.
const street=new URLSearchParams(location.hash.slice(1)).get('lieu');
if(street && /^[0-9]{1,4} [\p{L} ’'.-]{2,65}$/u.test(street)){
 document.getElementById('place').textContent=street+', Vernouillet';
}

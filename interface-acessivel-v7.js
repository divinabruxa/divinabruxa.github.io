/** Mantém o teclado dentro do diálogo visível, incluindo links. */
export function modalFocusTargets(root){
  return [...root.querySelectorAll('a[href],button,input,select,textarea,[tabindex]')].filter(node=>
    !node.disabled && node.tabIndex>=0 && !node.closest('[hidden],[inert]') &&
    node.getClientRects().length>0 && getComputedStyle(node).visibility!=='hidden'
  );
}
export function containModalFocus(event,root){
  if(event.key!=='Tab')return false;
  const targets=modalFocusTargets(root);if(!targets.length)return false;
  const active=root.ownerDocument.activeElement,first=targets[0],last=targets.at(-1);
  if(!targets.includes(active)||(event.shiftKey&&active===first)||(!event.shiftKey&&active===last)){
    event.preventDefault();(event.shiftKey?last:first).focus({preventScroll:true});return true;
  }
  return false;
}

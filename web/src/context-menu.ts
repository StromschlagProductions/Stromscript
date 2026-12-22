/** Claim only this app-owned menu and its DOM descendants, including top-layer
 * submenus. Cancel the original event synchronously, before any async action.
 * Other fields retain their native menu; existing menu propagation is intact. */
export function claimContextMenu(menu:HTMLElement){
  menu.addEventListener('contextmenu',event=>event.preventDefault(),{capture:true});
}

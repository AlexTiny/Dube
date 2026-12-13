/* Descurajează salvarea rapidă a pozelor (click dreapta / tragere / apăsare lungă). */
export const protectedImageProps = {
  draggable: false,
  onContextMenu: (event) => event.preventDefault(),
}

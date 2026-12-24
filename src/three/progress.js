// Shared values written outside React and read by the 3D scene every frame,
// so scrolling and mouse movement never cause a React re-render.
export const heroProgress = { value: 0 }

// Pointer position in -1..1 across the window (the canvas itself ignores the mouse).
export const pointer = { x: 0, y: 0 }
if (typeof window !== 'undefined') {
  window.addEventListener(
    'pointermove',
    (e) => {
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1
      pointer.y = -((e.clientY / window.innerHeight) * 2 - 1)
    },
    { passive: true },
  )
}

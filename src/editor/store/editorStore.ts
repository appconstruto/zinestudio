import { create } from 'zustand'
import { Canvas, FabricImage, IText, Rect, Triangle, Group } from 'fabric'

interface EditorState {
  canvas: Canvas | null
  hasSelection: boolean
  setCanvas: (canvas: Canvas | null) => void
  setHasSelection: (val: boolean) => void
  addImageToCanvas: (url: string) => void
  addTextToCanvas: (text?: string) => void
  addSpeechBubble: (type: 'speech' | 'thought' | 'scream' | 'legend') => void
  deleteSelectedObject: () => void
}

export const useEditorStore = create<EditorState>((set, get) => ({
  canvas: null,
  hasSelection: false,
  setCanvas: (canvas) => set({ canvas }),
  setHasSelection: (hasSelection) => set({ hasSelection }),

  addImageToCanvas: (url) => {
    const { canvas } = get()
    if (!canvas) return

    const activeObject = canvas.getActiveObject()

    FabricImage.fromURL(url, { crossOrigin: 'anonymous' })
      .then((img) => {
        // If activeObject is a layout panel (Rect)
        if (activeObject && activeObject.get('name') === 'layout-panel') {
          const panel = activeObject as Rect
          const pWidth = (panel.width || 0) * (panel.scaleX || 1)
          const pHeight = (panel.height || 0) * (panel.scaleY || 1)
          
          // Calculate scale to cover the panel (aspect ratio cover)
          const scaleX = pWidth / img.width
          const scaleY = pHeight / img.height
          const coverScale = Math.max(scaleX, scaleY)
          
          // Position the image centered inside the panel bounds
          img.set({
            scaleX: coverScale,
            scaleY: coverScale,
            left: (panel.left || 0) + (pWidth - img.width * coverScale) / 2,
            top: (panel.top || 0) + (pHeight - img.height * coverScale) / 2,
          })
          
          // Create clipping mask matching the panel size and position
          const clipRect = new Rect({
            width: pWidth,
            height: pHeight,
            left: panel.left || 0,
            top: panel.top || 0,
            absolutePositioned: true
          })
          
          img.set({ clipPath: clipRect })
          
          // Remove the placeholder panel and add the image
          canvas.remove(panel)
          canvas.add(img)
          canvas.setActiveObject(img)
        } else {
          // Normal behavior: center on screen
          const center = canvas.getCenterPoint()
          img.scaleToWidth(200)
          img.set({
            left: center.x - (img.width * (img.scaleX || 1)) / 2,
            top: center.y - (img.height * (img.scaleY || 1)) / 2,
          })
          canvas.add(img)
          canvas.setActiveObject(img)
        }
        canvas.renderAll()
        canvas.fire('object:modified')
      })
      .catch((err) => {
        console.error('Failed to load image into canvas:', err)
      })
  },

  addTextToCanvas: (initialText = 'Clique duas vezes para editar') => {
    const { canvas } = get()
    if (!canvas) return

    const center = canvas.getCenterPoint()
    const text = new IText(initialText, {
      left: center.x - 100,
      top: center.y - 15,
      fontSize: 24,
      fontFamily: 'Plus Jakarta Sans',
      fill: '#000000',
    })

    canvas.add(text)
    canvas.setActiveObject(text)
    canvas.renderAll()
    canvas.fire('object:modified')
  },

  addSpeechBubble: (type) => {
    const { canvas } = get()
    if (!canvas) return

    const center = canvas.getCenterPoint()

    if (type === 'legend') {
      // Bounding box for captions
      const rect = new Rect({
        width: 180,
        height: 60,
        fill: '#fef3c7', // amber/yellowish
        stroke: '#000000',
        strokeWidth: 2,
        rx: 4,
        ry: 4,
      })

      const text = new IText('Legenda da cena...', {
        fontSize: 14,
        fontFamily: 'Plus Jakarta Sans',
        fill: '#000000',
        left: 15,
        top: 20,
      })

      const group = new Group([rect, text], {
        left: center.x - 90,
        top: center.y - 30,
      })

      canvas.add(group)
      canvas.setActiveObject(group)
      canvas.renderAll()
      canvas.fire('object:modified')
      return
    }

    // Standard speech bubble shape: an oval/rect and a tail
    const mainBubble = new Rect({
      width: 150,
      height: 80,
      fill: '#ffffff',
      stroke: '#000000',
      strokeWidth: 2,
      rx: 20,
      ry: 20,
      left: 0,
      top: 0
    })

    // Tail representing dialog speaker direction
    const tail = new Triangle({
      width: 20,
      height: 25,
      fill: '#ffffff',
      stroke: '#000000',
      strokeWidth: 2,
      left: 65,
      top: 70,
      angle: 180
    })

    const text = new IText('Fala do personagem!', {
      fontSize: 14,
      fontFamily: 'Plus Jakarta Sans',
      fill: '#000000',
      left: 20,
      top: 30,
    })

    // Combine them as a group
    const group = new Group([mainBubble, tail, text], {
      left: center.x - 75,
      top: center.y - 40,
    })

    canvas.add(group)
    canvas.setActiveObject(group)
    canvas.renderAll()
    canvas.fire('object:modified')
  },

  deleteSelectedObject: () => {
    const { canvas } = get()
    if (!canvas) return
    const activeObject = canvas.getActiveObject()
    if (!activeObject) return
    
    // Do not delete canvas panels by backspace/delete unless they have an image in them (images are not named 'layout-panel')
    canvas.remove(activeObject)
    canvas.discardActiveObject()
    canvas.renderAll()
    canvas.fire('object:modified')
    set({ hasSelection: false })
  }
}))

import React, { useEffect, useRef, useState } from 'react'
import { useProjectStore } from '../store/projectStore'
import { useEditorStore } from '../store/editorStore'
import { Canvas, Rect } from 'fabric'

export const CanvasArea: React.FC = () => {
  const { currentPageId, pages, width, height, updatePageElements } = useProjectStore()
  const { setCanvas, setHasSelection, deleteSelectedObject } = useEditorStore()
  
  const containerRef = useRef<HTMLDivElement>(null)
  const canvasElRef = useRef<HTMLCanvasElement>(null)
  const fabricCanvasRef = useRef<Canvas | null>(null)
  const [scale, setScale] = useState(1)
  
  const currentPage = pages.find(p => p.id === currentPageId)

  // 1. Monitor container size to scale/fit page to viewport
  useEffect(() => {
    if (!containerRef.current) return

    const handleResize = () => {
      if (!containerRef.current) return
      const cWidth = containerRef.current.clientWidth - 48
      const cHeight = containerRef.current.clientHeight - 48
      
      const newScale = Math.min(cWidth / width, cHeight / height)
      setScale(newScale > 0 ? newScale : 1)
    }

    const resizeObserver = new ResizeObserver(() => {
      handleResize()
    })
    
    resizeObserver.observe(containerRef.current)
    handleResize()

    return () => {
      resizeObserver.disconnect()
    }
  }, [width, height])

  // Helper to generate panels
  const generateLayoutPanels = (canvas: Canvas, layoutType: string) => {
    const currentObjects = canvas.getObjects()
    currentObjects.forEach((obj) => {
      if (obj.get('name') === 'layout-panel') {
        canvas.remove(obj)
      }
    })

    if (layoutType === 'free') {
      canvas.renderAll()
      return
    }

    const margin = 20
    const spacing = 15
    const drawWidth = width - 2 * margin
    const drawHeight = height - 2 * margin

    const addPanel = (left: number, top: number, w: number, h: number) => {
      const panel = new Rect({
        left,
        top,
        width: w,
        height: h,
        fill: 'rgba(243, 244, 246, 0.4)',
        stroke: '#9ca3af',
        strokeWidth: 2,
        strokeDashArray: [6, 4],
        rx: 8,
        ry: 8,
        name: 'layout-panel',
        hasControls: false,
        lockMovementX: true,
        lockMovementY: true,
      })
      canvas.add(panel)
    }

    switch (layoutType) {
      case '1-panel':
        addPanel(margin, margin, drawWidth, drawHeight)
        break
      case '2-panels-vertical': {
        const ph = (drawHeight - spacing) / 2
        addPanel(margin, margin, drawWidth, ph)
        addPanel(margin, margin + ph + spacing, drawWidth, ph)
        break
      }
      case '2-panels-horizontal': {
        const pw = (drawWidth - spacing) / 2
        addPanel(margin, margin, pw, drawHeight)
        addPanel(margin + pw + spacing, margin, pw, drawHeight)
        break
      }
      case '4-panels-grid': {
        const pw = (drawWidth - spacing) / 2
        const ph = (drawHeight - spacing) / 2
        addPanel(margin, margin, pw, ph)
        addPanel(margin + pw + spacing, margin, pw, ph)
        addPanel(margin, margin + ph + spacing, pw, ph)
        addPanel(margin + pw + spacing, margin + ph + spacing, pw, ph)
        break
      }
      case '6-panels-grid': {
        const pw = (drawWidth - spacing) / 2
        const ph = (drawHeight - 2 * spacing) / 3
        addPanel(margin, margin, pw, ph)
        addPanel(margin + pw + spacing, margin, pw, ph)
        addPanel(margin, margin + ph + spacing, pw, ph)
        addPanel(margin + pw + spacing, margin + ph + spacing, pw, ph)
        addPanel(margin, margin + 2 * ph + 2 * spacing, pw, ph)
        addPanel(margin + pw + spacing, margin + 2 * ph + 2 * spacing, pw, ph)
        break
      }
    }
    
    canvas.renderAll()
    const json = canvas.toJSON()
    if (currentPageId) {
      updatePageElements(currentPageId, json.objects || [])
    }
  }

  // 2. Initialize Fabric Canvas
  useEffect(() => {
    if (!canvasElRef.current) return

    const fabricCanvas = new Canvas(canvasElRef.current, {
      width: width * scale,
      height: height * scale,
      backgroundColor: '#ffffff',
    })

    fabricCanvas.setZoom(scale)
    fabricCanvasRef.current = fabricCanvas
    setCanvas(fabricCanvas)

    const saveState = () => {
      if (!fabricCanvasRef.current || !currentPageId) return
      const json = fabricCanvasRef.current.toJSON()
      updatePageElements(currentPageId, json.objects || [])
    }

    // Monitor Selection States
    const onSelectionCreated = () => setHasSelection(true)
    const onSelectionCleared = () => setHasSelection(false)

    fabricCanvas.on('object:modified', saveState)
    fabricCanvas.on('object:added', saveState)
    fabricCanvas.on('object:removed', saveState)
    fabricCanvas.on('selection:created', onSelectionCreated)
    fabricCanvas.on('selection:updated', onSelectionCreated)
    fabricCanvas.on('selection:cleared', onSelectionCleared)

    return () => {
      fabricCanvas.off('object:modified', saveState)
      fabricCanvas.off('object:added', saveState)
      fabricCanvas.off('object:removed', saveState)
      fabricCanvas.off('selection:created', onSelectionCreated)
      fabricCanvas.off('selection:updated', onSelectionCreated)
      fabricCanvas.off('selection:cleared', onSelectionCleared)
      fabricCanvas.dispose()
      fabricCanvasRef.current = null
      setCanvas(null)
    }
  }, [setCanvas])

  // 3. Keypress delete/backspace hooks
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const canvas = fabricCanvasRef.current
      if (!canvas) return

      const activeObject = canvas.getActiveObject()
      if (!activeObject) return

      // Prevent deleting while editing IText
      if ('isEditing' in activeObject && (activeObject as any).isEditing) {
        return
      }

      if (e.key === 'Delete' || e.key === 'Backspace') {
        deleteSelectedObject()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [deleteSelectedObject])

  // 4. Update canvas zoom and size dynamically when scale or document format changes
  useEffect(() => {
    const canvas = fabricCanvasRef.current
    if (!canvas) return
    
    canvas.setDimensions({
      width: width * scale,
      height: height * scale
    })
    canvas.setZoom(scale)
    canvas.renderAll()
  }, [scale, width, height])

  // 5. Load page elements when switching pages
  useEffect(() => {
    const canvas = fabricCanvasRef.current
    if (!canvas || !currentPage) return

    canvas.clear()
    canvas.backgroundColor = '#ffffff'

    if (currentPage.elements && currentPage.elements.length > 0) {
      canvas.loadFromJSON({ objects: currentPage.elements }).then(() => {
        canvas.renderAll()
      }).catch((err) => {
        console.error('Failed to load elements from JSON:', err)
      })
    } else {
      canvas.renderAll()
    }
    setHasSelection(false)
  }, [currentPageId])

  // 6. Handle page layout changes
  useEffect(() => {
    const canvas = fabricCanvasRef.current
    if (!canvas || !currentPage) return
    generateLayoutPanels(canvas, currentPage.layoutType)
  }, [currentPage?.layoutType])

  if (!currentPage) {
    return <div className="canvas-area-empty">Nenhuma página selecionada</div>
  }

  return (
    <main className="canvas-container" ref={containerRef}>
      <div className="canvas-wrapper">
        <div 
          className="canvas-sheet"
          style={{
            width: `${width * scale}px`,
            height: `${height * scale}px`,
          }}
        >
          <canvas ref={canvasElRef} />
        </div>
      </div>
    </main>
  )
}
export default CanvasArea

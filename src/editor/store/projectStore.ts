import { create } from 'zustand'

export type PageFormat = 'A4' | 'A5' | 'Letter' | 'Square' | 'Landscape' | 'Portrait' | 'Custom'

export interface Page {
  id: string
  name: string
  elements: any[] // Fabric.js JSON objects serialization
  layoutType: string // '1-panel' | '2-panels-vertical' | '4-panels-grid' | 'custom' etc.
}

export interface UploadedImage {
  id: string
  url: string
  name: string
}

export interface ProjectState {
  id: string
  name: string
  description?: string
  format: PageFormat
  width: number
  height: number
  pages: Page[]
  currentPageId: string
  uploadedImages: UploadedImage[]
  createdAt: string
  updatedAt: string
  
  // Actions
  setName: (name: string) => void
  setFormat: (format: PageFormat, customWidth?: number, customHeight?: number) => void
  addPage: (afterPageId?: string) => void
  duplicatePage: (pageId: string) => void
  deletePage: (pageId: string) => void
  reorderPages: (pages: Page[]) => void
  setCurrentPageId: (pageId: string) => void
  updatePageElements: (pageId: string, elements: any[]) => void
  updatePageLayout: (pageId: string, layoutType: string) => void
  addUploadedImage: (url: string, name: string) => void
  deleteUploadedImage: (id: string) => void
  resetProject: (project?: Partial<ProjectState>) => void
}

const PAGE_SIZES: Record<Exclude<PageFormat, 'Custom'>, { width: number; height: number }> = {
  A4: { width: 794, height: 1123 },
  A5: { width: 559, height: 794 },
  Letter: { width: 816, height: 1056 },
  Square: { width: 800, height: 800 },
  Landscape: { width: 1056, height: 794 },
  Portrait: { width: 794, height: 1056 }
}

const generateId = () => Math.random().toString(36).substring(2, 9)

const createInitialPage = (name: string): Page => ({
  id: generateId(),
  name,
  elements: [],
  layoutType: 'free'
})

const initialPageId = generateId()

export const useProjectStore = create<ProjectState>((set) => ({
  id: generateId(),
  name: 'Meu Novo Zine',
  format: 'A4',
  width: PAGE_SIZES.A4.width,
  height: PAGE_SIZES.A4.height,
  pages: [
    {
      id: initialPageId,
      name: 'Capa',
      elements: [],
      layoutType: 'free'
    },
    {
      id: generateId(),
      name: 'Página 2',
      elements: [],
      layoutType: 'free'
    },
    {
      id: generateId(),
      name: 'Contracapa',
      elements: [],
      layoutType: 'free'
    }
  ],
  currentPageId: initialPageId,
  uploadedImages: [],
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),

  setName: (name) => set(() => ({ 
    name, 
    updatedAt: new Date().toISOString() 
  })),

  setFormat: (format, customWidth, customHeight) => set(() => {
    let width = customWidth || 800
    let height = customHeight || 1100
    if (format !== 'Custom') {
      width = PAGE_SIZES[format].width
      height = PAGE_SIZES[format].height
    }
    return {
      format,
      width,
      height,
      updatedAt: new Date().toISOString()
    }
  }),

  addPage: (afterPageId) => set((state) => {
    const newPage = createInitialPage(`Página ${state.pages.length + 1}`)
    let newPages = [...state.pages]
    
    if (afterPageId) {
      const index = state.pages.findIndex(p => p.id === afterPageId)
      if (index !== -1) {
        newPages.splice(index + 1, 0, newPage)
      } else {
        newPages.push(newPage)
      }
    } else {
      newPages.push(newPage)
    }

    return {
      pages: newPages,
      currentPageId: newPage.id,
      updatedAt: new Date().toISOString()
    }
  }),

  duplicatePage: (pageId) => set((state) => {
    const index = state.pages.findIndex(p => p.id === pageId)
    if (index === -1) return {}
    
    const pageToDuplicate = state.pages[index]
    const duplicatedPage: Page = {
      ...pageToDuplicate,
      id: generateId(),
      name: `${pageToDuplicate.name} (Cópia)`,
      elements: JSON.parse(JSON.stringify(pageToDuplicate.elements)) // deep copy elements
    }
    
    const newPages = [...state.pages]
    newPages.splice(index + 1, 0, duplicatedPage)
    
    return {
      pages: newPages,
      currentPageId: duplicatedPage.id,
      updatedAt: new Date().toISOString()
    }
  }),

  deletePage: (pageId) => set((state) => {
    if (state.pages.length <= 1) return {} // Keep at least one page
    
    const newPages = state.pages.filter(p => p.id !== pageId)
    let nextCurrentPageId = state.currentPageId
    
    if (state.currentPageId === pageId) {
      const deletedIndex = state.pages.findIndex(p => p.id === pageId)
      const nextIndex = deletedIndex === 0 ? 0 : deletedIndex - 1
      nextCurrentPageId = newPages[nextIndex].id
    }
    
    return {
      pages: newPages,
      currentPageId: nextCurrentPageId,
      updatedAt: new Date().toISOString()
    }
  }),

  reorderPages: (pages) => set(() => ({
    pages,
    updatedAt: new Date().toISOString()
  })),

  setCurrentPageId: (currentPageId) => set(() => ({ currentPageId })),

  updatePageElements: (pageId, elements) => set((state) => ({
    pages: state.pages.map(p => p.id === pageId ? { ...p, elements } : p),
    updatedAt: new Date().toISOString()
  })),

  updatePageLayout: (pageId, layoutType) => set((state) => ({
    pages: state.pages.map(p => p.id === pageId ? { ...p, layoutType } : p),
    updatedAt: new Date().toISOString()
  })),

  addUploadedImage: (url, name) => set((state) => ({
    uploadedImages: [...state.uploadedImages, { id: generateId(), url, name }],
    updatedAt: new Date().toISOString()
  })),

  deleteUploadedImage: (id) => set((state) => ({
    uploadedImages: state.uploadedImages.filter(img => img.id !== id),
    updatedAt: new Date().toISOString()
  })),

  resetProject: (project) => set(() => ({
    id: project?.id || generateId(),
    name: project?.name || 'Sem título',
    format: project?.format || 'A4',
    width: project?.width || PAGE_SIZES.A4.width,
    height: project?.height || PAGE_SIZES.A4.height,
    pages: project?.pages || [createInitialPage('Capa')],
    currentPageId: project?.currentPageId || '',
    uploadedImages: project?.uploadedImages || [],
    createdAt: project?.createdAt || new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }))
}))

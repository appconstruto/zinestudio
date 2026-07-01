import React from 'react'
import { useProjectStore } from '../store/projectStore'
import { Plus } from 'lucide-react'

export const PageStrip: React.FC = () => {
  const { pages, currentPageId, setCurrentPageId, addPage } = useProjectStore()

  return (
    <div className="page-strip-container">
      <div className="page-strip-track">
        {pages.map((page, index) => (
          <div 
            key={page.id}
            className={`page-strip-thumbnail-card ${page.id === currentPageId ? 'active' : ''}`}
            onClick={() => setCurrentPageId(page.id)}
          >
            <div className="thumb-preview">
              <div className="thumb-layout-preview">
                {page.layoutType === '2-panels-vertical' && <div className="layout-split-v" />}
                {page.layoutType === '2-panels-horizontal' && <div className="layout-split-h" />}
                {page.layoutType === '4-panels-grid' && <div className="layout-split-grid-4" />}
                {page.layoutType === '6-panels-grid' && <div className="layout-split-grid-6" />}
              </div>
              <span className="thumb-num">{index + 1}</span>
            </div>
            
            <div className="thumb-info">
              <span className="thumb-title">{page.name}</span>
            </div>
          </div>
        ))}

        <button className="add-strip-card" onClick={() => addPage(currentPageId)}>
          <Plus size={20} />
          <span>Adicionar</span>
        </button>
      </div>
    </div>
  )
}
export default PageStrip

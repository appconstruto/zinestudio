import React, { useState } from 'react'
import { useProjectStore } from '../store/projectStore'
import { useEditorStore } from '../store/editorStore'
import { Layers, Grid, MessageSquare, Upload, Plus, Trash2, Copy, ArrowUp, ArrowDown, Image as ImageIcon, Type } from 'lucide-react'

type TabType = 'pages' | 'layouts' | 'elements' | 'uploads'

export const Sidebar: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabType>('pages')
  const { 
    pages, 
    currentPageId, 
    setCurrentPageId, 
    addPage, 
    duplicatePage, 
    deletePage, 
    reorderPages, 
    updatePageLayout,
    uploadedImages,
    addUploadedImage,
    deleteUploadedImage
  } = useProjectStore()

  const { addImageToCanvas, addTextToCanvas, addSpeechBubble } = useEditorStore()

  const handleMoveUp = (index: number) => {
    if (index === 0) return
    const newPages = [...pages]
    const temp = newPages[index]
    newPages[index] = newPages[index - 1]
    newPages[index - 1] = temp
    reorderPages(newPages)
  }

  const handleMoveDown = (index: number) => {
    if (index === pages.length - 1) return
    const newPages = [...pages]
    const temp = newPages[index]
    newPages[index] = newPages[index + 1]
    newPages[index + 1] = temp
    reorderPages(newPages)
  }

  const selectLayout = (layoutType: string) => {
    updatePageLayout(currentPageId, layoutType)
  }

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files) return
    
    Array.from(files).forEach((file) => {
      const reader = new FileReader()
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          addUploadedImage(reader.result, file.name)
        }
      }
      reader.readAsDataURL(file)
    })
  }

  return (
    <aside className="sidebar">
      <div className="sidebar-tabs">
        <button 
          className={`tab-btn ${activeTab === 'pages' ? 'active' : ''}`}
          onClick={() => setActiveTab('pages')}
          title="Páginas"
        >
          <Layers size={20} />
          <span>Páginas</span>
        </button>
        
        <button 
          className={`tab-btn ${activeTab === 'layouts' ? 'active' : ''}`}
          onClick={() => setActiveTab('layouts')}
          title="Layouts de HQ"
        >
          <Grid size={20} />
          <span>Layouts</span>
        </button>

        <button 
          className={`tab-btn ${activeTab === 'elements' ? 'active' : ''}`}
          onClick={() => setActiveTab('elements')}
          title="Balões e Figuras"
        >
          <MessageSquare size={20} />
          <span>Balões</span>
        </button>

        <button 
          className={`tab-btn ${activeTab === 'uploads' ? 'active' : ''}`}
          onClick={() => setActiveTab('uploads')}
          title="Upload de Imagens"
        >
          <Upload size={20} />
          <span>Uploads</span>
        </button>
      </div>

      <div className="sidebar-content">
        {activeTab === 'pages' && (
          <div className="tab-pane">
            <div className="pane-header">
              <h3>Páginas ({pages.length})</h3>
              <button className="add-page-btn" onClick={() => addPage(currentPageId)}>
                <Plus size={16} /> Nova
              </button>
            </div>
            
            <div className="pages-list">
              {pages.map((page, index) => (
                <div 
                  key={page.id} 
                  className={`page-item ${page.id === currentPageId ? 'active' : ''}`}
                  onClick={() => setCurrentPageId(page.id)}
                >
                  <div className="page-num">{index + 1}</div>
                  <div className="page-details">
                    <span className="page-name">{page.name}</span>
                    <span className="page-layout-badge">{page.layoutType}</span>
                  </div>
                  
                  <div className="page-actions" onClick={(e) => e.stopPropagation()}>
                    <button 
                      onClick={() => handleMoveUp(index)} 
                      disabled={index === 0}
                      title="Mover para cima"
                    >
                      <ArrowUp size={14} />
                    </button>
                    <button 
                      onClick={() => handleMoveDown(index)} 
                      disabled={index === pages.length - 1}
                      title="Mover para baixo"
                    >
                      <ArrowDown size={14} />
                    </button>
                    <button 
                      onClick={() => duplicatePage(page.id)} 
                      title="Duplicar"
                    >
                      <Copy size={14} />
                    </button>
                    <button 
                      onClick={() => deletePage(page.id)} 
                      disabled={pages.length <= 1}
                      title="Excluir"
                      className="delete-action"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'layouts' && (
          <div className="tab-pane">
            <div className="pane-header">
              <h3>Layouts Pré-definidos</h3>
            </div>
            <p className="pane-desc">Selecione uma grade para estruturar os quadros da página atual:</p>
            
            <div className="layouts-grid">
              <button className="layout-option" onClick={() => selectLayout('free')}>
                <div className="layout-preview layout-free"></div>
                <span>Layout Livre</span>
              </button>
              
              <button className="layout-option" onClick={() => selectLayout('1-panel')}>
                <div className="layout-preview layout-1p"></div>
                <span>1 Quadro</span>
              </button>

              <button className="layout-option" onClick={() => selectLayout('2-panels-vertical')}>
                <div className="layout-preview layout-2pv">
                  <div></div><div></div>
                </div>
                <span>2 Quadros (V)</span>
              </button>

              <button className="layout-option" onClick={() => selectLayout('2-panels-horizontal')}>
                <div className="layout-preview layout-2ph">
                  <div></div><div></div>
                </div>
                <span>2 Quadros (H)</span>
              </button>

              <button className="layout-option" onClick={() => selectLayout('4-panels-grid')}>
                <div className="layout-preview layout-4pg">
                  <div></div><div></div><div></div><div></div>
                </div>
                <span>4 Quadros (Grade)</span>
              </button>

              <button className="layout-option" onClick={() => selectLayout('6-panels-grid')}>
                <div className="layout-preview layout-6pg">
                  <div></div><div></div><div></div><div></div><div></div><div></div>
                </div>
                <span>6 Quadros</span>
              </button>
            </div>
          </div>
        )}

        {activeTab === 'elements' && (
          <div className="tab-pane">
            <div className="pane-header">
              <h3>Biblioteca de Elementos</h3>
            </div>
            <p className="pane-desc">Clique para adicionar elementos de HQ ou textos ao Canvas:</p>
            <div className="elements-list">
              <button className="element-btn-item" onClick={() => addTextToCanvas()}>
                <Type size={16} style={{ marginRight: '8px' }} /> Texto Simples
              </button>
              <button className="element-btn-item" onClick={() => addSpeechBubble('speech')}>
                💬 Balão de Fala
              </button>
              <button className="element-btn-item" onClick={() => addSpeechBubble('thought')}>
                💭 Balão de Pensamento
              </button>
              <button className="element-btn-item" onClick={() => addSpeechBubble('scream')}>
                💥 Balão de Grito/Explosão
              </button>
              <button className="element-btn-item" onClick={() => addSpeechBubble('legend')}>
                ⬜ Retângulo de Legenda
              </button>
            </div>
          </div>
        )}

        {activeTab === 'uploads' && (
          <div className="tab-pane">
            <div className="pane-header">
              <h3>Upload de Imagens</h3>
            </div>
            <div className="upload-dropzone">
              <Upload size={32} />
              <p>Arraste arquivos ou clique para fazer upload</p>
              <input 
                type="file" 
                accept="image/*" 
                multiple 
                style={{ display: 'none' }} 
                id="file-upload" 
                onChange={handleFileUpload}
              />
              <label htmlFor="file-upload" className="upload-label">Selecionar Arquivo</label>
            </div>

            <div className="uploaded-gallery-container" style={{ marginTop: '20px', flex: 1, overflowY: 'auto' }}>
              <h4 style={{ fontSize: '0.85rem', color: '#9ca3af', marginBottom: '10px' }}>Imagens Enviadas</h4>
              {uploadedImages.length === 0 ? (
                <div style={{ textAlign: 'center', color: '#4b5563', padding: '20px 0', fontSize: '0.8rem' }}>
                  <ImageIcon size={24} style={{ marginBottom: '8px', opacity: 0.5 }} />
                  <p style={{ margin: 0 }}>Nenhuma imagem carregada</p>
                </div>
              ) : (
                <div className="uploads-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '10px' }}>
                  {uploadedImages.map((img) => (
                    <div 
                      key={img.id} 
                      className="upload-item-card" 
                      onClick={() => addImageToCanvas(img.url)}
                      style={{ 
                        position: 'relative', 
                        aspectRatio: '1', 
                        backgroundColor: 'rgba(0,0,0,0.2)', 
                        borderRadius: '8px', 
                        overflow: 'hidden', 
                        border: '1px solid rgba(255,255,255,0.06)',
                        cursor: 'pointer'
                      }}
                    >
                      <img 
                        src={img.url} 
                        alt={img.name} 
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
                      />
                      <button 
                        onClick={(e) => {
                          e.stopPropagation()
                          deleteUploadedImage(img.id)
                        }}
                        style={{ 
                          position: 'absolute', 
                          top: '5px', 
                          right: '5px', 
                          backgroundColor: 'rgba(0,0,0,0.6)', 
                          border: 'none', 
                          color: '#ef4444', 
                          borderRadius: '4px', 
                          padding: '4px', 
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center'
                        }}
                        title="Remover"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </aside>
  )
}
export default Sidebar

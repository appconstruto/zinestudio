import React from 'react'
import { useProjectStore } from '../store/projectStore'
import { useEditorStore } from '../store/editorStore'
import { Monitor, Sliders, CheckCircle, ShieldAlert, Trash2 } from 'lucide-react'

export const PropertiesPanel: React.FC = () => {
  const { width, height, format, pages, currentPageId } = useProjectStore()
  const { hasSelection, deleteSelectedObject } = useEditorStore()
  const currentPage = pages.find(p => p.id === currentPageId)

  return (
    <aside className="properties-panel">
      <div className="panel-section">
        <h3><Monitor size={16} /> Propriedades do Projeto</h3>
        
        <div className="prop-row">
          <span className="prop-label">Formato</span>
          <span className="prop-val">{format}</span>
        </div>
        <div className="prop-row">
          <span className="prop-label">Largura</span>
          <span className="prop-val">{width} px</span>
        </div>
        <div className="prop-row">
          <span className="prop-label">Altura</span>
          <span className="prop-val">{height} px</span>
        </div>
      </div>

      <div className="panel-section">
        <h3><Sliders size={16} /> Propriedades da Página</h3>
        {currentPage ? (
          <>
            <div className="prop-row">
              <span className="prop-label">Nome</span>
              <span className="prop-val">{currentPage.name}</span>
            </div>
            <div className="prop-row">
              <span className="prop-label">Grade/Layout</span>
              <span className="prop-val" style={{ textTransform: 'capitalize' }}>
                {currentPage.layoutType}
              </span>
            </div>
          </>
        ) : (
          <p className="no-selection-msg">Nenhuma página selecionada</p>
        )}
      </div>

      {hasSelection && (
        <div className="panel-section selected-object-section" style={{ backgroundColor: 'rgba(239, 68, 68, 0.05)', border: '1px dashed rgba(239, 68, 68, 0.3)', padding: '15px', borderRadius: '12px' }}>
          <h3 style={{ color: '#ef4444' }}><Trash2 size={16} /> Elemento Selecionado</h3>
          <p style={{ fontSize: '0.8rem', color: '#9ca3af', marginBottom: '12px' }}>Você selecionou um elemento na página.</p>
          <button 
            onClick={deleteSelectedObject}
            style={{
              width: '100%',
              backgroundColor: '#ef4444',
              color: '#fff',
              border: 'none',
              padding: '8px 12px',
              borderRadius: '6px',
              fontWeight: 600,
              fontSize: '0.8rem',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px'
            }}
          >
            <Trash2 size={14} /> Excluir Elemento
          </button>
        </div>
      )}

      <div className="panel-section fill-remaining">
        <h3>Informações de Impressão</h3>
        <div className="print-guide-box">
          <span className="guide-title">
            <CheckCircle size={14} className="text-emerald-400" /> Guias de Sangria (Bleed)
          </span>
          <p>Recomendado 3mm de margem externa para impressões gráficas físicas.</p>
        </div>
        <div className="print-guide-box">
          <span className="guide-title">
            <ShieldAlert size={14} className="text-amber-400" /> Linha de Segurança
          </span>
          <p>Mantenha textos importantes e balões a pelo menos 5mm da borda da página.</p>
        </div>
      </div>
    </aside>
  )
}
export default PropertiesPanel

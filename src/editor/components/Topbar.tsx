import React from 'react'
import { useProjectStore } from '../store/projectStore'
import type { PageFormat } from '../store/projectStore'
import { FileText, Save, Undo, Redo, Layout } from 'lucide-react'

export const Topbar: React.FC = () => {
  const { name, format, setName, setFormat } = useProjectStore()

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setName(e.target.value)
  }

  const handleFormatChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setFormat(e.target.value as PageFormat)
  }

  return (
    <header className="topbar">
      <div className="topbar-left">
        <FileText className="logo-icon text-violet-400" size={24} />
        <span className="brand-name">Zine Studio</span>
        <div className="divider" />
        <input
          type="text"
          className="project-name-input"
          value={name}
          onChange={handleNameChange}
          placeholder="Projeto sem título"
        />
      </div>

      <div className="topbar-center">
        <button className="topbar-btn" title="Desfazer">
          <Undo size={18} />
        </button>
        <button className="topbar-btn" title="Refazer">
          <Redo size={18} />
        </button>
        <div className="divider" />
        <div className="format-selector">
          <Layout size={16} />
          <select value={format} onChange={handleFormatChange}>
            <option value="A4">A4 (794 x 1123)</option>
            <option value="A5">A5 (559 x 794)</option>
            <option value="Letter">Carta (816 x 1056)</option>
            <option value="Square">Quadrado (800 x 800)</option>
            <option value="Landscape">Paisagem (1056 x 794)</option>
            <option value="Portrait">Retrato (794 x 1056)</option>
          </select>
        </div>
      </div>

      <div className="topbar-right">
        <span className="save-status">
          <Save size={14} />
          Salvo localmente
        </span>
        <button className="export-btn">
          Exportar
        </button>
      </div>
    </header>
  )
}
export default Topbar

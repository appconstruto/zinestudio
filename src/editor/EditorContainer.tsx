import React from 'react'
import Topbar from './components/Topbar'
import Sidebar from './components/Sidebar'
import CanvasArea from './components/CanvasArea'
import PropertiesPanel from './components/PropertiesPanel'
import PageStrip from './components/PageStrip'
import './Editor.css'

export const EditorContainer: React.FC = () => {
  return (
    <div className="editor-layout">
      <Topbar />
      
      <div className="editor-workspace">
        <Sidebar />
        <CanvasArea />
        <PropertiesPanel />
      </div>

      <PageStrip />
    </div>
  )
}
export default EditorContainer

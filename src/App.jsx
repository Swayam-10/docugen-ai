import { Routes, Route, Navigate } from 'react-router-dom'
import AppShell from './components/AppShell'
import RequireAuth from './components/RequireAuth'
import Landing from './pages/Landing'
import Login from './pages/Login'
import Signup from './pages/Signup'
import Dashboard from './pages/Dashboard'
import GenerateDocument from './pages/GenerateDocument'
import PreviewDocument from './pages/PreviewDocument'
import DocumentsHistory from './pages/DocumentsHistory'
import Templates from './pages/Templates'
import AiChat from './pages/AiChat'
import Settings from './pages/Settings'
import Help from './pages/Help'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />

      <Route element={<RequireAuth />}>
        <Route path="/app" element={<AppShell />}>
          <Route index element={<Dashboard />} />
          <Route path="generate" element={<GenerateDocument />} />
          <Route path="preview" element={<PreviewDocument />} />
          <Route path="preview/:id" element={<PreviewDocument />} />
          <Route path="history" element={<DocumentsHistory />} />
          <Route path="templates" element={<Templates />} />
          <Route path="chat" element={<AiChat />} />
          <Route path="settings" element={<Settings />} />
          {/* <Route path="help" element={<Help />} /> */}
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

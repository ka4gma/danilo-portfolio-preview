import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createHashRouter, Navigate } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import '@fontsource/hanken-grotesk/latin-700.css'
import '@fontsource/hanken-grotesk/latin-900.css'
import '@fontsource/ibm-plex-mono/latin-400.css'
import '@fontsource/ibm-plex-mono/latin-400-italic.css'
import '@fontsource/ibm-plex-mono/latin-500.css'
import './styles.css'
import { App } from './App'
import { About } from './pages/About'
import { Contact } from './pages/Contact'
import { FolderPage } from './pages/Folder'
import { Home } from './pages/Home'
import { ProjectPage } from './pages/Project'
import { Work } from './pages/Work'

// Hash routes work on GitHub Pages without server rewrites, including on reload.
const router = createHashRouter([
  {
    path: '/',
    element: <App />,
    children: [
      { index: true, element: <Home /> },
      { path: 'work', element: <Work /> },
      { path: 'work/categories', element: <Navigate to="/pastas/albuns" replace /> },
      { path: 'pastas', element: <Navigate to="/pastas/albuns" replace /> },
      { path: 'pastas/:id', element: <FolderPage /> },
      { path: 'work/:slug', element: <ProjectPage /> },
      { path: 'about', element: <About /> },
      { path: 'contact', element: <Contact /> },
      { path: '*', element: <Navigate to="/" replace /> },
    ],
  },
])

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
)

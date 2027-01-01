import { lazy, Suspense } from 'react'
import { createHashRouter, Navigate, Outlet, ScrollRestoration } from 'react-router-dom'
import PortfolioCursor from './components/PortfolioCursor.jsx'
import ScrollManager from './components/ScrollManager.jsx'
import SiteShell from './components/SiteShell.jsx'
import HomePage from './pages/home/HomePage.jsx'
import PhonePreviewPage from './pages/home/PhonePreviewPage.jsx'
import FormalitiesPage from './pages/formalities/FormalitiesPage.jsx'
import ProjectsPage from './pages/projects/ProjectsPage.jsx'
import BlogPage from './pages/blog/BlogPage.jsx'

// Detail pages are route-only code, loaded on demand (the Flutter app used
// deferred imports for the same two pages).
const ProjectDetailPage = lazy(() => import('./pages/projects/ProjectDetailPage.jsx'))
const BlogDetailPage = lazy(() => import('./pages/blog/BlogDetailPage.jsx'))

function Root() {
  return (
    <>
      <ScrollRestoration />
      <ScrollManager />
      <Suspense fallback={<div className="page-loading" role="status" aria-label="Loading page" />}>
        <Outlet />
      </Suspense>
      <PortfolioCursor />
    </>
  )
}

export const router = createHashRouter([
  {
    element: <Root />,
    children: [
      {
        // The navigation shell persists across the four sections.
        element: <SiteShell />,
        children: [
          { path: '/', element: <HomePage /> },
          { path: '/formalities', element: <FormalitiesPage /> },
          { path: '/project', element: <ProjectsPage /> },
          { path: '/blog', element: <BlogPage /> },
          // Unknown routes render the home section, as in the Flutter router.
          { path: '*', element: <HomePage /> },
        ],
      },
      { path: '/home', element: <Navigate to="/" replace /> },
      { path: '/phone-preview', element: <PhonePreviewPage /> },
      { path: '/project/:slug', element: <ProjectDetailPage /> },
      { path: '/blog/:id', element: <BlogDetailPage /> },
    ],
  },
])

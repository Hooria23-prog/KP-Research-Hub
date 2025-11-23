import { Routes, Route, useLocation, Navigate } from 'react-router-dom'
import './App.css'
import NavBar from './components/NavBar'
import Home from './pages/Home'
import Dashboard from './pages/Dashboard'
import Login from './pages/Login'
import Register from './pages/Register'
import Researchers from './pages/Researchers'
import Papers from './pages/Papers'
import NewPaper from './pages/NewPaper'

function App() {
  const location = useLocation()
  const hideGlobalNav = location.pathname.startsWith('/dashboard')
  return (
    <>
      {!hideGlobalNav && <NavBar />}
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/dashboard" element={<RequireAuth><Dashboard /></RequireAuth>} />
        <Route path="/researchers" element={<Researchers />} />
        <Route path="/papers" element={<Papers />} />
        <Route path="/papers/new" element={<NewPaper />} />
      </Routes>
    </>
  )
}

function RequireAuth({ children }) {
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null
  if (!token) return <Navigate to="/login" replace />
  return children
}

export default App

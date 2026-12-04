import { Navigate, Route, Routes } from 'react-router-dom'
import NotFound from '../404 Not Fount'
import './App.css'
import Header from './components/Header'
import Layout from './layout'
import Terminal from './pages/Terminal'
import { useAppRoutes } from './routes'
import { HAS_TERMINAL, ROUTE_PATH } from '../../Config'
import { lazy, Suspense } from 'react'
import { useSelector } from 'react-redux'
import ProtectRout from './ProtecdRout'
import { PageSpinner } from './components/Loader'
import ThemeConfigProvider from './components/ThemeConfigProvider'
import { AuthProvider, useAuth } from './components/UseAuth'
const AuthPage = lazy(() => import("./pages/Auth"))

const Terminal_App = () => {

  const routes = useAppRoutes();
  const { token, loginResponse } = useAuth();

  const termianlRout = routes.find(r => r.path === ROUTE_PATH.TERMINAL)

  return (
    <>
        <Suspense fallback={<PageSpinner />}>
          <Routes>
            <Route path="*" element={<NotFound />} />
            {HAS_TERMINAL && <>
              <Route path={ROUTE_PATH.LOGIN_PATH} element={(token && loginResponse) ? <Navigate to={ROUTE_PATH.TERMINAL} /> : <AuthPage />} />
              <Route path="/" element={<Layout />}>
                <Route index element={(token && loginResponse) ? termianlRout?.element : <Navigate to={ROUTE_PATH.TERMINAL_LOGIN} replace />} />
                {routes.map(
                  (item) => {
                    if (item.isView) {
                      return (
                        <Route key={item.id} path={item.path} element={<ProtectRout>{item.element}</ProtectRout>} />
                      )
                    }
                  }
                )}
              </Route></>}
          </Routes>
        </Suspense>
    </>
  )
}

export default Terminal_App
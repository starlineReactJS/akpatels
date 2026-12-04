import { lazy, Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAppRoutes } from './routes';
import Layout from './layout';
import NotFound from '../404 Not Fount';
import './App.css'
import { isOtr_ForceLogin_Done } from '../../components/ReUseComponent';
import { FEATURES, localStorageKey, ROUTE_PATH, HAS_TERMINAL  } from '../../Config';
import Loader from '../../components/Loader';
import { useAuth } from '../terminal/components/UseAuth';
import ThemeConfigProvider from '../terminal/components/ThemeConfigProvider';
import { notification } from 'antd';
import { NotificationApi } from '../terminal/layout';
const ForceLogin = lazy(() => import("./pages/ForceLogin"))
const Otr = lazy(() => import("./pages/Otr"))


const Bullion_App = () => {
    const [api, ctx] = notification.useNotification();
    const otrRequired = FEATURES.HAS_OTR || FEATURES.HAS_FORCE_LOGIN;
    const isValid = isOtr_ForceLogin_Done();

    const hasOtr = FEATURES.HAS_OTR;
    const hasForceLogin = FEATURES.HAS_FORCE_LOGIN;

    const isOtrDone = localStorage.getItem(localStorageKey.OTR);
    const isForceLoginDone = localStorage.getItem(localStorageKey.FORCE_LOGIN);
    const routes = useAppRoutes()
    const { token } = useAuth();

    if (hasOtr && !isOtrDone) {
        return (
            <Suspense fallback={<Loader />}>
                <Routes>
                    <Route path={ROUTE_PATH.OTR} element={<Otr />} />
                    <Route path="*" element={<Navigate to={ROUTE_PATH.OTR} replace />} />
                </Routes>
            </Suspense>
        );
    }

    if (hasForceLogin && !isForceLoginDone) {
        return (
            <Suspense fallback={<Loader />}>
                <Routes>
                    <Route path={ROUTE_PATH.OTR} element={<ForceLogin />} />
                    <Route path="*" element={<Navigate to={ROUTE_PATH.FORCE_LOGIN} replace />} />
                </Routes>
            </Suspense>
        );
    }

    const appRoutes = (
    <Routes>
        <Route path="*" element={<NotFound />} />
        <Route path="/" element={<Layout />}>
            {routes.map(
                (item) =>
                    item.isView && (
                        <Route
                            key={item.id}
                            path={item.path}
                            element={
                                item.requiresTerminalAuth && !token
                                    ? <Navigate to={ROUTE_PATH.LIVERATE} replace />
                                    : item.element
                            }
                        />
                    )
            )}
        </Route>
    </Routes>
);
    return (
    <Suspense fallback={<Loader />}>
        {HAS_TERMINAL ? (
            <ThemeConfigProvider><NotificationApi.Provider value={api}>{appRoutes}</NotificationApi.Provider></ThemeConfigProvider>
        ) : (
            appRoutes
        )}
    </Suspense>
);
}

export default Bullion_App

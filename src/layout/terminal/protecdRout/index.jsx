import React from 'react'
import { Navigate } from 'react-router-dom'
import { ROUTE_PATH } from '../../../Config'

const ProtectRout = ({ children }) => {
    const token = localStorage.getItem("token")
    return token ? children : <Navigate to={ROUTE_PATH.TERMINAL_LOGIN} replace />
}

export default ProtectRout
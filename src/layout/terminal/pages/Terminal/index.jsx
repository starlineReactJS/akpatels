import React, { createContext, memo, useContext, useEffect, useMemo, useState } from 'react'
import SidebarSymbol from '../../components/SidebarSymbol';
import Orders from '../../components/Orders';
import TradeModal from '../../modals/Trade';
import { useDispatch, useSelector } from 'react-redux';
import { setTradeModal } from '../../../../store/slices/terminal';
import { NotificationApi } from '../../layout';
import { Layout } from 'antd';
import { themeConfig } from '../../Global';

export const MainProduct = createContext();

const Terminal = React.memo(() => {
    const clientDetails = useSelector((state) => state.user.contactDetails);

    const dispatch = useDispatch();
    const api = useContext(NotificationApi);
    const T = themeConfig();



    return (
        <>
            <Layout className='main-cover'>

                {/* ── SIDER ── */}
                <SidebarSymbol />


                {/* ── ORDERS ── */}
                {/* <Orders /> */}
            </Layout>

            {/* MODALS */}


        </>
    )
})

export default Terminal



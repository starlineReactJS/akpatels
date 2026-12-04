import Sider from 'antd/es/layout/Sider'
import React, { memo, useContext, useMemo, useState } from 'react'
import { PlusOutlined } from "@ant-design/icons";
import { useDispatch, useSelector } from 'react-redux';
import { useMediaQuery } from 'react-responsive';
import { BUY, responsiveDevice, THEME_COLOR, THEME_TEXT, themeConfig } from '../../Global';
import { useTerminalSymbols, useClock } from '../Common';
import { Button, Card, Select, Skeleton, Space, Table, Tabs, Typography } from 'antd';
import SymbolRow from '../SymbolRow';
import { setSelectSymbol, setTradeModal } from '../../../../store/slices/terminal';
import { convertToObject, getBgClass, usePreviousRate } from '../../../../utils/helper';
import ProfileInfor from '../ProfileInfo';
import './style.css'
import { FEATURES } from '../../../../Config';
import { LoadingCard } from '../../../../components/ReUseComponent';
const { Text } = Typography;


const PRODUCT_TAB = ["Gold", "Silver"]
const SYMBOL_GROUPS = { "spot": ["XAUUSD", "XAGUSD", "INRSpot"], "future": ["gold", "silver"], "next": ["goldnext", "silvernext"] }

const TAB_WISE_SYMBOL_MAPPING = {
    gold: {
        spot: ["XAUUSD", "INRSpot", "gold"],
        next: ["goldnext"],
    },
    silver: {
        spot: ["XAGUSD", "INRSpot", "silver"],
        next: ["silvernext"],
    },
};

const getColClass = (type) => {
    if (type === "spot") return "col-lg-4 col-md-4 col-sm-6 col-12 mb-3";
    if (type === "future" || type === "next") return "col-lg-6 col-md-6 col-sm-12 col-12 mb-3";
    return "col-12 mb-3";
};
const SidebarSymbol = () => {
    const { HAS_GOLD_SILVER_TAB } = FEATURES;
    const collapsed = useSelector((state) => state.terminal.collapsed);
    const clientDetails = useSelector((state) => state.user.contactDetails);
    const LIVERATE_SYMBOL = useSelector((state) => state.liveRate.rates);
    const refRate = useSelector(state => state?.referenceRate.rates) ?? [];
    const refDetails = useSelector(state => state?.user.referenceDetails) ?? [];
    const loadingReference = !refRate?.length;
    const refDetailsObject = useMemo(() => convertToObject(refDetails, "source"), [refDetails])
    const prevRefRate = usePreviousRate(refRate, "symbol");
    const { mdDevice } = responsiveDevice();
    const dispatch = useDispatch()
    const T = themeConfig();
    const now = useClock();
    const formateDateTime = now.toLocaleString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
    });
    const SYMBOLS = useTerminalSymbols() ?? [];

    const [selectedSym, setSelectedSym] = useState(SYMBOLS[0]);
    const [profileTab, setProfileTab] = useState("profile");
    const prevSymbol = usePreviousRate(SYMBOLS, "id");
    const getNoneClass = (...conditions) => conditions.every(cond => cond === false);
    const isBuyHighNone = !getNoneClass(clientDetails?.isBuy, clientDetails?.isHigh);
    const isSellLowNone = !getNoneClass(clientDetails?.isSell, clientDetails?.isLow);


    const handleSymbolClick = (sym) => {
        setSelectedSym(sym);
        dispatch(setSelectSymbol(sym));
    }

    const renderSymbolList = useMemo(() => {
        if (!LIVERATE_SYMBOL.length) return renderLoader(3, T);
        if (!SYMBOLS.length) return (
            <div className="no-data" style={{ color: T?.text }}>
                <h6 className="text-center mt-4">No symbols are available at the moment.</h6>
            </div>
        );
        return SYMBOLS?.map(s => {
            const prevItem = prevSymbol?.[s.id] || {}
            return <SymbolRow
                key={s.id} sym={s}
                selected={selectedSym?.id === s.id}
                onClick={handleSymbolClick}
                prevItem={prevItem}
            />
        })
    }, [SYMBOLS, T])

    const getReferenceRateByType = (type, metalType) => {
        const allowedSymbols = HAS_GOLD_SILVER_TAB ? TAB_WISE_SYMBOL_MAPPING[metalType]?.[type] ?? [] : SYMBOL_GROUPS[type] ?? [];
        if (!allowedSymbols.length) return [];
        if (!refRate?.length) return []
        const orderMap = Object.fromEntries(allowedSymbols.map((s, i) => [s, i]));

        return refRate
            ?.filter((item) => item.symbol === refDetailsObject?.[item.symbol]?.source && allowedSymbols.includes(item.symbol))
            ?.sort((a, b) => orderMap[a.symbol] - orderMap[b.symbol]);
    };

    const renderReferenceRate = useMemo(() => {
        return (type, metalType) => {
            if (type === "future" && loadingReference && HAS_GOLD_SILVER_TAB) return null
            if (loadingReference) return <div className={getColClass(type)}><LoadingCard height="18vh" /></div>
            if (!Object.keys(refDetailsObject || {}).length) return null

            const data = getReferenceRateByType(type, metalType) ?? []
            if (!data?.length) return null

            return data.map((item) => {
                const { symbol, Bid, Ask, High, Low } = item
                const name = refDetailsObject?.[symbol]?.name
                const askClass = getBgClass(Ask, prevRefRate?.[symbol]?.Ask)
                const bidClass = getBgClass(Bid, prevRefRate?.[symbol]?.Bid)
                const col = getColClass(type)

                return (
                    <div className={col} key={symbol}>
                        <div className="premium-spot-card">
                            <div className="spot-header-modern">
                                <span>{name}</span>
                                <span className="live-indicator"></span>
                            </div>
                            <div className="spot-body-modern">
                                <div className="spot-side text-center">
                                    <div className="spot-label">BUY</div>
                                    <h5 className={`spot-price ${bidClass}`}>{Bid}</h5>
                                    <div className="spot-range">H: {High}</div>
                                </div>
                                <div className="spot-side text-center">
                                    <div className="spot-label">SELL</div>
                                    <h5 className={`spot-price ${askClass}`}>{Ask}</h5>
                                    <div className="spot-range">L: {Low}</div>
                                </div>
                            </div>
                        </div>
                    </div>
                )
            })
        }
    }, [refDetailsObject, HAS_GOLD_SILVER_TAB, loadingReference])


    const head = [
        { label: "Symbol", isShow: true },
        { label: "Bid", isShow: isBuyHighNone },
        { label: "Ask", isShow: isSellLowNone },
    ]

    return (
        <>
            <div className="container pt-3 pb-3">
                {/* <Sider
                    collapsed={collapsed}
                    width={mdDevice ? "100%" : 380}
                    collapsedWidth={0}
                    className={`sidebar ${mdDevice ? "fixed" : "relative"}`}
                > */}
                <div className="row">
                    {renderReferenceRate("spot", "gold")}

                </div>
                {/* <div className="sidebar-header-top">
                    <Text className="sidebar-time">{formateDateTime}</Text>

                    <Space>
                        <Button
                            size="small"
                            // type="primary"
                            icon={<PlusOutlined />}
                            onClick={() => dispatch(setTradeModal(true))}
                            className="trade-btn"
                            style={{ background: THEME_COLOR, border: "none", color: THEME_TEXT, fontWeight: 700 }}
                            disabled={SYMBOLS?.length === 0}
                        >
                            Trade
                        </Button>
                    </Space>
                </div> */}

                <div className="bluye_box">
                    <div className="sidebar-header">

                        <div className="sidebar-table-head">
                            {head.map((item, ind) => (
                                <div key={ind} className={item.label === "Symbol" ? "sidebar-col-symbol" : "sidebar-col"}>
                                    {item.isShow && <Text className="sidebar-head-text">{item.label}</Text>}
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className={`sidebar-list ${!mdDevice ? "desktop" : "mobile"}`}>{renderSymbolList}</div>

                </div>

        
                {/* {!mdDevice && <ProfileInfor />} */}
                {/* </Sider> */}
                <div className="row">
                    {renderReferenceRate("future", "gold")}
                    {renderReferenceRate("next", "gold")}
                </div>

            </div>
        </>
    )
}

export default memo(SidebarSymbol)

const renderLoader = (length = 3, T = {}) => {

    return Array.from({ length: length }).map((_, i) => (
        <div key={i} style={{ padding: "12px", borderBottom: `1px solid ${T?.border}` }}>
            <Skeleton active paragraph={{ rows: 1, marginTop: "0" }} />
            {/* <Skeleton active title={{ width: "100%" }} paragraph={{ rows: 1, width: ["80%"]}} /> */}
        </div>
    ));
};
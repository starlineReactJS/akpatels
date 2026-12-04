import React, { memo } from 'react'
import { BLACK, BUY, SELL, THEME_COLOR, LIGHT_TEXT, themeConfig, fontFamily } from '../../Global';
import { fmtINR, getBgClassT, useClock } from '../Common';
import { Typography } from 'antd';
import { useDispatch, useSelector } from 'react-redux';
import { setTradeModal } from '../../../../store/slices/terminal';
import { FormatCurrencyINR } from '../../../../components/ReUseComponent';
import './style.css'
import { CaretDownOutlined, CaretUpOutlined } from "@ant-design/icons";
const { Text } = Typography;




const SymbolRow = ({ sym, selected, onClick, prevItem }) => {
  const dispatch = useDispatch()
  const clientDetails = useSelector((state) => state.user.contactDetails);
  const now = useClock();
  const T = themeConfig();
  const ASK_COLORR = getBgClassT(sym.ask, prevItem?.ask)
  const BID_COLORR = getBgClassT(sym.bid, prevItem?.bid)
  const getNoneClass = (...conditions) => conditions.every(cond => cond === false) ? "none" : "";
  const isBuy = getNoneClass(clientDetails?.isBuy);
  const isSell = getNoneClass(clientDetails?.isSell);
  const isHigh = getNoneClass(clientDetails?.isHigh);
  const isLow = getNoneClass(clientDetails?.isLow);
  const isBuyHighNone = getNoneClass(clientDetails?.isBuy, clientDetails?.isHigh);
  const isSellLowNone = getNoneClass(clientDetails?.isSell, clientDetails?.isLow);

  const handleSelect = () => {
    dispatch(setTradeModal(true))
    onClick(sym)
  }

  return (
    <>
      <div onClick={handleSelect} className={`symbol-row ${selected ? "selected" : ""}`}>

        <div className="row-top">
          {/* <div className="up-down-icon">
            {ASK_COLORR === "h" ? <CaretUpOutlined style={{ fontSize: "20px" }} className={ASK_COLORR} /> : <CaretDownOutlined style={{ fontSize: "20px" }} className={ASK_COLORR} />}
          </div> */}
          <div className="col-left">
            <Text className="symbol-name">{sym.name}</Text>
            <Text className="time">
              TIME : {now.toLocaleTimeString()}
            </Text>
          </div>

          <div className="col-mid">
            <div className={`price ${BID_COLORR}`} style={{ display: isBuy }}>{sym?.bid}</div>
            <Text className="hl-text" style={{ display: isHigh }}>H : {sym.high}</Text>
          </div>

          <div className="col-right">
            <div className={`price ${ASK_COLORR}`} style={{ display: isSell }}>{sym?.ask}</div>

            <Text className="hl-text" style={{ display: isLow }}>L : {sym.low}</Text>
          </div>
        </div>

        <div className="row-bottom"></div>
      </div>
    </>
  );
}

export default memo(SymbolRow)
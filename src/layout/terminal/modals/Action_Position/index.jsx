import { Alert, Badge, Button, Col, Descriptions, Form, Input, InputNumber, Row, Segmented, Select, Space, Typography } from 'antd';
import { useCallback, useContext, useEffect, useState } from 'react'
import './style.css'
import ResponsiveModal from '../../../../components/ResponsiveModal';
import { BUY, fontFamily, SELL, themeConfig } from '../../Global';
import { NotificationApi } from '../../layout';
import { fmtINR, useTerminalSymbols } from '../../components/Common';
import { DollarOutlined, FallOutlined, RiseOutlined } from "@ant-design/icons";
import { convertToObject } from '../../../../utils/helper';
import { FormatCurrencyINR } from '../../../../components/ReUseComponent';
import { useHref } from 'react-router-dom';
import { post } from '../../../../services/api';
import { API_ENDPOINT } from '../../../../Config';
import { setActionPosition, setTradeModal } from '../../../../store/slices/terminal';
import { useDispatch, useSelector } from 'react-redux';

const { Text } = Typography;



const ActionPosition = () => {
  const { modalType = "", open = false, symbol = {} } = useSelector(state => state.terminal.actionPosition);
  const [form] = Form.useForm();
  const [orderType, setOrderType] = useState("Market");
  const T = themeConfig()
  const SYMBOLS = useTerminalSymbols()
  const symId = Form.useWatch("symbolId", form);
  const qty = Form.useWatch("qty", form);
  const limitPrice = Form.useWatch("limitPrice", form);
  const SYMBOL_OBJECT = convertToObject(SYMBOLS, "id")
  const curSym = SYMBOL_OBJECT?.[symId] || SYMBOLS[0];
  const [symbolQuantity, setSymbolQuantity] = useState([])
  const [isLoadig, setIsLoading] = useState({ Buy: false, Sell: false })
  const api = useContext(NotificationApi);
  const dispatch = useDispatch();

  const onClose = () => {
    dispatch(setActionPosition({ open: false }))
  }

  useEffect(() => {
    if (open) {
      form.resetFields();
      form.setFieldsValue({ symbolId: symbol?.symbolId || SYMBOLS[0]?.id, qty: symbol?.volume });
      setOrderType("Market");
    }
  }, [open, symbol]);

  const closeModal = () => {
    dispatch(setActionPosition({open:false}));
    form.resetFields()
  }



  useEffect(() => {
    let tempSymbolQuantity = [];
    let start = curSym?.oneClick || 1;
    let step = curSym?.step || start;
    let max = curSym?.inTotal ?? 0;

    for (let quantity = start; quantity <= max; quantity += step) {
      tempSymbolQuantity.push(parseFloat((quantity).toFixed(4)));
    }

    setSymbolQuantity(tempSymbolQuantity);
  }, [symId]);

  const hasSquareOff = modalType === "squareOff";
  const hasUnFix = modalType === "unFix";
  const hasFix_UnFix = ["unFix", "fixCut"].includes(modalType);
  const typeBuy = [1, 3].includes(Number(symbol?.tradeType))
  const typeSell = [2, 4].includes(Number(symbol?.tradeType))



  const handlePlaceOrder = useCallback(async (tType) => {
    // return null
    if(!symbol?.id){
       api["error"]({
          message: "Symbol Id is undefined",
          style: { background: T.bgCard, border: `1px solid ${SELL}55`, borderRadius: 10 },
          placement: "topRight", duration: 4,
        });
        return null
    }
    setIsLoading((prev) => ({ ...prev, [tType]: true }))
    try {
      const v = await form.validateFields();

      const tradeType = hasUnFix ?
        orderType === "Market" ? tType === "Buy" ? 2 : 1 : tType === "Buy" ? 4 : 3 :
        orderType === "Market" ? tType === "Buy" ? 1 : 2 : tType === "Buy" ? 3 : 4;

      const rate = orderType === "Market" ? tType === "Buy" ? Number(curSym.ask) : Number(curSym.bid) : Number(limitPrice)
      const PAYLOAD = { "symbolId": curSym?.id, "tradeType": tradeType, "rate": rate, "volume": qty, "deviceType": "web", id:symbol?.id};

      const END_POINT = hasSquareOff ? API_ENDPOINT.ORDER_SQUARE_OFFF : API_ENDPOINT.PLACE_ORDER;

      const res = await post(END_POINT, PAYLOAD)
      const { code, data, message:msg } = res;
       closeModal()
      if (Number(code) === 200) {
        api["success"]({
          title: `Order ${tType === "Buy" ? "Bought" : "Sold"}`,
          description: `${curSym.name} · Qty ${qty} · ₹${fmtINR(rate)}`,
          icon: tType === "Buy" ? <RiseOutlined style={{ color: BUY }} /> : <FallOutlined style={{ color: SELL }} />,
          style: { background: T.bgCard, border: `1px solid ${tType === "Buy" ? BUY : SELL}55`, borderRadius: 10 },
          placement: "topRight", duration: 4,
        });
       
      } else {
        api["error"]({
          title: msg,
          style: { background: T.bgCard, border: `1px solid ${SELL}55`, borderRadius: 10 },
          placement: "topRight", duration: 4,
        });
      }

    } catch (error) {
      console.log('error', error)
    } finally {
      setIsLoading((prev) => ({ ...prev, [tType]: false }))
    }


  }, [curSym, orderType, limitPrice, qty, api, T, hasUnFix, symbol]);

  const weightType = curSym?.src === "gold" ? "GM" : "KG";

  const buyDisabled = curSym?.ask === "--" || isLoadig?.Sell || !curSym?.ask;
  const sellDisabled = curSym?.bid === "--" || isLoadig?.Buy || !curSym?.bid;


  const sellBtn = (
    <Col span={24}>
      <Button block size="large" icon={<FallOutlined />} onClick={() => handlePlaceOrder("Sell")} loading={isLoadig?.Sell} disabled={sellDisabled}
        style={{ background: !sellDisabled && SELL, border: "none", borderRadius: 8, color: !sellDisabled && "#fff", fontWeight: 800, fontSize: 15, letterSpacing: 1.5, height: 52, fontFamily: fontFamily }}>
        SELL
      </Button>
    </Col>
  )

  const buyBtn = (
    <Col span={24}>
      <Button block size="large" icon={<RiseOutlined />} onClick={() => handlePlaceOrder("Buy")} loading={isLoadig?.Buy} disabled={buyDisabled}
        style={{ background: !buyDisabled && BUY, border: "none", borderRadius: 8, color: !buyDisabled && "#fff", fontWeight: 800, fontSize: 15, letterSpacing: 1.5, height: 52, fontFamily: fontFamily }}>
        BUY 
      </Button>
    </Col>
  )

  return (
    <>
      <ResponsiveModal
        drawerHeight={orderType === "Market" ? "400px" : "490px"}
        open={open}
        onCancel={onClose}
        footer={null}
        width={480}
        centered
        title={null} closeIcon={null}
        styles={{
          content: { background: T.modalBg, border: `1px solid ${T.border}`, padding: 0, borderRadius: 14, overflow: "hidden" },
          mask: { backdropFilter: "blur(4px)" },
        }}
        loading={isLoadig.Buy || isLoadig.Sell}
      >
        {/* Modal Header */}
        <div style={{ padding: "16px 20px", display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: `1px solid ${T.border}` }}>
          <Space>
            <Badge status="processing" color={BUY} />
            <Text style={{ color: T.text, fontWeight: 700, fontSize: 15, fontFamily: "'Plus Jakarta Sans',sans-serif" }}>
              {curSym?.name}
            </Text>
          </Space>
          <Button type="text" onClick={onClose} style={{ color: T.textSec, fontSize: 18, lineHeight: 1 }}>×</Button>
        </div>

        <div style={{ padding: "20px 20px 0", background: T.modalBg }}>
          <Segmented block value={orderType} onChange={setOrderType} options={["Market", "Limit"]} style={{ marginBottom: 18 }} />

          <Form form={form} layout="vertical" requiredMark={false}>
            <Row gutter={12}>
              <Col span={12}>
                <Form.Item
                  name="symbolId"
                  label={<Text style={{ color: T.textSec, fontSize: 11, fontWeight: 600, textTransform: "uppercase", letterSpacing: 0.6 }}>Symbol</Text>}
                  rules={[{ required: true, message: "Select symbol" }]}
                >
                  {/* <Select options={SYMBOLS.map(s =>  ({ label: s.name, value: s.id }))} placeholder="Select" disabled={true} /> */}
                  <Text strong
                    style={{
                      border: `1px solid ${T.border}`,
                      display: "block",
                      borderRadius: "8px",
                      padding: "4px 8px",
                      fontSize: 14,
                      fontWeight: 600,
                      textTransform: "uppercase",
                      letterSpacing: 0.6
                    }}
                  >{curSym?.name}</Text>
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  name="qty"
                  label={<Text style={{ color: T.textSec, fontSize: 11, fontWeight: 600, textTransform: "uppercase", letterSpacing: 0.6 }}>Quantity</Text>}
                  rules={[{ required: true, message: <span style={{ fontSize: "12px", paddingLeft: "8px" }}>Select quantity</span> }]}
                >
                  <Select placeholder="Select qty" options={symbolQuantity.filter((q) => q <= symbol?.volume).map(q => ({ label: `${q} ${weightType}`, value: q }))} />
                </Form.Item>
              </Col>
            </Row>

            {orderType === "Limit" && (
              <Form.Item
                name="limitPrice"
                label={<Text style={{ color: T.textSec, fontSize: 11, fontWeight: 600, textTransform: "uppercase", letterSpacing: 0.6 }}>Limit Price (₹)</Text>}
                rules={[{ required: true, message: <span style={{ fontSize: "12px", paddingLeft: "8px" }}>Enter price</span> }]}
              >

                <InputNumber
                  style={{ width: "100%", fontFamily: "'JetBrains Mono',monospace" }}
                  placeholder="0"
                  min={1}
                  precision={0}
                  inputMode="numeric"
                  pattern="[0-9]*"
                  formatter={(value) => value ? FormatCurrencyINR(value) : ""}
                  parser={(value) => value.replace(/[^\d]/g, "")}
                  onKeyPress={(e) => {
                    if (!/[0-9]/.test(e.key)) {
                      e.preventDefault();
                    }
                  }}
                  controls={false}
                />
              </Form.Item>
            )}
          </Form>

          {/*START SQUARE OFF */}
           {hasFix_UnFix &&
            <Row gutter={10} style={{ marginBottom: 16 }}>
                <Col span={24}>
                  <div style={{ background: "rgba(14,203,129,0.08)", border: "1px solid rgba(14,203,129,0.25)", borderRadius: 10, padding: "12px 14px" }}>
                    <Text style={{ color: BUY, fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.8, display: "block", marginBottom: 4 }}>Ask · Buy</Text>
                    <div style={{ fontSize: 20, fontWeight: 700, color: BUY, fontFamily: "'JetBrains Mono',monospace" }}>
                      {FormatCurrencyINR(curSym?.ask)}
                    </div>
                  </div>
                </Col>
            </Row>}
          {hasSquareOff &&
            <Row gutter={10} style={{ marginBottom: 16 }}>
              {typeBuy &&
                <Col span={24}>
                  <div style={{ background: "rgba(246,70,93,0.08)", border: "1px solid rgba(246,70,93,0.25)", borderRadius: 10, padding: "12px 14px" }}>
                    <Text style={{ color: SELL, fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.8, display: "block", marginBottom: 4 }}>Bid · Sell</Text>
                    <div style={{ fontSize: 20, fontWeight: 700, color: SELL, fontFamily: "'JetBrains Mono',monospace" }}>
                      {FormatCurrencyINR(curSym?.bid)}
                    </div>
                  </div>
                </Col>}
              {typeSell &&
                <Col span={24}>
                  <div style={{ background: "rgba(14,203,129,0.08)", border: "1px solid rgba(14,203,129,0.25)", borderRadius: 10, padding: "12px 14px" }}>
                    <Text style={{ color: BUY, fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.8, display: "block", marginBottom: 4 }}>Ask · Buy</Text>
                    <div style={{ fontSize: 20, fontWeight: 700, color: BUY, fontFamily: "'JetBrains Mono',monospace" }}>
                      {FormatCurrencyINR(curSym?.ask)}
                    </div>
                  </div>
                </Col>}
            </Row>}
        </div>
        {hasSquareOff &&
          <Row>
            {typeBuy && sellBtn}
            {typeSell && buyBtn}
          </Row>}

        {hasFix_UnFix &&
          <Row>
            {buyBtn}
          </Row>}
        {/*END SQUARE OFF */}
      </ResponsiveModal>


    </>
  );
}

export default ActionPosition
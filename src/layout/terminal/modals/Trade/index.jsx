import { Alert, Badge, Button, Col, Descriptions, Form, InputNumber, Row, Segmented, Select, Space, Typography } from 'antd';
import { useCallback, useContext, useEffect, useState } from 'react'
import './style.css'
import ResponsiveModal from '../../../../components/ResponsiveModal';
import { BUY, fontFamily, responsiveDevice, SELL, themeConfig } from '../../Global';
import { NotificationApi } from '../../layout';
import { fmtINR, useTerminalSymbols } from '../../components/Common';
const { Text } = Typography;

import { DollarOutlined, FallOutlined, RiseOutlined } from "@ant-design/icons";
import { convertToObject } from '../../../../utils/helper';
import { FormatCurrencyINR } from '../../../../components/ReUseComponent';
import { useHref, useNavigate } from 'react-router-dom';
import { post } from '../../../../services/api';
import { API_ENDPOINT, ROUTE_PATH } from '../../../../Config';
import { setTradeModal } from '../../../../store/slices/terminal';
import { useDispatch, useSelector } from 'react-redux';
import { motion } from "framer-motion";
import './style.css'


const TradeModal = () => {
  const navigate = useNavigate()
  const open = useSelector(state => state.terminal.tradeModal);
  const symbol = useSelector(state => state.terminal.selectedSymbol);
  const { smDevice } = responsiveDevice()
  const [form] = Form.useForm();
  const [orderType, setOrderType] = useState("Market");
  const T = themeConfig()
  const SYMBOLS = useTerminalSymbols()
  const symId = Form.useWatch("symbolId", form);
  const qty = Form.useWatch("qty", form);
  const limitPrice = Form.useWatch("limitPrice", form);
  const SYMBOL_OBJECT = convertToObject(SYMBOLS, "id")
  const curSym = SYMBOL_OBJECT?.[symId] || symbol || SYMBOLS[0];
  const [symbolQuantity, setSymbolQuantity] = useState([])
  const [isLoadig, setIsLoading] = useState({ Buy: false, Sell: false })
  const api = useContext(NotificationApi);
  const dispatch = useDispatch();

  const onClose = () => {
    dispatch(setTradeModal(false))
    form.resetFields()
  }

  useEffect(() => {
    if (open) {
      form.resetFields();
      form.setFieldsValue({ symbolId: symbol?.id || SYMBOLS[0]?.id });
      setOrderType("Market");
    }
  }, [open, symbol]);




  useEffect(() => {
    let tempSymbolQuantity = [];
    let start = curSym?.oneClick || 1;
    let step = curSym?.step || start;
    let max = curSym?.inTotal ?? 0;

    for (let quantity = start; quantity <= max; quantity += step) {
      tempSymbolQuantity.push(parseFloat((quantity).toFixed(4)));
    }

    setSymbolQuantity(tempSymbolQuantity);
    form.setFieldsValue({ qty: undefined });
  }, [symId]);



  const fireConfetti = () => {
    confetti({
      particleCount: smDevice ? 300 : 800,
      spread: 1000,
      startVelocity: smDevice ? 30 : 45,
      gravity: 1,
      ticks: 1000,
      origin: { y: 0.4 },
    });
  };

  const handlePlaceOrder = useCallback(async (tType) => {

    // return null
    setIsLoading((prev) => ({ ...prev, [tType]: true }))
    try {
      const v = await form.validateFields();

      const tradeType = orderType === "Market" ? tType === "Buy" ? 1 : 2 : tType === "Buy" ? 3 : 4;
      const rate = orderType === "Market" ? tType === "Buy" ? Number(curSym.ask) : Number(curSym.bid) : Number(limitPrice)
      const PAYLOAD = { "symbolId": curSym?.id, "tradeType": tradeType, "rate": rate, "volume": qty, "deviceType": "web" };
      const res = await post(API_ENDPOINT.PLACE_ORDER, PAYLOAD)
      const { code, data, message } = res;
      if (Number(code) === 200) {
        navigate(ROUTE_PATH.BULLION_ORDERS)
        if (orderType === "Limit") {
          const pendingTab = document.querySelector('[id$="-tab-pending"]');
          if (pendingTab) {
            pendingTab.click();
          }
        } else {
          const executedTab = document.querySelector('[id$="-tab-executed"]');
          if (executedTab) {
            executedTab.click();
          }
        }
        api["success"]({
          title: `Order ${tType === "Buy" ? "Bought" : "Sold"}`,
          description: `${curSym.name} · Qty ${qty} · ₹${fmtINR(rate)}`,
          icon: tType === "Buy" ? <RiseOutlined style={{ color: BUY }} /> : <FallOutlined style={{ color: SELL }} />,
          style: { background: T.bgCard, border: `1px solid ${tType === "Buy" ? BUY : SELL}55`, borderRadius: 10 },
          placement: "topRight", duration: 4,
        });
        onClose()
      } else {
        api["error"]({
          title: message,
          style: { background: T.bgCard, border: `1px solid ${SELL}55`, borderRadius: 10 },
          placement: "topRight", duration: 4,
        });

      }

    } catch (error) {
      console.log('error', error)
    } finally {
      setIsLoading((prev) => ({ ...prev, [tType]: false }))
    }


  }, [curSym, orderType, limitPrice, qty, api, T]);

  const weightType = curSym?.src === "gold" ? "GM" : "KG";

  const buyDisabled = curSym?.ask === "--" || isLoadig?.Sell || !curSym?.ask;
  const sellDisabled = curSym?.bid === "--" || isLoadig?.Buy || !curSym?.bid;



  return (
    <>
      <ResponsiveModal
        drawerHeight={orderType === "Market" ? "420px" : "510px"}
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
              New Order — {curSym?.name}
            </Text>
          </Space>
          <Button type="text" onClick={onClose} style={{ color: T.textSec, fontSize: 18, lineHeight: 1 }}>×</Button>
        </div>

        <div style={{ padding: "20px 20px 0", background: T.modalBg }}>
          <Segmented block value={orderType} onChange={setOrderType}
            // options={["Market", "Limit"]}
            options={["Market"]}
            style={{ marginBottom: 18 }} />

          <Form form={form} layout="vertical" requiredMark={false}>
            <Row gutter={12}>
              <Col span={12}>
                <Form.Item
                  name="symbolId"
                  label={<Text style={{ color: T.textSec, fontSize: 11, fontWeight: 600, textTransform: "uppercase", letterSpacing: 0.6 }}>Symbol</Text>}
                  rules={[{ required: true, message: "Select symbol" }]}
                >
                  <Select options={SYMBOLS.map(s => ({ label: s.name, value: s.id }))} placeholder="Select" />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  name="qty"
                  label={<Text style={{ color: T.textSec, fontSize: 11, fontWeight: 600, textTransform: "uppercase", letterSpacing: 0.6 }}>Quantity</Text>}
                  rules={[{ required: true, message: <span style={{ fontSize: "12px", paddingLeft: "8px" }}>Select quantity</span> }]}
                >
                  <Select placeholder="Select qty" options={symbolQuantity.map(q => ({ label: `${q} ${weightType}`, value: q }))} />
                </Form.Item>
              </Col>
            </Row>

            {orderType === "Limit" && (
              <Form.Item
                name="limitPrice"
                label={<Text style={{ color: T.textSec, fontSize: 11, fontWeight: 600, textTransform: "uppercase", letterSpacing: 0.6 }}>Limit Price (₹)</Text>}
                rules={[{ required: true, message: <span style={{ fontSize: "12px", paddingLeft: "8px" }}>Enter price</span> }]}
              >

                {/* <InputNumber
                  style={{
                    width: "100%",
                    fontFamily: "'JetBrains Mono', monospace",
                  }}
                  placeholder="0"
                  min={1}
                  step={0.01}
                  inputMode="decimal"
                  pattern="[0-9.]*"
                  formatter={(value) => (value ? FormatCurrencyINR(value) : "")}
                  parser={(value) => (value ? value.replace(/[^\d.]/g, "") : "")}
                  onKeyDown={(e) => {
                    // Numbers + decimal point + control keys
                    if (
                      !/[0-9]/.test(e.key) &&
                      ![".", "Backspace", "Delete", "ArrowLeft", "ArrowRight", "Tab"].includes(e.key)
                    ) {
                      e.preventDefault();
                    }

                    // Only one decimal point allowed
                    if (e.key === "." && e.currentTarget.value.includes(".")) {
                      e.preventDefault();
                    }
                  }}
                  controls={false}
                /> */}
                <InputNumber
                  style={{
                    width: "100%",
                    fontFamily: "'JetBrains Mono', monospace",
                  }}
                  placeholder="0"
                  min={1}
                  step={0.01}
                  inputMode="decimal"
                  controls={false}
                  parser={(value) => value?.replace(/[^\d.]/g, "")}
                  onKeyDown={(e) => {
                    if (
                      !/[0-9]/.test(e.key) &&
                      ![".", "Backspace", "Delete", "ArrowLeft", "ArrowRight", "Tab"].includes(e.key)
                    ) {
                      e.preventDefault();
                    }

                    if (
                      e.key === "." &&
                      e.currentTarget.value.includes(".")
                    ) {
                      e.preventDefault();
                    }
                  }}
                />
              </Form.Item>
            )}
          </Form>

          {/* Bid / Ask */}
          <Row gutter={10} style={{ marginBottom: 16 }}>
            <Col span={12}>
              <div style={{ background: "rgba(246,70,93,0.08)", border: "1px solid rgba(246,70,93,0.25)", borderRadius: 10, padding: "12px 14px" }}>
                <Text style={{ color: SELL, fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.8, display: "block", marginBottom: 4 }}>Bid · Sell</Text>
                <div className='trade-price p-sell'>
                  {FormatCurrencyINR(curSym?.bid)}
                </div>
              </div>
            </Col>
            <Col span={12}>
              <div style={{ background: "rgba(14,203,129,0.08)", border: "1px solid rgba(14,203,129,0.25)", borderRadius: 10, padding: "12px 14px" }}>
                <Text style={{ color: BUY, fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.8, display: "block", marginBottom: 4 }}>Ask · Buy</Text>
                <div className='trade-price p-buy' >
                  {FormatCurrencyINR(curSym?.ask)}
                </div>
              </div>
            </Col>
          </Row>
        </div>

        {/* SELL / BUY Buttons */}
        <Row>
          <Col span={12} style={{ paddingRight: "5px" }}>
            <Button block size="large" icon={<FallOutlined />} onClick={() => handlePlaceOrder("Sell")} loading={isLoadig?.Sell} disabled={sellDisabled}
              style={{
                background: !sellDisabled && SELL,
                border: "none", borderRadius: "6px", color: !sellDisabled ? "#fff" : T.textSec, fontWeight: 800, fontSize: 15, letterSpacing: 1.5, height: 52, fontFamily: fontFamily
              }}>
              SELL
            </Button>
          </Col>
          <Col span={12} style={{ paddingLeft: "5px" }}>
            <Button block size="large" icon={<RiseOutlined />} onClick={() => handlePlaceOrder("Buy")} loading={isLoadig?.Buy} disabled={buyDisabled}
              style={{ background: !buyDisabled && BUY, border: "none", borderRadius: "6px", color: !buyDisabled ? "#fff" : T.textSec, fontWeight: 800, fontSize: 15, letterSpacing: 1.5, height: 52, fontFamily: fontFamily }}>
              BUY
            </Button>
          </Col>
        </Row>
      </ResponsiveModal>
    </>
  );
}

export default TradeModal
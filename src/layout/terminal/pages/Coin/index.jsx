import React, { useContext, useEffect, useRef, useState } from "react";
import { Table, Button, InputNumber, Modal, Tabs, DatePicker, Tag, theme, Typography, Space, Descriptions, Alert, Empty, Row, Col, Spin, Popconfirm, Skeleton, } from "antd";
import { ShoppingCartOutlined, CheckCircleOutlined, CloseCircleOutlined, SearchOutlined, GoldOutlined, StockOutlined, PlusOutlined, MinusOutlined } from "@ant-design/icons";
import dayjs from "dayjs";
import { BUY, fontFamily, SELL, THEME_COLOR, THEME_TEXT, themeConfig } from "../../Global";
import { FormatCurrencyINR, formatDateTime } from "../../../../components/ReUseComponent";
import { useSelector } from "react-redux";
import { PageSpinner } from "../../components/Loader";
import { usePreviousRate } from "../../../../utils/helper";
import { API_ENDPOINT } from "../../../../Config";
import { post } from "../../../../services/api";
import { NotificationApi } from "../../layout";
import { useAuth } from "../../components/UseAuth";
import { getBgClassT } from "../../components/Common";

const { Title, Text } = Typography;

function ProductCard({ title, products, isDark, srcType, onBuy, T, buyLoading, isVisible }) {
  const [qtys, setQtys] = useState({});
  const data = products.filter(i => i.src === srcType)
  const prevData = usePreviousRate(data, "id");
  const prevProductIds = useRef([])
  useEffect(() => {
    if (!products?.length) return;

    const currentProducts = products.filter(
      (item) => item?.src === srcType
    );

    const currentIds = currentProducts.map((item) => item.id);

    setQtys((prev) => {
      const updatedQtys = {};

      currentProducts.forEach((item) => {
        // Existing symbol -> existing qty preserve
        // New symbol -> qty 1
        updatedQtys[item.id] = prev[item.id] ?? 1;
      });

      return updatedQtys;
    });

    prevProductIds.current = currentIds;
  }, [products?.length, srcType]);

  const columns = [
    {
      title: title,
      width: 130,
      dataIndex: "name",
      key: "name",
      render: (text) => (
        <Text style={{ color: T.text, fontWeight: 500 }}>{text}</Text>
      ),
    },
    {
      title: "Price",
      dataIndex: "ask",
      width: 90,
      key: "price",
      render: (price, record) => {
        const prevItem = prevData?.[record?.id] ?? {};

        const ASK_COLORR = getBgClassT(record.ask, prevItem?.ask)
        // const BID_COLORR = getBgClass(record.bid, prevItem?.bid)
        return (
          <Text className={ASK_COLORR} style={{ fontWeight: 600, fontSize: "16px", fontVariantNumeric: "tabular-nums" }}>
            {FormatCurrencyINR(price)}
          </Text>
        )
      },
    },
    {
      title: "Qty",
      key: "qty",
      width: 140,
      render: (_, record) => {
        const qty = qtys[record.id] || 1;

        return (
          <Space size={4}>
            <Button
              icon={<MinusOutlined style={{ fontSize: "12px" }} />}
              size="small"
              onClick={() =>
                setQtys((prev) => ({
                  ...prev,
                  [record.id]: Math.max(1, qty - 1),
                }))
              }
              style={{ padding: "6px" }}
            />


            <InputNumber
              min={1}
              max={9999}
              value={qty}
              controls={false}
              onChange={(val) => setQtys((prev) => ({ ...prev, [record.id]: val || 1 }))}
              size="small"
              onKeyPress={(e) => {
                if (!/[0-9]/.test(e.key)) {
                  e.preventDefault();
                }
              }}
              style={{
                width: 70,
                textAlign: "center",
                backgroundColor: T.inputBg,
                borderColor: T.border,
                color: T.text,
              }}
            />

            <Button
              size="small"
              icon={<PlusOutlined style={{ fontSize: "12px" }} />}
              onClick={() =>
                setQtys((prev) => ({
                  ...prev,
                  [record.id]: qty + 1,
                }))
              }
              style={{ padding: "6px" }}
            />

          </Space>
        );
      },
    },
    {
      title: "Action",
      width: 60,
      dataIndex: "price",
      key: "price",
      render: (_, record) => (
        <Popconfirm
          title="BUY Coin"
          description="Are you sure you want to buy this coin?"
          okText="Yes"
          cancelText="No"
          onConfirm={() => onBuy(record, qtys[record.id])}
          okButtonProps={{
            loading: buyLoading?.[record.id],
            disabled: buyLoading?.[record.id],
          }}
          cancelButtonProps={{
            disabled: buyLoading?.[record.id],
          }}
        >
          <Button
            type="primary"
            size="small"
            loading={buyLoading?.[record.id]}
            disabled={buyLoading?.[record.id]}
            style={{
              background: THEME_COLOR,
              border: "none",
              fontWeight: 500,
              letterSpacing: 1,
              color: "#fff",
              boxShadow: "0 2px 8px rgba(201,146,42,0.35)",
              marginLeft: 10
            }}
          >
            Buy
          </Button>
        </Popconfirm>
      ),
    },
  ];

  if (!products.length) return renderLoader()
  if (!isVisible) return null

  return (
    <div
      style={{
        borderRadius: 12,
        overflow: "hidden",
        border: `1px solid ${T.border}`,
        boxShadow: T.shadow,
        background: T.bgCard,
      }}
    >
      <Table
        rowKey="id"
        columns={columns}
        dataSource={data}
        pagination={false}
        scroll={{ x: 700 }}
        tableLayout="fixed"
        size="middle"
        style={{ margin: 0 }}
        components={{
          header: {
            cell: (props) => (
              <th
                {...props}
                style={{
                  background: THEME_COLOR,
                  color: THEME_TEXT,
                  fontSize: 12,
                  letterSpacing: 1,
                  textTransform: "uppercase",
                  padding: "10px 16px",
                  borderBottom: "none",
                }}
              />
            ),
          },
        }}
      />
    </div>
  );
}

const Coin = () => {
  const api = useContext(NotificationApi)
  const { TERMIANL_COIN_TRADE, COIN_OPEN_TYPE, COIN_CLOSE_TYPE, COIN_DELETE_TYPE } = API_ENDPOINT;
  const { token } = useAuth()
  const [isLoading, setIsLoading] = useState(false)
  const coinData = useSelector((state) => state.coinRate?.rate) ?? []
  const T = themeConfig()
  const [modalOpen, setModalOpen] = useState(false);
  const [orderData, setOrderData] = useState([]);
  const [buyLoading, setBuyLoading] = useState({});
  const today = dayjs();
  const [activeTab, setActiveTab] = useState(COIN_OPEN_TYPE);
  const [fromDate, setFromDate] = useState(dayjs());
  const [toDate, setToDate] = useState(dayjs());
  const { contactDetails: cDetails } = useSelector(state => state?.user);
  const disabledDate = (current) => current && current > today.endOf('day');
  const isCoin = cDetails?.isCoin;
  const coinLoading = !!!coinData?.length
  const getOrders = async (ORDER_TYPE) => {
    try {
      setActiveTab(ORDER_TYPE)
      setIsLoading(true)
      const PAYLOAD = { "fromDate": fromDate.format("DD/MM/YYYY"), "toDate": toDate.format("DD/MM/YYYY") }
      const res = await post(ORDER_TYPE, PAYLOAD)
      if (res && Number(res.returnCode) === 200) {
        setOrderData(res.data ?? [])
      } else {
        setOrderData([])
      }
    } catch (error) {
      console.log('error ', error)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    getOrders(COIN_OPEN_TYPE)
  }, [])

  const handleBuy = async (product, qty) => {
    setBuyLoading((prev) => ({ ...prev, [product.id]: true }));
    try {
      const PAYLOAD = { symbolId: product?.id, volume: parseFloat(qty), tradeFrom: "web", tradeType: "1", deviceToken: token, buyLimitPrice: "0", sellLimitPrice: "0" }
      const res = await post(TERMIANL_COIN_TRADE, PAYLOAD)
      if (res && res.code === 200) {
        api.success({ title: res?.message ?? "Trade success..." })
        getOrders(COIN_OPEN_TYPE)
      } else {
        api.error({ title: res.message ?? "Trade failed" })
      }
    } catch (error) {
      console.log("error", error)
    } finally {
      setBuyLoading((prev) => ({ ...prev, [product.id]: false }));
    }
    console.log(product)
  };

  const columns = [
    {
      title: "Deal",
      dataIndex: "dealNo",
      key: "deal",
      width: 90,
      render: (deal) => (
        <Tag style={{ fontWeight: 700, letterSpacing: 1, borderRadius: 6 }}>{deal}</Tag>
      ),
    },
    {
      title: "Time",
      dataIndex: "openTradeDateTime",
      key: "time",
      width: 200,
      render: (t) => <Text style={{ color: T.textSec, fontSize: 12 }}>{formatDateTime(dayjs(t))}</Text>,
    },
    {
      title: "Symbol",
      dataIndex: "symbolName",
      key: "symbol",
      render: (s) => <Text style={{ color: T.text, fontWeight: 500 }}>{s}</Text>,
    },
    {
      title: "Qty",
      dataIndex: "volume",
      key: "qty",
      render: (q) => <Text style={{ color: T.text }}>{q}</Text>,
    },
    {
      title: "Price",
      dataIndex: "rate",
      key: "price",
      render: (p) => (
        <Text style={{ color: T.text, fontVariantNumeric: "tabular-nums" }}>
          {FormatCurrencyINR(p)}
        </Text>
      ),
    },
    {
      title: "Total",
      dataIndex: "total",
      key: "total",
      render: (t) => (
        <Text style={{ color: THEME_COLOR, fontWeight: 700, fontVariantNumeric: "tabular-nums" }}>
          {FormatCurrencyINR(t)}
        </Text>
      ),
    },
  ];


  const tabItems = [
    {
      key: COIN_OPEN_TYPE,
      label: (
        <span><StockOutlined /> Open Order </span>
      ),
    },
    {
      key: COIN_CLOSE_TYPE,
      label: (
        <span><CheckCircleOutlined /> Close Order </span>
      ),
    },
    {
      key: COIN_DELETE_TYPE,
      label: (
        <span><CloseCircleOutlined /> Delete Order </span>
      ),
    },
  ];

  useEffect(() => {
    setFromDate(dayjs())
    setToDate(dayjs())
  }, [activeTab])

  const metalDetails = (src) => {
    const capitalized = src.charAt(0).toUpperCase() + src.slice(1);

    return {
      title: cDetails?.[`${src}CoinHeader`] ?? "",
      isVisible: cDetails?.[`is${capitalized}CoinHeader`] ?? false,
    };
  };
  const goldD = metalDetails("gold")
  const silverD = metalDetails("silver")

  return (
    <>
      <Spin spinning={isLoading}>

        <div className="container" style={{ maxWidth: "1450px" }}>
          <div
            style={{
              minHeight: "100vh",
              background: T.bgBase,
              marginTop: "24px",
              fontFamily: fontFamily,
              transition: "background 0.3s",
            }}
          >
            {isCoin || coinLoading ?
              <Row gutter={[12, 12]} align="top" justify="space-between">
                {goldD?.isVisible &&
                  <Col xs={24} md={24} lg={12} >
                    <ProductCard title={goldD?.title} products={coinData} T={T} isVisible={goldD?.isVisible} srcType="gold" onBuy={handleBuy} buyLoading={buyLoading} />
                  </Col>}
                <Col xs={24} md={24} lg={12} >
                  <ProductCard title={silverD?.title} products={coinData} T={T} isVisible={silverD?.isVisible} srcType="silver" onBuy={handleBuy} buyLoading={buyLoading} />
                </Col>
              </Row> : <h2>Coin rate not available</h2>}


            {/* Orders section */}
            {/* <CoinOrders orders={orders} T={T} handleChangeOrder={getOrders}/> */}
            {/* COIN ORDERS */}
            <div
              style={{
                borderRadius: 12,
                overflow: "hidden",
                border: `1px solid ${T.border}`,
                boxShadow: T.shadow,
                background: T.bgCard,
                marginTop: "40px"
              }}
            >

              <Row gutter={[12, 12]} align="middle" style={{ padding: "0 20px", }} justify="space-between">
                <Col xs={24} md={24} lg={12} >
                  <Tabs
                    activeKey={activeTab}
                    onChange={(getOrders)}
                    items={tabItems}
                    style={{ flex: 1 }}
                  />
                </Col>
                <Col xs={24} md={24} lg={12} style={{ display: "flex", justifyContent: "flex-end", }}>
                  <Row gutter={[12, 12]} align="middle" style={{ padding: "0 20px", }} justify="space-between">
                    <Col xs={24} sm={10} md={10}  >
                      <DatePicker
                        value={fromDate}
                        onChange={setFromDate}
                        format="DD/MM/YYYY"
                        disabledDate={disabledDate}
                        style={{ width: "100%" }}
                      />
                    </Col>
                    <Col xs={24} sm={10} md={10}  >
                      <DatePicker
                        value={toDate}
                        onChange={setToDate}
                        minDate={fromDate || today}
                        format="DD/MM/YYYY"
                        disabledDate={disabledDate}
                        style={{ width: "100%" }}
                      />
                    </Col>
                    <Col xs={24} sm={4} md={4}  >
                      <Button onClick={() => getOrders(activeTab)} disabled={isLoading} icon={<SearchOutlined />} size="medium" type="primary">
                        Search
                      </Button>
                    </Col>
                  </Row>
                </Col>
              </Row>


              <Table
                rowKey={"dealNo"}
                style={{ marginTop: "20px" }}
                columns={columns}
                dataSource={orderData}
                pagination={false}
                size="middle"
                scroll={{ x: 700 }}
                // size="small"
                tableLayout="fixed"
                locale={{
                  emptyText: (
                    <Empty title="Not Available" />
                  ),
                }}
                components={{
                  header: {
                    cell: (props) => (
                      <th
                        {...props}
                        style={{
                          background: THEME_COLOR,
                          color: THEME_TEXT,
                          fontSize: 12,
                          letterSpacing: 1,
                          textTransform: "uppercase",
                          padding: "10px 16px",
                          borderBottom: "none",
                        }}
                      />
                    ),
                  },
                }}
              />
            </div>
          </div>
        </div>
      </Spin>
    </>
  );
}

export default Coin


const renderLoader = (length = 3, T = {}) => {

  return Array.from({ length: length }).map((_, i) => (
    <div key={i} style={{ padding: "12px", borderBottom: `1px solid ${T?.border}` }}>
      {/* <Skeleton active paragraph={{ rows: 1, marginTop: "0" }} /> */}
      <Skeleton active title={{ width: "100%" }} paragraph={{ rows: 1, width: ["100%"] }} />
    </div>
  ));
};
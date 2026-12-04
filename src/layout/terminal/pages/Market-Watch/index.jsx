import React, { useContext, useEffect, useState } from "react";
import {Table, theme, Typography, Skeleton, } from "antd";
import { BUY, fontFamily, SELL, THEME_COLOR, THEME_TEXT, themeConfig } from "../../Global";
import { FormatCurrencyINR } from "../../../../components/ReUseComponent";
import { useSelector } from "react-redux";
import { getBgClass, usePreviousRate } from "../../../../utils/helper";
import { useTerminalSymbols } from "../../components/Common";

const { Title, Text } = Typography;

function ProductCard({ products, T }) {
  const prevData = usePreviousRate(products, "id");



  const columns = [
    {
      title: "SYMBOL",
      width: 130,
      dataIndex: "name",
      key: "name",
      render: (text) => <Text style={{ color: T.text, fontWeight: 500 }}>{text}</Text>,
    },
    {
      title: "BID",
      // width: 130,
      dataIndex: "bid",
       render: (price, record) => {
        const prevItem = prevData?.[record?.id] ?? {};

        const BID_COLORR = getBgClass(record.bid, prevItem?.bid)
        return (
          <Text className={BID_COLORR} style={{ fontWeight: 600, fontSize: "16px", fontVariantNumeric: "tabular-nums" }}>
            {FormatCurrencyINR(price)}
          </Text>
        )
      },
    },
    {
      title: "ASK",
      // width: 130,
      dataIndex: "ask",
       render: (price, record) => {
        const prevItem = prevData?.[record?.id] ?? {};

        const ASK_COLORR = getBgClass(record.ask, prevItem?.ask)
        return (
          <Text className={ASK_COLORR} style={{ fontWeight: 600, fontSize: "16px", fontVariantNumeric: "tabular-nums" }}>
            {FormatCurrencyINR(price)}
          </Text>
        )
      },
    },
    {
      title: "HIGH",
      // width: 130,
      dataIndex: "high",
      render: (price, record) => {
        return (
          <Text style={{ fontWeight: 600, fontSize: "16px", fontVariantNumeric: "tabular-nums" }}>
            {FormatCurrencyINR(price, false)}
          </Text>
        )
      },
    },
    {
      title: "LOW",
      dataIndex: "low",
      // width: 90,
      render: (price, record) => {
        return (
          <Text style={{ fontWeight: 600, fontSize: "16px", fontVariantNumeric: "tabular-nums" }}>
            {FormatCurrencyINR(price, false)}
          </Text>
        )
      },
    },
  
   
  ];
  if(!products.length) return renderLoader()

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
        dataSource={products}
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

const MarketWatch = () => {
  const coinData = useSelector((state) => state.coinRate.rate)
  const T = themeConfig()
   const mainProduct = useSelector(state => state?.liveRate.rates) ?? [];



  return (
    <>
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

            {/* <Row gutter={[12, 12]} align="top" justify="space-between">
              <Col xs={24} md={24} lg={12} > */}
                <ProductCard products={mainProduct} T={T} />
              {/* </Col>
            </Row> */}


          </div>
        </div>
    </>
  );
}

export default MarketWatch


const renderLoader = (length = 3, T = {}) => {

    return Array.from({ length: length }).map((_, i) => (
        <div key={i} style={{ padding: "12px", borderBottom: `1px solid ${T?.border}` }}>
            {/* <Skeleton active paragraph={{ rows: 1, marginTop: "0" }} /> */}
            <Skeleton active title={{ width: "100%" }} paragraph={{ rows: 1, width: ["100%"]}} />
        </div>
    ));
};
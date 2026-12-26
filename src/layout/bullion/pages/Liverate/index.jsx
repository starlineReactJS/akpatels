import React, { memo, useEffect, useMemo, useRef, useState } from "react"
import { useDispatch, useSelector } from "react-redux"
import { convertToObject, getBgClass, usePreviousRate } from "../../../../utils/helper"
import { Button, Select } from "antd";
import { API_ENDPOINT, FEATURES, HAS_TERMINAL, PROJECT_NAME } from "../../../../Config";
import AdvertiseBanner from "./advertiseBanner";
import { LoadingCard } from "../../../../components/ReUseComponent";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Pagination } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";
import { get } from "../../../../services/api";
import { useAuth } from "../../../terminal/components/UseAuth";
import { setSelectSymbol, setTradeModal } from "../../../../store/slices/terminal";
import { useTerminalSymbols } from "../../../terminal/components/Common";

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
  if (type === "spot") return "col-lg-4 col-md-12 col-sm-12 col-12 mb-3";
  if (type === "future" || type === "next") return "col-lg-6 col-md-12 col-sm-12 col-12 mb-3";
  return "col-12 mb-3";
};

const Liverate = () => {
  const { token } = useAuth();
  const dispatch = useDispatch();
  const { HAS_GOLD_SILVER_TAB } = FEATURES;
  const [selectedCity, setSelectedCity] = useState(null);
  const [, setSliderData] = useState([]);
  const { contactDetails: cDetails } = useSelector((state) => state?.user);
  const refRate = useSelector((state) => state?.referenceRate.rates) ?? [];
  const mainProduct = (token ? useTerminalSymbols() : useSelector((state) => state?.liveRate.rates)) || [];
  const refDetails = useSelector((state) => state?.user.referenceDetails) ?? [];
  const cityDetails = useSelector((state) => state?.user.cityDetails) ?? [];

  const [active, setActive] = useState("gold");
  const refDetailsObject = useMemo(
    () => convertToObject(refDetails, "source"),
    [refDetails],
  );
  const prevMainProduct = usePreviousRate(mainProduct, "id");
  const prevRefRate = usePreviousRate(refRate, "symbol");
  const swiperRef = useRef(null);
  const getNoneClass = (...flags) => (flags.some(Boolean) ? "" : "d-none");

  // ===<>=== Start Filter functions ===<>===
  const filteredProducts = useMemo(() => {
    return (metalType) => {
      if (!mainProduct?.length) return [];
      return mainProduct?.filter((item) => {
        if (HAS_TERMINAL && (!token && !item.iv)) return false;
        if (HAS_GOLD_SILVER_TAB && item.src !== metalType) return false;
        if (FEATURES.HAS_CITY && selectedCity && item.ctid !== selectedCity)
          return false;
        return true;
      });
    };
  }, [mainProduct, active, selectedCity]);

  const getReferenceRateByType = (type, metalType) => {
    const allowedSymbols = HAS_GOLD_SILVER_TAB
      ? (TAB_WISE_SYMBOL_MAPPING[metalType]?.[type] ?? [])
      : (SYMBOL_GROUPS[type] ?? []);
    if (!allowedSymbols.length) return [];
    if (!refRate?.length) return [];
    const orderMap = Object.fromEntries(allowedSymbols.map((s, i) => [s, i]));

    return refRate
      ?.filter(
        (item) =>
          item.symbol === refDetailsObject?.[item.symbol]?.source &&
          allowedSymbols.includes(item.symbol),
      )
      ?.sort((a, b) => orderMap[a.symbol] - orderMap[b.symbol]);
  };

  useEffect(() => {
    setSelectedCity(cityDetails?.[0]?.id);
  }, [cityDetails]);
  // ===<>=== End Filter functions ===<>===

  const loadingSymbol = !mainProduct?.length;
  const loadingReference = !refRate?.length;
  const hideRate = cDetails?.isRate === false;
  const showBuy = getNoneClass(cDetails?.isBuy);
  const showSell = getNoneClass(cDetails?.isSell);
  const showHigh = getNoneClass(cDetails?.isHigh);
  const showLow = getNoneClass(cDetails?.isLow);
  const hideBuyLowTitle = getNoneClass(cDetails?.isLow, cDetails?.isBuy);
  const hideSellHighTitle = getNoneClass(cDetails?.isHigh, cDetails?.isSell);
  const hideHighLowTitle = getNoneClass(cDetails?.isHigh, cDetails?.isLow);

  const [showSymbolLoader, setShowSymbolLoader] = useState(true);


  const handleSymbolClick = (sym) => {
    if (token) {
      dispatch(setSelectSymbol(sym));
      dispatch(setTradeModal(true));
    }
  }

  const getSlider = async () => {
    try {
      const PAYLOAD = { user: PROJECT_NAME };
      const { data, isSuccess } = await get(API_ENDPOINT.GET_SLIDER, PAYLOAD);
      if (isSuccess && data.length > 0) {
        setSliderData(data);
      } else {
        setSliderData([]);
      }
    } catch (error) {
      console.log("error", error);
    }
  };

  useEffect(() => {
    if (FEATURES.HAS_SLIDER) getSlider();
  }, []);

  useEffect(() => {
    if (mainProduct?.length > 0) {
      setShowSymbolLoader(false);
      return;
    }
    const timer = setTimeout(() => {
      setShowSymbolLoader(false);
    }, 2000);
    return () => clearTimeout(timer);
  }, [mainProduct?.length]);

  // Swiper calculates autoHeight on initialization and slide changes, but the
  // live-rate content can change height later as data/loading state updates.
  useEffect(() => {
    const swiper = swiperRef.current;
    if (!swiper || swiper.destroyed) return;

    let frameId;
    const updateHeight = () => {
      cancelAnimationFrame(frameId);
      frameId = requestAnimationFrame(() => {
        if (!swiper.destroyed) swiper.updateAutoHeight(0);
      });
    };
    const observer = new ResizeObserver(updateHeight);

    swiper.slides.forEach((slide) => observer.observe(slide));
    updateHeight();

    return () => {
      observer.disconnect();
      cancelAnimationFrame(frameId);
    };
  }, [mainProduct, refRate, active, selectedCity, showSymbolLoader]);

  // MAIN PRODUCT RENDER (Premium Card Design instead of Table)
  // MAIN PRODUCT RENDER
  const renderMainProduct = (srcType) =>
    useMemo(() => {
      if (showSymbolLoader) return <LoadingCard height="28vh" />;
      const data = filteredProducts(srcType) ?? [];
      if (hideRate)
        return <h2 className="text-center text-white p-3">Live Rate not available</h2>;
      if (!data?.length)
        return <h2 className="text-center  text-white p-3">Symbol not available</h2>;

      return data?.map((item) => {
        // console.log(item,'rrrr')
        const { name, ask, bid, high, bp, sp, low, id } = item;
        const askClass = getBgClass(ask, prevMainProduct?.[id]?.ask);
        const bidClass = getBgClass(bid, prevMainProduct?.[id]?.bid);

        return (
          <div className="product-wraper product_design_box" key={id} onClick={() => handleSymbolClick(item)} style={{ cursor: token && 'pointer' }}>
            <table className="table-wrapper-product">
              <tbody>
                <tr>
                  <td className="w-1 product-name">
                    <span className="productname">{name}</span>
                  </td>
                  <td className={`w-2 ${hideBuyLowTitle}`}>
                    <div className={`productrate ${showBuy}`}>
                      <h3 className={`${bidClass}`}>{bid}</h3>
                    </div>

                    <div className={`rate-range ${showHigh }`}> {bp} </div>
                  </td>
                  <td className={`w-2 ${hideSellHighTitle}`}>
                    <div className={`productrate ${showSell}`}>
                      <h3 className={`${askClass}`}>{ask}</h3>
                    </div>
                    <div className={`rate-range ${showLow}`}> {sp}</div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        );
      });
    }, [filteredProducts, hideRate, showSymbolLoader]);

  // REFERENCE PRODUCT SPOT FUTURE NEXT RENDER (Premium Widget Design)
  const renderReferenceRate = useMemo(() => {
    return (type, metalType) => {
      if (type === "future" && loadingReference && HAS_GOLD_SILVER_TAB)
        return null;
      if (loadingReference)
        return (
          <div className={getColClass(type)}>
            <LoadingCard height="18vh" />
          </div>
        );
      if (!Object.keys(refDetailsObject || {}).length) return null;

      const data = getReferenceRateByType(type, metalType) ?? [];
      if (!data?.length) return null;

      return data.map((item) => {
        const { symbol, Bid, Ask, High, Low } = item;
        const name = refDetailsObject?.[symbol]?.name;
        const askClass = getBgClass(Ask, prevRefRate?.[symbol]?.Ask);
        const bidClass = getBgClass(Bid, prevRefRate?.[symbol]?.Bid);
        const col = getColClass(type);

        return (
          <div className={col} key={symbol}>
            <div className="premium-spot-card">
              <div className="spot-header-modern">
                <span>{name}</span>
                <span className="live-indicator"></span>
              </div>
              <div className="spot-body-modern">
                <div className="leftratee">
                  <div className="spot-side text-center">
                    <div className="spot-label">BUY</div>
                    <h5 className={`spot-price ${bidClass}`}>{Bid}</h5>
                  </div>
                  <div className="spot-side text-center">
                    <div className="spot-label">SELL</div>
                    <h5 className={`spot-price ${askClass}`}>{Ask}</h5>
                  </div>
                </div>
                <div className="rightratee">
                  <div className="HI_low spot-side text-center">
                    <div className="spot-range">H: {High}</div>
                    <div className="spot-range">L: {Low}</div>
                  </div>
                </div>
              </div>

            </div>
          </div>
        );
      });
    };
  }, [prevRefRate, refDetailsObject, HAS_GOLD_SILVER_TAB, loadingReference]);

  const renderMainProductHead = () => {
    if (loadingSymbol || hideRate) return null;
    return (
      <div className="table-header">
        <table className="table table-hover mb-0">
          <thead>
            <tr>
              <th className="w-1">PRODUCT</th>
              <th className={`w-2 ${hideBuyLowTitle}`}>
                <span className={`${showBuy}`}>BUY</span>
              </th>
              <th className={`w-2 ${hideSellHighTitle}`}>
                <span className={`${showSell}`}>SELL</span>
              </th>
            </tr>
          </thead>
        </table>
      </div>
    );
  };

  const handleTabClick = (metal) => {
    setActive(metal);
    swiperRef.current?.slideTo(metal === "gold" ? 0 : 1);
  };

  const handleSlideChange = (swiper) => {
    setActive(swiper.realIndex === 0 ? "gold" : "silver");
    requestAnimationFrame(() => {
      if (!swiper.destroyed) swiper.updateAutoHeight(0);
    });
  };

  const renderDataArray = [
    {
      key: "liverate_gold",
      metal: "gold",
      render: (
        <div className="slide-content premium-fade-in">
          <div className="row mb-2">{renderReferenceRate("spot", "gold")}</div>
          <div className="premium-products-container mb-4">
            {renderMainProductHead()}
            {renderMainProduct("gold")}
          </div>
          <div className="row mb-0">
            {renderReferenceRate("future", "gold")}
            {renderReferenceRate("next", "gold")}
          </div>
        </div>
      ),
    },
    {
      key: "liverate_silver",
      metal: "silver",
      render: (
        <div className="slide-content premium-fade-in">
          <div className="row mb-2">
            {renderReferenceRate("spot", "silver")}
          </div>
          <div className="premium-products-container mb-4">
            {renderMainProductHead()}
            {renderMainProduct("silver")}
          </div>
          <div className="row mb-4">
            {renderReferenceRate("future", "silver")}
            {renderReferenceRate("next", "silver")}
          </div>
        </div>
      ),
    },
  ];

  return (
    <div className="premium-liverate-wrapper">
      <AdvertiseBanner />

      <div className="premium-main-container container">
        {FEATURES.HAS_CITY && cityDetails?.length > 0 && (
          <div className="city-list text-end">
            <Select
              style={{ width: 180, textAlign: "left" }}
              onChange={(value) => setSelectedCity(value)}
              value={selectedCity}
              options={
                cityDetails?.map((city) => ({
                  label: city.name,
                  value: city.id,
                })) || []
              }
              styles={{ textAlign: "left" }}
            />
          </div>
        )}
        {HAS_GOLD_SILVER_TAB &&
          <div className="source-tab-cover">
            {
              PRODUCT_TAB.map((item) => {
                const tab = item.toLocaleLowerCase();
                return (
                  <Button
                    size="large"
                    onClick={() => handleTabClick(tab)}
                    className={`source-tab ${tab === active ? "active" : ""}`}
                    key={item}
                  >
                    {item}
                  </Button>
                );
              })}
          </div>}

        {/* Slider / Content Rendering */}
        <div className="premium-content-area">
          {HAS_GOLD_SILVER_TAB ? (
            <Swiper
              onSwiper={(swiper) => {
                swiperRef.current = swiper;
              }}
              onSlideChange={handleSlideChange}
              modules={[Navigation, Pagination]}
              spaceBetween={20}
              slidesPerView={1}
              initialSlide={0}
              className="mySwiper"
              autoHeight
            >
              {renderDataArray.map((item) => (
                <SwiperSlide key={item.key}>{item.render}</SwiperSlide>
              ))}
            </Swiper>
          ) : (
            renderDataArray.find((item) => item.metal === "gold")?.render
          )}
        </div>
      </div>
    </div>
  );
};

export default memo(Liverate)
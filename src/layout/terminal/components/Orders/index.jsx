import { Content } from 'antd/es/layout/layout'
import React, { memo, useContext, useEffect, useState, useMemo } from 'react'
import { BUY, responsiveDevice, SELL, THEME_COLOR, THEME_TEXT, themeConfig } from '../../Global';
import { FaChartLine, FaCoins, FaUnlock, FaWallet } from 'react-icons/fa';
import { CheckCircleOutlined, ClockCircleOutlined, CloseCircleOutlined, DeleteOutlined, DisconnectOutlined, EditOutlined, FilterOutlined, HistoryOutlined, PushpinOutlined, SafetyCertificateOutlined, ScissorOutlined, StopOutlined } from "@ant-design/icons";
import { Button, Card, Checkbox, Col, DatePicker, Empty, Popconfirm, Popover, Row, Select, Space, Spin, Table, Tabs, Tag, Tooltip, Typography } from 'antd';
import { useDispatch, useSelector } from 'react-redux';
import { setActionPosition, setEditOrderModal } from '../../../../store/slices/terminal';
import dayjs from 'dayjs';
import { NotificationApi } from '../../layout';
import { exportCSV, exportJSON, exportPDF, exportToExcel, fmtINR, useDraggableColumns } from '../Common';
import { deleteApi, get, put } from '../../../../services/api';
import { API_ENDPOINT, SIGNALR_EVENT_KEY, TERMINAL_FEATURE } from '../../../../Config';
import { FormatCurrencyINR, formatDateTime } from '../../../../components/ReUseComponent';
import UpdateOrderModal from '../../modals/UpdateOrder';
import { SignalRContaxt } from '../../../../services/signalR/connection';
import { FileExcelOutlined, FilePdfOutlined, FileTextOutlined, FileOutlined, } from "@ant-design/icons";
import './style.css'
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import { LuArrowLeftRight, LuTrendingUp } from 'react-icons/lu';
import ProfileInfo from '../ProfileInfo';
const { RangePicker } = DatePicker;
const { Text } = Typography;

const formatDate = (date) => {
  const d = new Date(date);
  const day = String(d.getDate()).padStart(2, "0");
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const year = d.getFullYear();

  return `${day}/${month}/${year}`;
};

const exportMenu = [
  {
    value: "excel",
    label: <><FileExcelOutlined /> EXCEL</>,
  },
  {
    value: "csv",
    label: <><FileTextOutlined style={{ color: "#1890ff" }} /> CSV</>,
  },
  {
    value: "pdf",
    label: <><FilePdfOutlined /> PDF</>,
  },
  // {
  //   value: "json",
  //   label: <><FileOutlined style={{ color: "#52c41a" }} /> JSON</>,
  // },
];


/**
 * Column filter options for different order tabs.
 * These control which columns are visible via the Filter popover.
 * Keys must match the keys used in initialColumns and getCommonColumns.
 */
const executedFilterOptions = [
  { label: 'Deal', value: 'deal' },
  { label: 'Time', value: 'time' },
  { label: 'Type', value: 'type' },
  { label: 'Symbol', value: 'symbol' },
  { label: 'Quantity', value: 'qty' },
  { label: 'Price', value: 'price' },
  { label: 'Total', value: 'total' },
];

const pAndLFilterOptions = [
  { label: 'Deal', value: 'deal' },
  { label: 'Ol Deal', value: 'oldDeal' },
  { label: 'Time', value: 'time' },
  { label: 'Update Time', value: 'editOrderTime' },
  { label: 'Symbol', value: 'symbol' },
  { label: 'Quantity', value: 'qty' },
  { label: 'Buy Rate', value: 'buyRate' },
  { label: 'Sell Rate', value: 'sellRate' },
  { label: 'P & L', value: 'pAndL' },
  { label: 'Total', value: 'total' },
];

const fixFilterOptions = [
  { label: 'Deal', value: 'deal' },
  { label: 'Symbol', value: 'symbol' },
  { label: 'Quantity', value: 'qty' },
  { label: 'Premium', value: 'premium' },
  { label: 'Time', value: 'time' },
];

const unFixFilterOptions = [
  { label: 'Deal', value: 'deal' },
  { label: 'Time', value: 'time' },
  { label: 'Type', value: 'type' },
  { label: 'Symbol', value: 'symbol' },
  { label: 'Quantity', value: 'qty' },
  { label: 'Price', value: 'price' },
  { label: 'Total', value: 'total' },
];

const unFixHistoryFilterOptions = [
  { label: 'Deal', value: 'deal' },
  { label: 'Time', value: 'time' },
  { label: 'Type', value: 'type' },
  { label: 'Symbol', value: 'symbol' },
  { label: 'Quantity', value: 'qty' },
  { label: 'Price', value: 'price' },
  { label: 'Total', value: 'total' },
];

const deliveredFilterOptions = [
  { label: 'Deal', value: 'deal' },
  { label: 'Time', value: 'time' },
  { label: 'Delivered Time', value: 'deliveryTime' },
  { label: 'Type', value: 'type' },
  { label: 'Symbol', value: 'symbol' },
  { label: 'Quantity', value: 'qty' },
  { label: 'Price', value: 'price' },
  { label: 'Total', value: 'total' },
];

/**
 * Tab type constants – used as activeKey and for mapping API orderType
 */
const executeTypes = "executed";
const pendingTypes = "pending";
const closeTypes = "close";
const deleteTypes = "delete";
const fixTypes = "fixCut";
const unFixTypes = "unFix";
const unFixHistoryTypes = "unFixHistory";
const pAndLTypes = "pandl";
const deliveredTypes = "delivered";

/**
 * Default visible columns for each tab.
 * Order of keys determines the default column sequence.
 * User preferences are saved/loaded from localStorage under "order_columns_filter"
 */
const initialColumns = {
  [executeTypes]: ["deal", "time", "type", "symbol", "qty", "price", "total"], //"EXECUTED ORDER"
  [pendingTypes]: ["deal", "time", "type", "symbol", "qty", "price", "total"], //"PENDING ORDER"
  [closeTypes]: ["deal", "time", "type", "symbol", "qty", "price", "total"], //"CLOSE ORDER"
  [deleteTypes]: ["deal", "time", "type", "symbol", "qty", "price", "total"], //"DELETE ORDER"
  [pAndLTypes]: ["deal", "oldDeal", "time", "editOrderTime", "symbol", "qty", "buyRate", "sellRate", "pAndL", "total"], //"P & L ORDER"
  [fixTypes]: ["deal", "time", "symbol", "qty", "premium",], //"FIX ORDER"
  [unFixTypes]: ["deal", "time", "type", "symbol", "qty", "price", "total"],  //"UNFIX ORDER"
  [unFixHistoryTypes]: ["deal", "time", "type", "symbol", "qty", "price", "total"], //"UNFIX HISTORY ORDER"
  [deliveredTypes]: ["deal", "time", "deliveryTime", "type", "symbol", "qty", "price", "total"], //"DELIVERED ORDER"
}


const Orders = () => {
  const { HAS_SQUARE_OFF, HAS_FIX, HAS_UN_FIX, HAS_UN_FIX_HISTORY, HAS_DELIVERED } = TERMINAL_FEATURE;
  const initalLoad = { order: false, updateOrder: false, pendingDelete: {} }
  const today = dayjs();
  const T = themeConfig();
  const dispatch = useDispatch();
  const signalRStatus = useSelector((state) => state.user.signalRStatus);
  const collapsed = useSelector((state) => state.terminal.collapsed);
  const [dateFrom, setDateFrom] = useState(today);
  const [dateTo, setDateTo] = useState(today);

  // Loading indicators
  const [loadState, setLoadState] = useState({ ...initalLoad })
  const [orderList, setOrderList] = useState([])
  const api = useContext(NotificationApi)
  const { mdDevice, smDevice } = responsiveDevice();

  const editOrderModal = useSelector(state => state.terminal.editOrderModal);
  const [pagination, setPagination] = useState({ current: 1, pageSize: 10 });
  const [activeOrderTab, setActiveOrderTab] = useState(executeTypes)
  const [selectedSymbol, setSelectedSymbol] = useState({})

  // Account balance / margin info shown in the stat cards
  const [balance, setBalance] = useState({ freeMargin: 0, balance: 0, usedMargin: 0, ...(HAS_SQUARE_OFF && { goldNet: 0, silverNet: 0, pAndL: 0 }) })
  const signalR = useContext(SignalRContaxt)
  const [exportType, setExportType] = useState("excel");

  // Controls which Filter popover is open (keyed by tab)
  const [openPopover, setOpenPopover] = useState({});

  // Disable future dates in DatePicker
  const disabledDate = (current) => current && current > today.endOf('day');

  // Search button is disabled when dates are invalid
  const isSearchDisabled = !dateFrom || !dateTo || dateFrom.isAfter(dateTo);

  // Clear button is disabled when dates are already set to today
  const isClearDisabled = dateFrom?.isSame(today, "day") && dateTo?.isSame(today, "day");


  /**
   * Load previously saved column visibility preferences from localStorage.
   * Merges saved preferences with the default initialColumns so that
   * newly added columns still appear.
   */
  const getInitialFilterKey = () => {
    try {
      const saved = localStorage.getItem("order_columns_filter");
      if (saved) {
        const parsed = JSON.parse(saved);
        const merged = { ...initialColumns };
        Object.keys(parsed).forEach((key) => {
          if (initialColumns[key]) {
            // Keep only columns that still exist in the current definition
            // and preserve their original order
            merged[key] = initialColumns[key].filter((col) => parsed[key].includes(col));
          }
        });
        return merged;
      }
    } catch (e) {
      console.log("filterKey parse error", e);
    }
    return { ...initialColumns };
  };
  const [filterKey, setFilterKey] = useState(getInitialFilterKey);

  /**
     * Called when user checks/unchecks columns in the Filter popover.
     * Saves the new visibility order to localStorage.
     */
  const handleFilterColumnsCheckbox = (checkedValues, key) => {
    const originalOrder = initialColumns[key] || [];
    // Preserve the original column order while filtering
    const sorted = originalOrder.filter(col => checkedValues.includes(col));

    const updated = { ...filterKey, [key]: sorted };
    setFilterKey(updated);

    try {
      localStorage.setItem("order_columns_filter", JSON.stringify(updated));
    } catch (e) {
      console.log("filterKey save error", e);
    }
  };

  /**
     * Subscribe to SignalR "CALL_ORDER" event.
     * When the server pushes an update we refresh the currently active tab.
     */
  useEffect(() => {
    if (!signalR || !signalRStatus) return

    signalR.on(SIGNALR_EVENT_KEY.CALL_ORDER, handleCallOrder)

    return () => {
      signalR.off(SIGNALR_EVENT_KEY.CALL_ORDER, handleCallOrder);
    }
  }, [signalRStatus, activeOrderTab])

  /**
   * Handler for real-time order updates.
   * Finds the currently active tab from the DOM and reloads its data.
   */
  const handleCallOrder = () => {
    const activeTab = document.querySelector(".terminal-order-tabs .ant-tabs-tab-active .ant-tabs-tab-btn");
    const tabType = activeTab?.id?.split("-").pop();
    if (tabType) {
      getOrder(tabType)
    }
  };

  /**
     * Helper to toggle loading flags.
     * Supports both simple boolean keys and nested id-based maps (e.g. pendingDelete[id])
     */
  const toggleLoad = (key, action, id = null) => {
    setLoadState((prev) => {
      if (id !== null) {
        return {
          ...prev, [key]: { ...(prev[key] || {}), [id]: action, },
        };
      }

      return { ...prev, [key]: action };
    });
  };
  /**
     * Stat cards shown above the order table.
     * Content changes depending on whether the P&L tab is active.
     */
  const statCards = [
    ...(activeOrderTab === pAndLTypes ? (HAS_SQUARE_OFF ? [
      { label: "Gold net volume", value: FormatCurrencyINR(balance?.goldNet), icon: <FaCoins />, color: "#D4AF37" },
      { label: "Silver net volume", value: FormatCurrencyINR(balance?.silverNet), icon: <FaUnlock />, color: "#A8A9AD" },
      { label: "Total P & L", value: FormatCurrencyINR(balance?.pAndL), icon: <FaUnlock />, color: balance?.pAndL > 0 ? "#16a34a" : balance?.pAndL < 0 ? SELL : T.textSec },
    ] : []) :
      [{ label: "Balance", value: FormatCurrencyINR(balance.balance, false), icon: <FaWallet />, color: THEME_COLOR },
      { label: "Used Margin", value: FormatCurrencyINR(balance.usedMargin, false), icon: <FaChartLine />, color: BUY },
      { label: "Free Margin", value: FormatCurrencyINR(balance.freeMargin, false), icon: <FaUnlock />, color: SELL },])
  ];

  /**
     * Builds Ant Design Table column definitions from a list of keys.
     * keys      → mapping of logical names to actual dataIndex fields
     * sequence  → ordered list of columns that should be rendered
     */
  const getCommonColumns = (keys, sequence = []) => {
    const {
      dealKey,
      oldDealKey,
      timeKey,
      editOrderTimeKey,
      deliveryTimeKey,
      typeKey,
      symbolKey,
      qtyKey,
      priceKey,
      buyRateKey,
      sellRateKey,
      pAndLKey,
      totalKey,
      premiumKey,
    } = keys;
    const columnDefs = {
      deal: {
        title: "Deal",
        dataIndex: dealKey,
        width: 80,
        sorter: (a, b) => b[dealKey] - a[dealKey],
        render: (v) => <Text className="deal-text">{v}</Text>,
      },

      oldDeal: {
        title: "Old Deal",
        dataIndex: oldDealKey,
        width: 150,
        sorter: (a, b) => b[oldDealKey] - a[oldDealKey],
        render: (v) => <Text className="deal-text">{v}</Text>,
      },

      time: {
        title: "Time",
        dataIndex: timeKey,
        width: 180,
        render: (v) => (
          <Text className="time-text">
            {formatDateTime(v)}
          </Text>
        ),
      },

      editOrderTime: {
        title: "Update Time",
        dataIndex: editOrderTimeKey,
        width: 180,
        render: (v) => (
          <Text className="time-text">
            {formatDateTime(v)}
          </Text>
        ),
      },

      deliveryTime: {
        title: "Delivery Time",
        dataIndex: deliveryTimeKey,
        width: 180,
        render: (v) => (
          <Text className="time-text">
            {formatDateTime(v)}
          </Text>
        ),
      },

      type: {
        title: "Type",
        dataIndex: typeKey,
        width: 130,
        filters: [
          { text: "Buy", value: "Buy" },
          { text: "Sell", value: "Sell" },
          { text: "Buy Limit", value: "BuyLimit" },
          { text: "Sell Limit", value: "SellLimit" },
        ],
        onFilter: (val, rec) => rec[typeKey] === val,
        render: (v) => {
          const isBuy = v?.toLowerCase().includes("buy");

          return (
            <Tag
              color={isBuy ? "success" : "error"}
              className="trade-tag"
            >
              {isBuy ? "▲" : "▼"} {v}
            </Tag>
          );
        },
      },

      symbol: {
        title: "Symbol",
        dataIndex: symbolKey,
        width: 200,
        render: (v) => (
          <Text className="symbol-text">{v}</Text>
        ),
      },

      qty: {
        title: "Qty",
        dataIndex: qtyKey,
        width: 120,
        align: "center",
        sorter: (a, b) => a[qtyKey] - b[qtyKey],
        render: (v) => (
          <Text className="qty-text">
            {FormatCurrencyINR(v, false)}
          </Text>
        ),
      },

      price: {
        title: "Price (₹)",
        width: 120,
        dataIndex: priceKey,
        sorter: (a, b) => a[priceKey] - b[priceKey],
        render: (v) => (
          <Text className="price-text">
            {FormatCurrencyINR(v)}
          </Text>
        ),
      },

      buyRate: {
        title: "Buy Rate",
        width: 120,
        dataIndex: buyRateKey,
        sorter: (a, b) => a[buyRateKey] - b[buyRateKey],
        render: (v) => (
          <Text className="price-text">
            {FormatCurrencyINR(v)}
          </Text>
        ),
      },

      sellRate: {
        title: "Sell Rate",
        width: 120,
        dataIndex: sellRateKey,
        sorter: (a, b) => a[sellRateKey] - b[sellRateKey],
        render: (v) => (
          <Text className="price-text">
            {FormatCurrencyINR(v)}
          </Text>
        ),
      },

      pAndL: {
        title: "P & L",
        width: 150,
        dataIndex: pAndLKey,
        sorter: (a, b) => a[pAndLKey] - b[pAndLKey],
        render: (v) => (
          <Text className="price-text">
            {FormatCurrencyINR(v)}
          </Text>
        ),
      },

      total: {
        width: 150,
        title: "Total (₹)",
        dataIndex: totalKey,
        sorter: (a, b) => a[totalKey] - b[totalKey],
        render: (v) => (
          <Text className="total-text">
            {FormatCurrencyINR(v)}
          </Text>
        ),
      },

      premium: {
        width: 150,
        title: "Premium (₹)",
        dataIndex: premiumKey,
        sorter: (a, b) => a[premiumKey] - b[premiumKey],
        render: (v) => (
          <Text className="total-text">
            {FormatCurrencyINR(v)}
          </Text>
        ),
      },
    };

    return sequence
      .filter((key) => key in columnDefs)
      .map((key) => columnDefs[key]);
  };

  // ---------- Column definitions for each tab ----------

  // Executed orders – optionally shows Square-Off action button
  const executeColums = useMemo(() => [...getCommonColumns({
    dealKey: "dealNo",
    timeKey: "orderTime",
    typeKey: "tradeTypeView",
    symbolKey: "symbolName",
    qtyKey: "volume",
    priceKey: "rate",
    totalKey: "total",
  }, filterKey[executeTypes]),
  ...(HAS_SQUARE_OFF ? [{
    title: "Action",
    key: "action",
    width: 140,
    render: (_, record) => (
      <Space size="middle">
        {/* Edit */}
        <Tooltip title="Square Off">
          <Button
            disabled={!record.isSquareOffOrder}
            type="text"
            icon={<LuArrowLeftRight style={{ fontSize: "18px" }} />}
            onClick={() => dispatch(setActionPosition({ open: true, modalType: "squareOff", symbol: record }))} />
        </Tooltip>
      </Space>
    ),
  }] : [])

  ], [filterKey[executeTypes]]);

  // Pending orders – Edit + Delete actions
  const pendingColumns = useMemo(() => [
    ...getCommonColumns({
      dealKey: "dealNo",
      timeKey: "orderTime",
      typeKey: "tradeTypeView",
      symbolKey: "symbolName",
      qtyKey: "volume",
      priceKey: "rate",
      totalKey: "total",
    }, filterKey[pendingTypes]),
    {
      title: "Action",
      key: "action",
      width: 140,
      render: (_, record) => (
        <Space size="middle">

          {/* Edit */}
          <Tooltip title="Edit">
            <Button
              type="text"
              icon={<EditOutlined />}
              onClick={() => {
                setSelectedSymbol(record);
                dispatch(setEditOrderModal(true));
              }}
            />
          </Tooltip>

          <Popconfirm
            title="Delete Order"
            description="Are you sure you want to delete this order?"
            okText="Yes"
            cancelText="No"
            onConfirm={() => handleDeletePendingOrder(record.id)}
            okButtonProps={{
              loading: loadState.pendingDelete[record.id],
              disabled: loadState.pendingDelete[record.id],
            }}
            cancelButtonProps={{
              disabled: loadState.pendingDelete[record.id],
            }}
          >
            {/* <Tooltip title="Delete"> */}
            <Button
              type="text"
              danger
              icon={<DeleteOutlined />}
              loading={loadState.pendingDelete[record.id]}
            />
            {/* </Tooltip> */}
          </Popconfirm>

        </Space>
      ),
    }
  ], [filterKey[pendingTypes]]);

  // Deleted orders – read only
  const deleteColumns = useMemo(() => getCommonColumns({
    dealKey: "dealNo",
    timeKey: "orderTime",
    typeKey: "tradeTypeView",
    symbolKey: "symbolName",
    qtyKey: "volume",
    priceKey: "rate",
    totalKey: "total",
  }, filterKey[deleteTypes]), [filterKey[deleteTypes]]);

  // Closed orders – read only
  const closeColumns = useMemo(() => getCommonColumns({
    dealKey: "dealNo",
    timeKey: "orderTime",
    typeKey: "tradeTypeView",
    symbolKey: "symbolName",
    qtyKey: "volume",
    priceKey: "rate",
    totalKey: "total",
  }, filterKey[closeTypes]), [filterKey[closeTypes]]);

  // P&L orders
  const pAndLColums = useMemo(() => [...getCommonColumns({
    dealKey: "dealNo",
    oldDealKey: "oldDealNo",
    timeKey: "orderTime",
    editOrderTimeKey: "editorderTime",
    symbolKey: "symbolName",
    qtyKey: "volume",
    buyRateKey: "buyRate",
    sellRateKey: "sellRate",
    pAndLKey: "pandL",
    totalKey: "total",
  }, filterKey[pAndLTypes]),

  ], [filterKey[pAndLTypes]]);

  // Fix (cut) orders – has Cut action
  const fixColumns = useMemo(() => [...getCommonColumns({
    dealKey: "dealNo",
    symbolKey: "symbolName",
    qtyKey: "volume",
    premiumKey: "premium",
    timeKey: "orderTime",
  }, filterKey[fixTypes]),
  {
    title: "Action",
    key: "action",
    width: 140,
    render: (_, record) => (
      <Space size="middle">

        {/* Edit */}
        <Tooltip title="Cut">
          <Button
            type="text"
            icon={<ScissorOutlined />}
            onClick={() => {
              dispatch(setActionPosition({ open: true, modalType: "fixCut", symbol: record }))
            }}
          />
        </Tooltip>
      </Space>
    ),
  }
  ], [filterKey[fixTypes]]);

  // UnFix orders – has Cut action
  const unFixColumns = useMemo(() => [...getCommonColumns({
    dealKey: "dealNo",
    timeKey: "orderTime",
    typeKey: "tradeTypeView",
    symbolKey: "symbolName",
    qtyKey: "volume",
    priceKey: "rate",
    totalKey: "total",
  }, filterKey[unFixTypes]),
  {
    title: "Action",
    key: "action",
    width: 140,
    render: (_, record) => (
      <Space size="middle">
        <Tooltip title="Cut">
          <Button
            type="text"
            icon={<ScissorOutlined />}
            onClick={() => {
              dispatch(setActionPosition({ open: true, modalType: "unFix", symbol: record }))
            }}
          />
        </Tooltip>
      </Space>
    ),
  }
  ], [filterKey[unFixTypes]]);

  // UnFix history – read only
  const unFixHistoryColums = useMemo(() => [...getCommonColumns({
    dealKey: "dealNo",
    timeKey: "orderTime",
    typeKey: "tradeTypeView",
    symbolKey: "symbolName",
    qtyKey: "volume",
    priceKey: "rate",
    totalKey: "total",
  }, filterKey[unFixHistoryTypes]),

  ], [filterKey[unFixHistoryTypes]]);

  // Delivered orders – read only
  const deliveredColums = useMemo(() => getCommonColumns({
    dealKey: "dealNo",
    timeKey: "orderTime",
    deliveryTimeKey: "deliveredOrderTime",
    typeKey: "tradeTypeView",
    symbolKey: "symbolName",
    qtyKey: "volume",
    priceKey: "rate",
    totalKey: "total",
  }, filterKey[deliveredTypes]), [filterKey[deliveredTypes]]);



  // ---------- Make columns draggable (reorderable) ----------
  // useDraggableColumns is a custom hook that returns reordered columns + DnD components

  const { draggableColumns: dragExecuteColumns, components: executeComponents } = useDraggableColumns(executeColums, "order_cols_executed");

  const { draggableColumns: dragPendingColumns, components: pendingComponents } = useDraggableColumns(pendingColumns, "order_cols_pending");

  const { draggableColumns: dragCloseColumns, components: closeComponents } = useDraggableColumns(closeColumns, "order_cols_close");

  const { draggableColumns: dragDeleteColumns, components: deleteComponents } = useDraggableColumns(deleteColumns, "order_cols_delete");

  const { draggableColumns: dragPAndLColumns, components: pAndLComponents } = useDraggableColumns(pAndLColums, "order_cols_pAndL");

  const { draggableColumns: dragFixColumns, components: fixComponents } = useDraggableColumns(fixColumns, "order_cols_fix");

  const { draggableColumns: dragUnFixColumns, components: unFixComponents } = useDraggableColumns(unFixColumns, "order_cols_unFix");

  const { draggableColumns: dragUnFixHistoryColumns, components: unFixHistoryComponents } = useDraggableColumns(unFixHistoryColums, "order_cols_unFixHistory");

  const { draggableColumns: dragDeliveredColumns, components: deliveredComponents } = useDraggableColumns(deliveredColums, "order_cols_delivered");

  // Reset pagination whenever the active tab changes
  useEffect(() => {
    setPagination({ current: 1, pageSize: 10 });
  }, [activeOrderTab])

  // Reset date range to today whenever the active tab changes
  useEffect(() => {
    setDateFrom(today);
    setDateTo(today);
  }, [activeOrderTab])

  /** Close the Update Order modal and clear selected record */
  const closeUpdateOrderModal = () => {
    dispatch(setEditOrderModal(false));
    setSelectedSymbol({});
  }

  /**
   * Fetch orders for a given tab type.
   * - Maps UI tab keys to API orderType values
   * - Parses margin / P&L data from res.message
   * - Filters executed vs pending based on tradeType for open orders
   */
  const getOrder = async (type) => {
    const orderType = { [executeTypes]: "open", [pendingTypes]: "open" }[type] || type;
    toggleLoad("order", true)
    try {
      const PAYLOAD = {
        orderType: orderType,
        fromDate: formatDate(dateFrom),
        toDate: formatDate(dateTo),
        searchData: ""
      };

      const res = await get(API_ENDPOINT.ORDER_LIST, PAYLOAD)
      if (Number(res.code) === 200) {
        const data = res.data || [];

        // Margin / balance information is returned as a JSON string in the message field
        const marginData = JSON.parse(res.message);

        // Update balance cards for tabs that show margin info
        if ([executeTypes, pendingTypes, pAndLTypes, fixTypes, unFixTypes].includes(type)) {
          setBalance({
            balance: marginData?.margin,
            usedMargin: marginData?.usedMargin,
            freeMargin: (marginData?.margin - marginData?.usedMargin),
            ...(HAS_SQUARE_OFF && { goldNet: marginData?.goldNetVolume, silverNet: marginData?.silverNetVolume, pAndL: marginData?.totalPandL })
          })
        }

        // For open orders we further split into Executed (tradeType 1/2) and Pending (3/4)
        if ([executeTypes, pendingTypes].includes(type)) {

          let dummyData = []
          for (let i = 0; i < data.length; i++) {
            const item = data[i]
            if (type === executeTypes && [1, 2].includes(item.tradeType)) {
              dummyData.push(item)
            } else if (type === pendingTypes && [3, 4].includes(item.tradeType)) {
              dummyData.push(item)
            }
          }
          setOrderList(dummyData)
        } else {
          setOrderList(data)

        }
      }
    } catch (error) {
      console.log('error', error)
    } finally {
      toggleLoad("order", false)

    }
  }
  // Initial load – show Executed orders
  useEffect(() => {
    getOrder(executeTypes)
  }, [])

  /** Reset date filters to today and reload data */
  const clearDateFilter = () => {
    setDateFrom(today);
    setDateTo(today);
    getOrder(activeOrderTab)
  };

  /**
   * Export currently visible columns of the active tab
   * to Excel / CSV / PDF depending on the selected exportType.
   */
  const handleExport = () => {
    if (!orderList?.length) {
      api.warning({
        title: "No data to export",
        description: "There are no order.",
        placement: "topRight"
      });
      return null
    }

    const visibleKeys = filterKey[activeOrderTab] || [];
    if (!visibleKeys.length) {
      api.warning({
        title: "No columns selected",
        description: "Please select at least one column from the filter to export.",
        placement: "topRight"
      });
      return null;
    }
    // Maps logical column keys → human-readable labels + actual data fields
    const keyToField = {
      deal: { label: "Deal No", field: "dealNo" },
      time: { label: "Date & Time", field: "orderTime" },
      type: { label: "Type", field: "tradeTypeView" },
      symbol: { label: "Symbol", field: "symbolName" },
      qty: { label: "Quantity", field: "volume" },
      price: { label: "Price", field: "rate" },
      total: { label: "Total", field: "total" },
    };

    // Build a clean array of objects that only contains the visible columns
    const filteredData = orderList?.map((row) => {
      const obj = {};
      visibleKeys.forEach((key) => {
        const mapping = keyToField[key];
        if (mapping) {
          if (exportType !== "pdf" && ["rate", "total"].includes(mapping.field)) {
            obj[mapping.label] = FormatCurrencyINR(row[mapping.field]);
          } else if (mapping.field === "orderTime") {
            obj[mapping.label] = formatDateTime(row[mapping.field]);
          } else {
            obj[mapping.label] = row[mapping.field];
          }
        }
      });
      return obj;
    });

    api.success({
      title: "Export Successful",
      description: `${orderList.length} records exported to ${exportType.toUpperCase()} file.`,
      placement: "bottomRight"
    });

    switch (exportType) {
      case "excel": exportToExcel(filteredData); break;
      case "csv": exportCSV(filteredData); break;
      case "pdf": exportPDF(filteredData); break;
      case "json": exportJSON(filteredData); break;
      default: break;
    }
  };

  /**
   * Update the limit price of a pending order
   */
  const handleUpdateOrder = async (OBJ) => {
    toggleLoad("updateOrder", true)
    try {
      const PAYLOAD = { id: OBJ.id, rate: OBJ.limitPrice };
      const res = await put(PAYLOAD, API_ENDPOINT.UPDATE_PENDING_ORDER);
      if (Number(res.code) === 200) {
        api.success({
          message: res.message || "Order Updated",
          description: `Limit price updated to ₹${fmtINR(OBJ.limitPrice)}`,
          placement: "topRight"
        });
        getOrder(activeOrderTab)
        closeUpdateOrderModal()
      } else {
        api.error({ message: res.message, placement: "topRight" });
      }
    } catch (error) {
      console.log('error', error)
    } finally {
      toggleLoad("updateOrder", false)
    }
  }

  /**
   * Delete a pending order
   */
  const handleDeletePendingOrder = async (id) => {
    toggleLoad("pendingDelete", true, id)
    try {
      const PAYLOAD = { id: id };
      const res = await deleteApi(PAYLOAD, API_ENDPOINT.DELETE_PENDING_ORDER);
      if (Number(res.code) === 200) {
        api.success({
          title: res.message || "Order Deleted",
          placement: "topRight"
        });
        // getOrder(activeOrderTab)
      } else {
        api.error({ title: res.message, placement: "topRight" });
      }
    } catch (error) {
      console.log('error', error)
    } finally {
      toggleLoad("pendingDelete", false, id)
    }
  }

  /**
     * Factory that creates a single tab configuration object for Ant Design Tabs.
     * Handles date filters, export controls, column filter popover and the Table itself.
     */
  const CommpnTab = ({ tabKey, tab, tabIcon, isSearch = false, isExport = true, rowKey = "id", columns, component, filterOption = [] }) => {
    return ({
      key: tabKey,
      label: (
        <Space>{tabIcon} {tab}</Space>
      ),
      children: (
        <>
          <div style={{ padding: "12px 16px", borderBottom: `1px solid ${T.border}`, background: T.bgCard }}>
            <Row gutter={[12, 12]} align="bottom" justify="space-between">

              {/* LEFT SIDE (Filters) */}
              {/* <Col xs={24} md={16} lg={24} xl={18}>
                {isSearch && <Row gutter={[12, 12]} align="bottom">
                  <Col xs={24} sm={12} md={13} lg={11} xl={10} xxl={6}>
                    <RangePicker
                      value={[dateFrom, dateTo]}
                      onChange={(dates) => {
                        if (dates) {
                          setDateFrom(dates[0]);
                          setDateTo(dates[1]);
                        } else {
                          setDateFrom(today);
                          setDateTo(today);
                        }
                      }}
                      format="DD/MM/YYYY"
                      disabledDate={disabledDate}
                      style={{ width: "100%" }}
                      allowClear
                    />
                  </Col>
                  <Col xs={24} sm={8} md={10} lg={8} xl={8} xxl={6}>
                    <Button
                      type="primary"
                      // block
                      onClick={() => getOrder(activeOrderTab)}
                      disabled={isSearchDisabled || loadState.order}
                      style={{ background: THEME_COLOR, border: "none", color: THEME_TEXT }}
                    >
                      Search
                    </Button>

                    <Button
                      // block
                      style={{ marginLeft: "8px" }}
                      onClick={clearDateFilter}
                      disabled={isClearDisabled}
                    >
                      Clear
                    </Button>
                  </Col>
                </Row>}
              </Col> */}
              {/* LEFT – Date range filters (only shown when isSearch=true) */}
              <Col xs={24} md={16} lg={24} xl={18}>
                {isSearch && <Row gutter={[12, 12]} align="bottom">
                  <Col xs={24} sm={8} md={7} lg={8} xl={8} xxl={4}>
                    <Text style={{ color: T.textSec, fontSize: 12, marginBottom: 4, display: "block" }}>
                      From Date
                    </Text>

                    <DatePicker
                      value={dateFrom}
                      onChange={setDateFrom}
                      format="DD/MM/YYYY"
                      disabledDate={disabledDate}
                      style={{ width: "100%" }}
                      placement="bottomLeft"        // or "topLeft" if needed
                      getPopupContainer={(trigger) => trigger.parentNode}  // Important!
                      classNames={{
                        popup: {
                          root: "custom-date-picker-dropdown",
                        },
                      }}
                    />
                  </Col>

                  <Col xs={24} sm={8} md={7} lg={8} xl={8} xxl={4}>
                    <Text style={{ color: T.textSec, fontSize: 12, marginBottom: 4, display: "block" }}>
                      To Date
                    </Text>
                    <DatePicker
                      value={dateTo}
                      onChange={setDateTo}
                      minDate={dateFrom || today}
                      format="DD/MM/YYYY"
                      disabledDate={disabledDate}
                      style={{ width: "100%" }}
                    />
                  </Col>

                  <Col xs={24} sm={8} md={10} lg={8} xl={8} xxl={6}>
                    <Button
                      type="primary"
                      // block
                      onClick={() => getOrder(activeOrderTab)}
                      disabled={isSearchDisabled || loadState.order}
                      style={{ background: THEME_COLOR, border: "none", color: THEME_TEXT }}
                    >
                      Search
                    </Button>

                    <Button
                      // block
                      style={{ marginLeft: "8px" }}
                      onClick={clearDateFilter}
                      disabled={isClearDisabled}
                    >
                      Clear
                    </Button>
                  </Col>
                </Row>}
              </Col>

              {/* RIGHT – Export controls + Column visibility filter */}
              <Col xs={24} sm={10} md={8} lg={24} xl={6} style={{ textAlign: "right" }}>
                <Space>
                  {isExport &&
                    <>
                      <Select
                        placeholder="Export"
                        style={{ width: 100, textAlign: "left" }}
                        onChange={(value) => setExportType(value)}
                        value={exportType}
                        options={exportMenu}
                        styles={{ textAlign: "left" }}
                      />
                      <Button onClick={handleExport} style={{ background: THEME_COLOR, border: "none", color: THEME_TEXT, fontWeight: 700 }}>
                        Apply
                      </Button>
                    </>
                  }
                  {/* FILTER DROPDOWN */}
                  {/* Column visibility popover */}
                  <Popover
                    content={<div className="w-100" onClick={(e) => e.stopPropagation()}>
                      <Checkbox.Group
                        onChange={(checkedValues) => handleFilterColumnsCheckbox(checkedValues, tabKey)}
                        value={filterKey[tabKey] || []}
                        className="w-full"
                      >
                        <Space direction="vertical" className="w-full pl-1">
                          {filterOption.map((option) => (
                            <Checkbox
                              key={option.value}
                              value={option.value}
                              className="text-[15px]"
                              style={{ margin: "4px 0" }}
                            >
                              {option.label}
                            </Checkbox>
                          ))}
                        </Space>
                      </Checkbox.Group>

                      {/* <div className="flex justify-between pt-3 border-t">
                        <Button onClick={handleReset} type="text" className="text-gray-600">
                          Reset
                        </Button>
                        <Button onClick={() => handleOK(key)} style={{ background: THEME_COLOR, border: "none", color: THEME_TEXT }}>
                          OK
                        </Button>
                      </div> */}
                    </div>}
                    trigger="click"
                    open={openPopover[tabKey]}
                    onOpenChange={(value) =>
                      setOpenPopover((prev) => ({
                        ...prev,
                        [tabKey]: value,
                      }))
                    }
                    placement="bottomRight"
                    overlayClassName="custom-order-popover"
                  >
                    <Button className="p-2 hover:bg-gray-100 rounded-lg transition-colors" style={{ marginLeft: "10px" }}>
                      <FilterOutlined />
                    </Button>
                  </Popover>
                </Space>
              </Col>
            </Row>
          </div>

          {/* Orders Table */}
          <Table
            className="custom-table-sorter"
            dataSource={orderList}
            rowKey={rowKey}
            columns={columns}
            size="small"
            scroll={{ x: 700 }}
            tableLayout="fixed"
            pagination={{
              ...pagination,
              total: orderList?.length,
              showSizeChanger: true,
              showQuickJumper: true,
              showTotal: t => `${t} records`,
            }}
            onChange={(pag) => {
              setPagination(pag);
            }}
            components={{
              ...component,
              header: {
                ...(component?.header || {}),
                cell: (props) => {
                  const DragCell = component?.header?.cell;
                  return DragCell ? (
                    <DragCell
                      {...props}
                      style={{
                        ...props.style,
                        background: THEME_COLOR,
                        color: THEME_TEXT,
                        fontSize: 12,
                        letterSpacing: 1,
                        padding: "10px 16px",
                        borderBottom: "none",
                      }}
                    />
                  ) : (
                    <th {...props} style={{ background: THEME_COLOR, color: THEME_TEXT }} />
                  );
                },
              },
            }}
            locale={{ emptyText: <Empty description={<Text style={{ color: T.textSec }}>No {tab?.toLowerCase()} orders found</Text>} style={{ margin: "40px 0" }} /> }}
          />
        </>
      ),
    })
  }

  /**
   * Build the final list of tabs.
   * Conditional tabs (Fix, UnFix, UnFix History, P&L, Delivered)
   * are included only when the corresponding feature flag is enabled.
   */
  const tabItems = [
    CommpnTab({ tabKey: executeTypes, tab: "Executed", tabIcon: <CheckCircleOutlined size={18} />, isExport: true, columns: dragExecuteColumns, component: executeComponents, filterOption: executedFilterOptions }),
    // CommpnTab({ tabKey: pendingTypes, tab: "Pending", tabIcon: <ClockCircleOutlined size={18} />, isExport: true, columns: dragPendingColumns, component: pendingComponents, filterOption: executedFilterOptions }),

    ...(HAS_FIX ?
      [CommpnTab({ tabKey: fixTypes, tab: "Fix", tabIcon: <PushpinOutlined size={18} />, isSearch: false, isExport: true, columns: dragFixColumns, component: fixComponents, filterOption: fixFilterOptions })]
      : []),

    ...(HAS_UN_FIX ?
      [CommpnTab({ tabKey: unFixTypes, tab: "Unfix", tabIcon: <DisconnectOutlined size={18} />, isSearch: false, isExport: true, columns: dragUnFixColumns, component: unFixComponents, filterOption: unFixFilterOptions })]
      : []),

    ...(HAS_UN_FIX_HISTORY ?
      [CommpnTab({ tabKey: unFixHistoryTypes, tab: "Unfix History", tabIcon: <HistoryOutlined size={18} />, isSearch: true, isExport: true, columns: dragUnFixHistoryColumns, component: unFixHistoryComponents, filterOption: unFixHistoryFilterOptions })]
      : []),

    CommpnTab({ tabKey: closeTypes, tab: "Closed", tabIcon: <CloseCircleOutlined size={18} />, isSearch: true, isExport: true, columns: dragCloseColumns, component: closeComponents, filterOption: executedFilterOptions }),
    CommpnTab({ tabKey: deleteTypes, tab: "Deleted", tabIcon: <DeleteOutlined size={18} />, isSearch: true, isExport: true, columns: dragDeleteColumns, component: deleteComponents, filterOption: executedFilterOptions }),

    ...(HAS_SQUARE_OFF ?
      [CommpnTab({ tabKey: pAndLTypes, tab: "P & L", tabIcon: <LuTrendingUp size={18} />, isSearch: false, isExport: true, columns: dragPAndLColumns, component: pAndLComponents, filterOption: pAndLFilterOptions })]
      : []),


    ...(HAS_DELIVERED ?
      [CommpnTab({ tabKey: deliveredTypes, tab: "Delivered", tabIcon: <SafetyCertificateOutlined size={18} />, isSearch: true, isExport: true, columns: dragDeliveredColumns, component: deliveredComponents, filterOption: deliveredFilterOptions })]
      : []),
  ];



  return (
    <div className='main-cover' style={{ background: T.bgMain, color: T.text, height: "auto" }}>
      {/* DnD context required for column reordering */}
      <div className="container">
        <DndProvider backend={HTML5Backend}>
          <Content style={{ padding: "16px 20px 24px", overflowY: "auto" }}>

            {/* Top statistics cards (Balance / Margin or Gold-Silver P&L) */}
            <div className="stat-container" style={{ width: mdDevice ? "100%" : "50%", boxShadow: T.shadow }}>
              {statCards.map((s, i) => (
                <div key={s.label} className="stat-item" style={{ flex: smDevice && "unset" }}>

                  {/* Divider */}
                  {i !== 0 && <div className="stat-divider" />}

                  {/* Label */}
                  <div className="stat-label">
                    <span className="stat-dot" style={{ background: s.color }} />{s.label}</div>

                  {/* Value */}
                  <div className="stat-value" style={{ color: s.color, fontSize: 20 }}><Tooltip title={s.value}>{s.value}</Tooltip></div>

                </div>
              ))}
            </div>


            {/* Main Order History card with tabs */}
            <Card
              style={{ background: T.bgCard, border: `1px solid ${T.border}`, borderRadius: 12, boxShadow: T.shadow }}
              styles={{ body: { padding: 0 } }}
              title={
                <Space>
                  <HistoryOutlined style={{ color: THEME_COLOR }} />
                  <Text style={{ color: T.text, fontWeight: 500 }}>Order History</Text>
                </Space>
              }
            >
              <Spin spinning={loadState.order}>
                <Tabs
                  className="terminal-order-tabs" // IMPORTANT: used by SignalR handler to detect active tab
                  activeKey={activeOrderTab}
                  onChange={(key) => { setActiveOrderTab(key), getOrder(key) }} items={tabItems}
                  style={{ padding: "0 16px", fontWeight: 600 }}
                  tabBarStyle={{ borderBottom: `1px solid ${T.border}`, marginBottom: 0 }}
                />
              </Spin>
            </Card>
          </Content>
        </DndProvider>
        <ProfileInfo />
      </div>
      {/* Modal for editing pending order limit price */}
      <UpdateOrderModal
        open={editOrderModal}
        order={selectedSymbol}
        onClose={closeUpdateOrderModal}
        onUpdate={handleUpdateOrder}
        loading={loadState.updateOrder}
      />
    </div>
  )
}

export default memo(Orders)
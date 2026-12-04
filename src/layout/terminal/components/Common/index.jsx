import { useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { shallowEqual, useSelector } from "react-redux";
import { convertToObject } from "../../../../utils/helper";
import { Navigate } from "react-router-dom";
import { ROUTE_PATH } from "../../../../Config";
import { FormatCurrencyINR } from "../../../../components/ReUseComponent";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { NotificationApi } from "../../layout";
import { THEME_COLOR, THEME_TEXT } from "../../Global";
import { useDrag, useDrop } from 'react-dnd';
import * as XLSX from "xlsx";
export const useClock = (date = false) => {
    const [t, setT] = useState(new Date());

    useEffect(() => {
        const i = setInterval(() => setT(new Date()), 1000);
        return () => clearInterval(i);
    }, []);

    return t;
}
export const getBgClassT = (current, previous) => {
  if (current > previous) return "t-h";
  if (current < previous) return "t-l";

  return "t-e";

};

export const fmtINR = (n) => typeof n === "number" ? n.toLocaleString("en-IN", { maximumFractionDigits: 2 }) : "--";

export const useTerminalSymbols = () => {
    const groupD = useSelector((state) => state.terminal.groupDetails);
    const clientDetails = useSelector((state) => state.user.contactDetails);
    const s = useSelector((state) => state.liveRate.rates);
    const groupDetails = useMemo(() => convertToObject(groupD, "symbolId"), [groupD])

  const calculate = (group, item, src) => {
    const bid = Number(item?.bid);
    const ask = Number(item?.ask);
    const high = Number(item?.high);
    const low = Number(item?.low);
    const buyPremium = Number(group?.buyPremium || 0);
    const sellPremium = Number(group?.sellPremium || 0);
    const buyPremiumMetal = Number(group?.[`buyPremium${src}`] || 0);
    const sellPremiumMetal = Number(group?.[`sellPremium${src}`] || 0);

    const totalBuy = buyPremium + buyPremiumMetal;
    const totalSell = sellPremium + sellPremiumMetal;
    const bidRate = item.bid === "--" ? "--" : ((bid || 0) + totalBuy);
    const askRate = item.ask === "--" ? "--" : ((ask || 0) + totalSell);
    const highRate = !clientDetails?.isHigh || item.high === "--" ? "--" : ((high || 0) + totalSell);
    const lowRate = !clientDetails?.isLow || item.low === "--" ? "--" : ((low || 0) + totalSell);

    const sp = item?.sp === "--" ? "--" : Number(item?.sp || 0) + totalSell;
    const bp = item?.bp === "--" ? "--" : Number(item?.bp || 0) + totalBuy;

    return { ...item, bid: bidRate, sp, bp, ask: askRate, high: highRate, low: lowRate, groupId: group?.groupId, oneClick: group?.oneClick, inTotal: group.inTotal, step: group?.step };
  }
    const symbols = useMemo(() => {
        if (!s || !groupDetails) return [];
        const result = [];
        for (let i = 0; i < s.length; i++) {
            const item = s[i];
            const group = groupDetails[item.id];
            const itemSrc = item?.src ? item.src.charAt(0).toUpperCase() + item.src.slice(1) : "";
            if (group && item.it) {
                const calculateItem = calculate(group, item, itemSrc)
                result.push(calculateItem);
            }
        }
        return result;
    }, [s, groupDetails]);

    return symbols
}

// export const useAuth = () => {
//     const [token, setToken] = useState(localStorage.getItem("token"));
//     const [loginResponse, setLoginResponse] = useState(JSON.parse(localStorage.getItem("loginResponse")));

//     useEffect(() => {
//         const syncToken = () => setToken(localStorage.getItem("token"));
//         const syncLoginResponse = () => setLoginResponse(localStorage.getItem("loginResponse"));


//         window.addEventListener("storage", syncToken);
//         window.addEventListener("storage", syncLoginResponse);
//         return () => {
//             window.removeEventListener("storage", syncToken)
//             window.removeEventListener("storage", syncLoginResponse)
//         };
//     }, []);

//     return { token, loginResponse, setToken };
// };

 const formatDateTime = (date) => {
    const d = new Date(date);
    return d.toLocaleString("en-IN");
  };

export const exportCSV = (filteredData) => {
  if (!filteredData.length) return;

  // ✅ Headers aur rows filteredData se hi aayenge
  const headers = Object.keys(filteredData[0]);
  const rows = filteredData.map(item => Object.values(item));

  const csvContent = [headers, ...rows]
    .map(row =>
      row.map(val => `"${String(val ?? "").replace(/"/g, '""')}"`).join(",")
    )
    .join("\n");

  const blob = new Blob(["\uFEFF" + csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "orders.csv";
  link.click();
};

export const exportJSON = (filteredData) => {
  if (!filteredData.length) return;

  // ✅ filteredData directly export karo
  const dataStr = JSON.stringify(filteredData, null, 2);
  const blob = new Blob([dataStr], { type: "application/json" });

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "orders.json";
  link.click();
};

  export const exportToExcel = (exportData) => {

    const worksheet = XLSX.utils.json_to_sheet(exportData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Executed Orders");

    // Auto-adjust column width
    const colWidths = [
      { wch: 6 }, { wch: 10 }, { wch: 20 }, { wch: 10 },
      { wch: 25 }, { wch: 10 }, { wch: 15 }, { wch: 18 }
    ];
    worksheet['!cols'] = colWidths;

    XLSX.writeFile(workbook, `Orders.xlsx`);
  };

// export const exportJSON = (orderList) => {
//     const jsonD = orderList.map(item => ({
//         dealNo: item.dealNo,
//         dateTime: formatDateTime(item.orderTime),
//         tradeType: item.tradeTypeView,
//         symbolName: item.symbolName,
//         quantity: item.volume,
//         price: item.rate,
//         total: item.total
//     }));
//     const dataStr = JSON.stringify(jsonD, null, 2);
//     const blob = new Blob([dataStr], { type: "application/json" });

//     const url = URL.createObjectURL(blob);
//     const link = document.createElement("a");
//     link.href = url;
//     link.download = "orders.json";
//     link.click();
// };

// export const exportPDF = (orderList) => {
//     const header = ["Deal", "Time", "Type", "Symbol", "Qty", "Price", "Total"]
    
//     const tableData = orderList.map(item => [
//         item.dealNo,
//         item.orderTime,
//         item.tradeTypeView,
//         item.symbolName,
//         item.volume,
//         item.rate,
//         item.total
//     ]);
//     const doc = new jsPDF();

//     autoTable(doc, {
//         head: [header],
//         body: tableData,

//         headStyles: {
//             fillColor: THEME_COLOR,
//             textColor: THEME_TEXT,
//             fontStyle: "bold",
//         },
//     });

//     doc.save("orders.pdf");
// };

export const exportPDF = (filteredData) => {
  if (!filteredData.length) return;

  // ✅ Headers aur rows filteredData se hi aayenge
  const headers = Object.keys(filteredData[0]);
  const rows = filteredData.map(item => Object.values(item));

  const doc = new jsPDF();

  autoTable(doc, {
    head: [headers],
    body: rows,
    headStyles: {
      fillColor: THEME_COLOR,
      textColor: THEME_TEXT,
      fontStyle: "bold",
    },
  });

  doc.save("orders.pdf");
};


// ===> start dragable table columns <===
export function DraggableHeaderCell({ index, moveColumn, children, ...props }) {
   const TYPE = 'COLUMN';
  const ref = useRef(null);

  const [, drop] = useDrop({
    accept: 'COLUMN',
    hover(item) {
      if (item.index === index) return;
      moveColumn(item.index, index);
      item.index = index;
    },
  });

  const [{ isDragging }, drag] = useDrag({
    type: TYPE,
    item: { index },
    collect: (monitor) => ({ isDragging: monitor.isDragging() }),
  });

  drag(drop(ref));

  return (
    <th
      {...props}
      ref={ref}
      style={{
        ...props.style,
        cursor: 'move',
        opacity: isDragging ? 0.4 : 1,
        userSelect: 'none',
      }}
    >
      {children}
    </th>
  );
}

// export function useDraggableColumns(initialColumns, storageKey) {
  
//   // localStorage se saved order load karo
//   const getSavedColumns = () => {
//     try {
//       const saved = localStorage.getItem(storageKey);
//       if (!saved) return initialColumns;

//       const savedOrder = JSON.parse(saved); // ["deal", "symbol", "qty", ...]

//       // savedOrder ke hisaab se initialColumns ko reorder karo
//       const colMap = {};
//       initialColumns.forEach((col) => {
//         const key = col.key || col.dataIndex;
//         colMap[key] = col;
//       });

//       const reordered = savedOrder
//         .map((key) => colMap[key])
//         .filter(Boolean);

//       // Agar koi naya column add hua ho jo saved order mein nahi hai
//       const savedKeys = new Set(savedOrder);
//       const newCols = initialColumns.filter(
//         (col) => !savedKeys.has(col.key || col.dataIndex)
//       );

//       return [...reordered, ...newCols];
//     } catch {
//       return initialColumns;
//     }
//   };

//   const [columns, setColumns] = useState(getSavedColumns);

//   const moveColumn = useCallback((from, to) => {
//     setColumns((prev) => {
//       const updated = [...prev];
//       const [moved] = updated.splice(from, 1);
//       updated.splice(to, 0, moved);

//       // localStorage mein save karo
//       const order = updated.map((col) => col.key || col.dataIndex);
//       localStorage.setItem(storageKey, JSON.stringify(order));

//       return updated;
//     });
//   }, [storageKey]);

//   const components = {
//     header: {
//       cell: (props) => (
//         <DraggableHeaderCell {...props} moveColumn={moveColumn} />
//       ),
//     },
//   };

//   const draggableColumns = columns.map((col, index) => ({
//     ...col,
//     onHeaderCell: () => ({ index }),
//   }));

//   const resetColumns = () => {
//     localStorage.removeItem(storageKey);
//     setColumns(initialColumns);
//   };

//   return { draggableColumns, components, resetColumns };
// }



// export function useDraggableColumns(initialColumns, storageKey) {
  
//   const getSavedColumns = (cols) => {
//     try {
//       const saved = localStorage.getItem(storageKey);
//       if (!saved) return cols;

//       const savedOrder = JSON.parse(saved);

//       const colMap = {};
//       cols.forEach((col) => {
//         const key = col.key || col.dataIndex;
//         colMap[key] = col;
//       });

//       const reordered = savedOrder
//         .map((key) => colMap[key])
//         .filter(Boolean);

//       const savedKeys = new Set(savedOrder);
//       const newCols = cols.filter(
//         (col) => !savedKeys.has(col.key || col.dataIndex)
//       );

//       return [...reordered, ...newCols];
//     } catch {
//       return cols;
//     }
//   };

//   const [columns, setColumns] = useState(() => getSavedColumns(initialColumns));

//   useEffect(() => {
//     setColumns((prev) => {
//       const currentOrder = prev.map((col) => col.key || col.dataIndex);

//       const newColMap = {};
//       initialColumns.forEach((col) => {
//         const key = col.key || col.dataIndex;
//         newColMap[key] = col;
//       });

      
//       const filtered = currentOrder
//         .filter((key) => newColMap[key]) 
//         .map((key) => newColMap[key]); 

//       const existingKeys = new Set(currentOrder);
//       const brandNewCols = initialColumns.filter(
//         (col) => !existingKeys.has(col.key || col.dataIndex)
//       );

//       return [...filtered, ...brandNewCols];
//     });
//   }, [initialColumns]); 

//   const moveColumn = useCallback((from, to) => {
//     setColumns((prev) => {
//       const updated = [...prev];
//       const [moved] = updated.splice(from, 1);
//       updated.splice(to, 0, moved);

//       const order = updated.map((col) => col.key || col.dataIndex);
//       localStorage.setItem(storageKey, JSON.stringify(order));

//       return updated;
//     });
//   }, [storageKey]);

//   const components = {
//     header: {
//       cell: (props) => (
//         <DraggableHeaderCell {...props} moveColumn={moveColumn} />
//       ),
//     },
//   };

//   const draggableColumns = columns.map((col, index) => ({
//     ...col,
//     onHeaderCell: () => ({ index }),
//   }));

//   const resetColumns = () => {
//     localStorage.removeItem(storageKey);
//     setColumns(initialColumns);
//   };

//   return { draggableColumns, components, resetColumns };
// }

export function useDraggableColumns(initialColumns, storageKey) {

 
  const getSavedColumns = (cols) => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (!saved) return cols;
      const savedOrder = JSON.parse(saved);
      const colMap = {};
      cols.forEach((col) => {
        const key = col.key || col.dataIndex;
        colMap[key] = col;
      });
      const reordered = savedOrder.map((key) => colMap[key]).filter(Boolean);
      const savedKeys = new Set(savedOrder);
      const newCols = cols.filter((col) => !savedKeys.has(col.key || col.dataIndex));
      return [...reordered, ...newCols];
    } catch {
      return cols;
    }
  };
  const [columns, setColumns] = useState(() => getSavedColumns(initialColumns));

  useEffect(() => {
    // localStorage mein saved order check karo
    try {
      const saved = localStorage.getItem(storageKey);
      
      if (saved) {
        // Saved order hai — uske hisaab se naye columns ko reorder karo
        const savedOrder = JSON.parse(saved);
        
        const colMap = {};
        initialColumns.forEach((col) => {
          const key = col.key || col.dataIndex;
          colMap[key] = col;
        });

        // Sirf woh keys rakho jo ab bhi initialColumns mein hain (saved order maintain karo)
        const reordered = savedOrder
          .filter((key) => colMap[key])   // ← sirf existing columns
          .map((key) => colMap[key]);

        // Naye columns jo savedOrder mein nahi hain
        const savedKeys = new Set(savedOrder);
        const brandNewCols = initialColumns.filter(
          (col) => !savedKeys.has(col.key || col.dataIndex)
        );

        setColumns([...reordered, ...brandNewCols]);
      } else {
        // Koi saved order nahi — directly initialColumns use karo
        setColumns(initialColumns);  // ← seedha set karo, merge mat karo
      }
    } catch {
      setColumns(initialColumns);
    }
  }, [initialColumns, storageKey]); 

  const moveColumn = useCallback((from, to) => {
    setColumns((prev) => {
      const updated = [...prev];
      const [moved] = updated.splice(from, 1);
      updated.splice(to, 0, moved);
      const order = updated.map((col) => col.key || col.dataIndex);
      localStorage.setItem(storageKey, JSON.stringify(order));
      return updated;
    });
  }, [storageKey]);

  const components = {
    header: {
      cell: (props) => (
        <DraggableHeaderCell {...props} moveColumn={moveColumn} />
      ),
    },
  };

  const draggableColumns = columns.map((col, index) => ({
    ...col,
    onHeaderCell: () => ({ index }),
  }));

  const resetColumns = () => {
    localStorage.removeItem(storageKey);
    setColumns(initialColumns);
  };

  return { draggableColumns, components, resetColumns };
}


// export function useDraggableColumns(initialColumns, storageKey) {

  
//   const getDragOrder = () => {
//     try {
//       const saved = localStorage.getItem(storageKey);
//       if (!saved) return null;
//       return JSON.parse(saved);
//     } catch {
//       return null;
//     }
//   };

//   // initialColumns ko dragOrder ke hisaab se sort karo
//   const getSortedColumns = (cols) => {
//     const dragOrder = getDragOrder();
//     if (!dragOrder) return cols;

//     const colMap = {};
//     cols.forEach((col) => {
//       const key = col.key || col.dataIndex;
//       colMap[key] = col;
//     });

//     // dragOrder mein jo hain unhe pehle rakho (order maintain)
//     const reordered = dragOrder
//       .filter((key) => colMap[key])
//       .map((key) => colMap[key]);

//     // Jo dragOrder mein nahi hain (naye columns) unhe original position pe insert karo
//     const dragKeys = new Set(dragOrder);
//     const allKeys = initialColumns.map(c => c.key || c.dataIndex); // original order reference

//     cols.forEach((col) => {
//       const key = col.key || col.dataIndex;
//       if (!dragKeys.has(key)) {
//         // Original index dhundo
//         const originalIndex = allKeys.indexOf(key);
//         const insertAt = Math.min(originalIndex, reordered.length);
//         reordered.splice(insertAt, 0, col);
//       }
//     });

//     return reordered;
//   };

//   const [columns, setColumns] = useState(() => getSortedColumns(initialColumns));

//   // initialColumns change hone pe (filter change) re-sort karo
//   useEffect(() => {
//     setColumns(getSortedColumns(initialColumns));
//   }, [initialColumns]);

//   const moveColumn = useCallback((from, to) => {
//     setColumns((prev) => {
//       const updated = [...prev];
//       const [moved] = updated.splice(from, 1);
//       updated.splice(to, 0, moved);

//       // Sirf drag order save karo
//       const order = updated.map((col) => col.key || col.dataIndex);
//       console.log('order', order)
//       localStorage.setItem(storageKey, JSON.stringify(order));

//       return updated;
//     });
//   }, [storageKey]);

//   const components = {
//     header: {
//       cell: (props) => (
//         <DraggableHeaderCell {...props} moveColumn={moveColumn} />
//       ),
//     },
//   };

//   const draggableColumns = columns.map((col, index) => ({
//     ...col,
//     onHeaderCell: () => ({ index }),
//   }));

//   const resetColumns = () => {
//     localStorage.removeItem(storageKey);
//     setColumns(initialColumns);
//   };

//   return { draggableColumns, components, resetColumns };
// }


// export function useDraggableColumns(initialColumns, storageKey) {

//   // Original order ref mein store karo — yeh kabhi change nahi hoga
//   const originalOrderRef = useRef(initialColumns.map(c => c.key || c.dataIndex));

//   const getSortedColumns = (cols) => {
//     try {
//       const saved = localStorage.getItem(storageKey);
//       if (!saved) return cols;
      
//       const dragOrder = JSON.parse(saved);

//       // Current visible columns ki map banao
//       const colMap = {};
//       cols.forEach((col) => {
//         const key = col.key || col.dataIndex;
//         colMap[key] = col;
//       });

//       // Result array — original order se banao
//       const result = [];
//       const placedKeys = new Set();

//       // Original order ke hisaab se positions fix karo
//       originalOrderRef.current.forEach((origKey) => {
//         if (!colMap[origKey]) return; // column visible nahi hai — skip

//         // Is column ko drag order mein kahan rakhna hai?
//         const dragIndex = dragOrder.indexOf(origKey);
        
//         result.push({
//           key: origKey,
//           dragIndex: dragIndex === -1 ? 999 : dragIndex, // drag nahi kiya to original position
//           col: colMap[origKey]
//         });
//         placedKeys.add(origKey);
//       });

//       // Drag order ke hisaab se sort karo
//       result.sort((a, b) => a.dragIndex - b.dragIndex);

//       return result.map(r => r.col);
//     } catch {
//       return cols;
//     }
//   };

//   const [columns, setColumns] = useState(() => getSortedColumns(initialColumns));

//   useEffect(() => {
//     // Original order update karo sirf jab naye columns aayein
//     const newKeys = initialColumns.map(c => c.key || c.dataIndex);
//     const prevKeys = originalOrderRef.current;
    
//     // Naye columns jo pehle nahi the unhe original order mein add karo
//     newKeys.forEach((key) => {
//       if (!prevKeys.includes(key)) {
//         prevKeys.push(key);
//       }
//     });

//     setColumns(getSortedColumns(initialColumns));
//   }, [initialColumns]);

//   const moveColumn = useCallback((from, to) => {
//     setColumns((prev) => {
//       const updated = [...prev];
//       const [moved] = updated.splice(from, 1);
//       updated.splice(to, 0, moved);

//       const order = updated.map((col) => col.key || col.dataIndex);
//       localStorage.setItem(storageKey, JSON.stringify(order));

//       return updated;
//     });
//   }, [storageKey]);

//   const components = {
//     header: {
//       cell: (props) => (
//         <DraggableHeaderCell {...props} moveColumn={moveColumn} />
//       ),
//     },
//   };

//   const draggableColumns = columns.map((col, index) => ({
//     ...col,
//     onHeaderCell: () => ({ index }),
//   }));

//   const resetColumns = () => {
//     localStorage.removeItem(storageKey);
//     setColumns(initialColumns);
//   };

//   return { draggableColumns, components, resetColumns };
// }
// ===> end dragable table columns <===
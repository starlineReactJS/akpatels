
import { Button, Empty, Skeleton, Spin } from "antd";
import { LoadingOutlined } from '@ant-design/icons';
import { useEffect, useRef, useState } from "react";
import './style.css'


import { FEATURES, localStorageKey, ROUTE_PATH } from "../../Config";

export const EmptyRecord = ({ title = "No data found", style }) => {
  return (
    <div className="text-center">  <Empty
      image={Empty.PRESENTED_IMAGE_SIMPLE}
      description={<span style={style}>{title}</span>}
    /> </div>)
}

export const CommonButton = ({ disabled = false, className = "", value, loading, type = "button", loadIconColor = "#fff", style, onClick, icon = "", ...rest }) => {
  return (
    <Button
      {...rest}
      disabled={disabled || loading}
      htmlType={type}
      style={{
        opacity: loading || disabled ? "0.7" : "1",
        cursor: loading || disabled ? "no-drop" : "pointer",
        color: disabled && "#fff",
        ...style,
      }}
      className={`common-btn ${className}`}
      onClick={onClick}
    >
      {!loading && icon} {disabled ? value : loading ? <Spin indicator={<LoadingOutlined style={{ fontSize: 20, color: loadIconColor }} spin />} /> : value}
    </Button>
  );
};

export const PageTitle = ({ title }) => {
  return (
    <div className="col-md-12">
      <div className="header">
        <div className="page-title">{title}</div>
      </div>
    </div>
  )
}

export const LoadingCard = ({ height = "35vh" }) => {
  return <Skeleton.Input active block style={{ width: "100%", height: height, borderRadius: 8 }} />
}

export const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
export const isValidPAN = (pan) => /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(pan);
export const isValidMobile = (pan) => /^[6-9]\d{9}$/.test(pan);


export const FormatCurrencyINRTerminal = (amount, showSymbol = true) => {
  if (amount === "--") return amount;
  if (!amount) return `₹0`;
  const formatted = new Intl.NumberFormat("en-IN").format(amount);

  return showSymbol ? `₹${formatted}` : formatted;
};
// export const FormatCurrencyINR = (amount, showSymbol = true) => {
//   if (amount === "--") return amount;
//   if (!amount) return `₹0`;
//   const hasDecimal = Number(amount) % 1 !== 0;

//   const formatted = new Intl.NumberFormat("en-IN", {
//     minimumFractionDigits: hasDecimal ? 2 : 0,
//     maximumFractionDigits: hasDecimal ? 2 : 0,
//   }).format(amount);

//   return showSymbol ? `₹${formatted}` : formatted;
// };
// export const FormatCurrencyINR = (amount, showSymbol = true) => {
//   if (amount === "--") return amount;
//   if (amount === null || amount === undefined || amount === "") {
//     return showSymbol ? "0" : "0";
//   }

//   const amountString = String(amount);
//   const decimalPart = amountString.split(".")[1];

//   const decimalDigits = decimalPart ? decimalPart.length : 0;

//   const formatted = new Intl.NumberFormat("en-IN", {
//     minimumFractionDigits: decimalDigits,
//     maximumFractionDigits: decimalDigits,
//   }).format(Number(amount));

//   return showSymbol ? `₹${formatted}` : formatted;
// };

export const FormatCurrencyINR = (amount, showSymbol = true) => {
  if (amount === "--") return amount;

  if (amount === null || amount === undefined || amount === "") {
    return showSymbol ? "₹0" : "0";
  }

  const amountString = String(amount);

  const decimalPart = amountString.split(".")[1];
  const decimalDigits = decimalPart ? decimalPart.length : 0;

  const formatted = new Intl.NumberFormat("en-IN", {
    minimumFractionDigits: decimalDigits,
    maximumFractionDigits: decimalDigits,
  }).format(Number(amountString));

  return showSymbol ? `₹${formatted}` : formatted;
};
export const isOtr_ForceLogin_Done = () => {

  if (FEATURES.HAS_FORCE_LOGIN) return localStorage.getItem("force_login");

  return localStorage.getItem("otr_done") === "true"

};

export const handleForceLogout = () => {
  localStorage.removeItem(localStorageKey.FORCE_LOGIN)
  window.location.reload()
}
export const maskMobile = (mobile) => {
  const mask = mobile.replace(/(\d{2})\d{6}(\d{2})/, "$1******$2");;
  return <p className="otp-info">
    OTP sent to <b>+91 {mask}</b>
  </p>
};

export const truncateText = (text, maxLength = 20) => {
  const truncated = text?.length > maxLength ? text?.slice(0, maxLength) + "..." : text;
  return truncated;
};


export const OTPInput = ({
  length = 4,
  inputMode = "alphanumeric",
  onChangeOTP,
  error,
  style,
  errorClass = "",
  otpGap = 15,
}) => {
  const [otp, setOtp] = useState(Array(length).fill(""));
  const inputsRef = useRef([]);

  // ==============================
  // Character Validation (Single)
  // ==============================
  const validateChar = (value) => {
    if (!value) return "";

    const char = value.slice(-1);

    if (inputMode === "numeric") {
      return /[0-9]/.test(char) ? char : "";
    }

    if (inputMode === "alphabet") {
      return /[a-zA-Z]/.test(char) ? char : "";
    }

    return /[a-zA-Z0-9]/.test(char) ? char : "";
  };

  // ==============================
  // Validate Full String (Paste)
  // ==============================
  const validateString = (value) => {
    if (inputMode === "numeric") {
      return value.replace(/[^0-9]/g, "");
    }

    if (inputMode === "alphabet") {
      return value.replace(/[^a-zA-Z]/g, "");
    }

    return value.replace(/[^a-zA-Z0-9]/g, "");
  };

  // ==============================
  // Per Box Error Check
  // ==============================
  const isBoxError = (index) => {
    if (!error) return false;
    return otp[index] === "";
  };

  // ==============================
  // Handle Change
  // ==============================
  const handleChange = (e, index) => {
    const validatedValue = validateChar(e.target.value);

    const newOtp = [...otp];
    newOtp[index] = validatedValue;
    setOtp(newOtp);

    onChangeOTP?.(newOtp.join(""));

    // Move focus forward
    if (validatedValue && index < length - 1) {
      inputsRef.current[index + 1]?.focus();
    }
  };

  // ==============================
  // Handle Paste
  // ==============================
  const handlePaste = (e) => {
    e.preventDefault();

    const pastedData = e.clipboardData.getData("text");
    const validatedData = validateString(pastedData).slice(0, length);

    if (!validatedData) return;

    const newOtp = validatedData.split("");

    while (newOtp.length < length) {
      newOtp.push("");
    }

    setOtp(newOtp);
    onChangeOTP?.(validatedData);

    const focusIndex =
      validatedData.length >= length
        ? length - 1
        : validatedData.length;

    inputsRef.current[focusIndex]?.focus();
  };

  // ==============================
  // Handle Backspace
  // ==============================
  const handleKeyDown = (e, index) => {
    if (e.key === "Backspace") {
      if (!otp[index] && index > 0) {
        inputsRef.current[index - 1]?.focus();
      }
    }
  };

  // ==============================
  // Auto Focus First Input
  // ==============================
  useEffect(() => {
    inputsRef.current[0]?.focus();
  }, []);

  // ==============================
  // Focus First Empty On Error
  // ==============================
  useEffect(() => {
    if (error) {
      const firstEmptyIndex = otp.findIndex((digit) => digit === "");
      if (firstEmptyIndex !== -1) {
        inputsRef.current[firstEmptyIndex]?.focus();
      }
    }
  }, [error]);

  return (
    <>
      <div
        style={{
          display: "flex",
          gap: `${otpGap}px`,
          justifyContent: "left",
        }}
      >
        {otp.map((digit, i) => (
          <input
            key={i}
            type="text"
            inputMode={inputMode === "numeric" ? "numeric" : "text"}
            value={digit}
            maxLength={1}
            onChange={(e) => handleChange(e, i)}
            onKeyDown={(e) => handleKeyDown(e, i)}
            onPaste={handlePaste}
            ref={(el) => (inputsRef.current[i] = el)}
            autoComplete="one-time-code"
            style={{
              width: "45px",
              height: "45px",
              fontSize: "18px",
              textAlign: "center",
              border: "1px solid",
              borderRadius: "6px",
              outline: "none",
              transition: "0.2s ease",
              borderColor: isBoxError(i) ? "#dc3545" : "#d9d9d9",
              backgroundColor: isBoxError(i)
                ? "rgba(220,53,69,0.05)"
                : "#fff",
              ...style,
            }}
          />
        ))}
      </div>

      {error && (
        <span
          className={`invalid-feedback ${errorClass}`}
          style={{ color: "#dc3545", fontSize: "13px" }}
        >
          {error}
        </span>
      )}
    </>
  );
};


export const renderRateSequence = (r) => {
  if (r.length < 1) return "0";
  if (r.includes("-")) return r;

  const base = 20;      // smallest
  const step = 2;       // increase per digit

  return (
    <span className="rate-seq">
      {r.split("").map((value, ind) => (
        <span key={ind} style={{ fontSize: `${base + ind * step}px` }}>
          {value}
        </span>
      ))}
    </span>
  );
}

export const isTerminalStatus = () => {
  const location = window.location.pathname;
  return location.startsWith(ROUTE_PATH.TERMINAL);
}

export const formatDateTime = (dateStr) => {
  if (!dateStr) return "-";

  const date = new Date(dateStr);

  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  }).format(date);
};

export const getValueOrDash = (value) => {
  return (value === null || value === undefined || value === "") ? "--" : value;
};
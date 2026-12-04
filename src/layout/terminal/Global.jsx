import { useSelector } from "react-redux";
import { useMediaQuery } from "react-responsive";

// export const GOLD = "#35d4aa";
// export const THEME_COLOR = "#3587d4";
// export const GOLD = "#3587d4";
export const THEME_COLOR = "#11304c";
// export const GOLD = "#C9922A";
export const THEME_TEXT = "#fff";
export const BUY = "#0cb170";
export const SELL = "#cd222b";
// export const BUY = "#0cb170";
// export const SELL = "#c51a23";
export const BLACK = "#000000";
export const LIGHT_TEXT = "#e6edf3";

/* ── THEME DEFINITIONS ── */
export const DARK = {
  bgBase: "#0D1117",
  bgCard: "#161B22",
  bgInput: "#0D1117",
  bgHover: "#1C2128",
  bgSelected: "rgba(201,146,42,0.08)",
  border: "#30363D",
  text: "#E6EDF3",
  textSec: "#8B949E",
  textHint: "#484F58",
  tagBg: "rgba(201,146,42,0.15)",
  statBg: "#161B22",
  headerBg: "#161B22",
  siderBg: "#161B22",
  tableHeader: "#0D1117",
  tableRowHover: "rgba(201,146,42,0.04)",
  scrollThumb: "#30363D",
  modalBg: "#161B22",
  confirmBg: "#161B22",
  segmentBg: "#0D1117",
  segmentItem: "#161B22",
  inputBg: "#0D1117",
  blackWhite: "#FFF",
  shadow: "0 2px 6px rgba(0, 0, 0, 0.45), 0 1px 2px rgba(255, 255, 255, 0.03)",
};

export const LIGHT = {
  bgBase: "#F0F2F8",
  bgCard: "#FFFFFF",
  bgInput: "#F6F8FA",
  bgHover: "#F3F4F6",
  bgSelected: "rgba(201,146,42,0.06)",
  border: "#D0D7DE",
  text: "#1F2328",
  textSec: "#57606A",
  textHint: "#9EA7B3",
  tagBg: "rgba(201,146,42,0.12)",
  statBg: "#FFFFFF",
  headerBg: "#FFFFFF",
  siderBg: "#FFFFFF",
  tableHeader: "#F6F8FA",
  tableRowHover: "rgba(201,146,42,0.05)",
  scrollThumb: "#D0D7DE",
  modalBg: "#FFFFFF",
  confirmBg: "#FFFFFF",
  segmentBg: "#F0F2F8",
  segmentItem: "#FFFFFF",
  inputBg: "#F6F8FA",
  blackWhite: "#000",
  shadow: "0 2px 6px rgba(0, 0, 0, 0.08), 0 1px 2px rgba(0, 0, 0, 0.04)",
};


export const fontFamily = `system-ui,-apple-system,"Segoe UI",Roboto,"Helvetica Neue",Arial,"Noto Sans","Liberation Sans",sans-serif,"Apple Color Emoji","Segoe UI Emoji","Segoe UI Symbol","Noto Color Emoji"`
// export const fontFamily = `system-ui, -apple-system, sans-serif`
export const themeConfig = () => {
  const isLight = useSelector((state) => state.terminal?.isLight);
  return isLight ? LIGHT : DARK;
}

export const responsiveDevice = () => {
  const mdDevice = useMediaQuery({ maxWidth: 992 })
  const smDevice = useMediaQuery({ maxWidth: 767 })
  return { mdDevice, smDevice }
}

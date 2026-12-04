import { ConfigProvider, theme } from 'antd';
import React from 'react'
import { useSelector } from 'react-redux';
import { BUY, fontFamily, SELL, THEME_COLOR, themeConfig } from '../../Global';

const ThemeConfigProvider = ({children}) => {
  const isLight = useSelector(state => state.terminal?.isLight);
  const T = themeConfig();

  const antdTheme = {
    algorithm: isLight ? theme.defaultAlgorithm : theme.darkAlgorithm,
    token: {
      colorPrimary: THEME_COLOR,
      colorBgBase: T.bgBase,
      colorBgContainer: T.bgCard,
      colorBorder: T.border,
      colorText: T.text,
      colorTextSecondary: T.textSec,
      fontFamily: fontFamily,
      borderRadius: 8,
      colorSuccess: BUY,
      colorError: SELL,
      colorWarning: THEME_COLOR,
      colorBgElevated: T.bgCard,
      colorBgLayout: T.bgBase,
    },
    components: {
      Table: {
        headerBg: T.tableHeader,
        rowHoverBg: T.tableRowHover,
        borderColor: T.border,
        headerColor: T.textSec,
        colorBgContainer: T.bgCard,
      },
      Tabs: {
        inkBarColor: THEME_COLOR,
        itemColor: T.textSec,
        itemSelectedColor: THEME_COLOR,
        itemHoverColor: T.text,
        colorBgContainer: T.bgCard,
      },
      Segmented: {
        itemSelectedBg: T.segmentItem,
        itemSelectedColor: T.text,
        trackBg: T.segmentBg,
        colorText: T.textSec,
      },
      Card: {
        colorBgContainer: T.bgCard,
        colorBorderSecondary: T.border,
      },
      Select: {
        selectorBg: T.inputBg,
        optionSelectedBg: `${THEME_COLOR}18`,
        colorBgContainer: T.inputBg,
        colorBgElevated: T.bgCard,
      },
      InputNumber: {
        colorBgContainer: T.inputBg,
      },
      Modal: {
        colorBgElevated: T.modalBg,
      },
      Descriptions: {
        colorTextLabel: T.textSec,
        colorText: T.text,
        colorSplit: T.border,
        colorBgContainer: T.modalBg,
      },
      Alert: {
        colorText: T.text,
      },
      Switch: {
        colorPrimary: THEME_COLOR,
      },
      Button: {
        defaultBg: "transparent",
        defaultBorderColor: T.border,
        defaultColor: T.text,
        colorBgContainer: "transparent",
      },
      Layout: {
        siderBg: T.siderBg,
        headerBg: T.headerBg,
        bodyBg: T.bgBase,
      },
      Menu: {
        itemBg: "transparent",
        itemColor: T.textSec,
        itemSelectedColor: THEME_COLOR,
        itemSelectedBg: T.bgSelected,
        itemHoverColor: T.text,
        itemHoverBg: T.bgHover,
      },
    },
  };
  return (
    <>
        <ConfigProvider theme={antdTheme}>
         {children}
        </ConfigProvider>
      
    </>
  )
}

export default ThemeConfigProvider
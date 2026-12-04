import React, { useContext, useEffect, useState } from 'react'
import { Avatar, Button, Divider, Drawer, Dropdown, Layout, Menu, Space, Switch, Tooltip, Typography } from "antd";
import { LockOutlined, LogoutOutlined, MenuFoldOutlined, MenuOutlined, MenuUnfoldOutlined, MoonOutlined, SunOutlined } from "@ant-design/icons";
import { setCollapsed, setChangePasswordModal, setIsLight } from '../../../../store/slices/terminal';
import { responsiveDevice, THEME_COLOR, THEME_TEXT, themeConfig } from '../../Global';
import { useDispatch, useSelector } from 'react-redux';
import { NotificationApi } from '../../layout';
import { useAppRoutes } from '../../routes';
import { useLocation, useNavigate } from 'react-router-dom';
import { PROJECT_NAME, ROUTE_PATH } from '../../../../Config';
import Logo from '../../../../assets/images/logo.png'
import Logo1 from '../../../../assets/images/whitelogo.png'
import { useAuth } from '../UseAuth';
const { Header: AntdHeader, Sider, Content } = Layout;
const { Text } = Typography;

const Header = () => {
  const { loginResponse, logout } = useAuth()
  const T = themeConfig();
  const isLight = useSelector((state) => state.terminal?.isLight);
  const collapsed = useSelector((state) => state.terminal?.collapsed);
  const dispatch = useDispatch();
  const api = useContext(NotificationApi);
  const rout = useAppRoutes();
  const locaton = useLocation()
  const navigate = useNavigate();
  const toggleTheme = (value) => {
    dispatch(setIsLight(value))
    localStorage.setItem("isLightTheme", value);
  };
  const [drawerOpen, setDrawerOpen] = useState(false);
  const { mdDevice } = responsiveDevice();

  useEffect(() => {
    const saved = localStorage.getItem("isLightTheme");
    if (saved !== null) {
      dispatch(setIsLight(saved === "true"));
    }
  }, []);

  const getActiveKey = () => {
    const currentPath = location.pathname;

    if (currentPath === ROUTE_PATH.TERMINAL || currentPath === ROUTE_PATH.TERMINAL + "/") {
      return ROUTE_PATH.TERMINAL;
    }

    const segments = currentPath.split('/').filter(Boolean);
    const lastSegment = segments[segments.length - 1];

    return lastSegment || '/';
  };


  const activeTab = getActiveKey();
  const navItems = rout
    .filter((r) => r.isHeader && r.isView)
    .map((r) => ({
      key: r.path || "/",
      icon: mdDevice ? r.icon : null,
      label: (
        <span
          style={{
            color: activeTab === r.path ? THEME_COLOR : T.text,
            fontWeight: activeTab === r.path ? 600 : 500,
            padding: "4px 0",
          }}
        >
          {r.name}
        </span>
      ),
    }));

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", isLight ? "light" : "dark")
  }, [isLight])


  const handleNav = (e) => {
    const key = e.key;

    if (key === '/') {
      navigate('/terminal');
    } else {
      navigate(key);
    }
    setDrawerOpen(false);
  };



  const handleLogOut = () => {
    logout()
  }


  const sideBarButton = (<Button type="text" icon={collapsed ? <MenuUnfoldOutlined size={"medium"} /> : <MenuFoldOutlined size={"medium"} />}
    onClick={() => mdDevice ? setDrawerOpen(true) : dispatch(setCollapsed(!collapsed))}
    style={{ color: T.textSec }}
  />)
  return (
    <>
      <AntdHeader style={{
        background: T.headerBg,
        borderBottom: `1px solid ${T.border}`,
        padding: "0 20px",
        position: "sticky", top: 0, zIndex: 100,
        // height: "100px"
      }}>
        <div style={{
          // maxWidth: "1400px",
          display: "flex", alignItems: "center", justifyContent: "space-between",
          position: "sticky",
          top: 0,
          zIndex: 100,
          margin: "0 auto",
          padding: mdDevice && "20px 0",
          flexWrap: window.innerWidth < 600 && "wrap",
        }}>

          {/* Left */}
          <Space size={12}>
            {/* {!mdDevice && location.pathname === ROUTE_PATH.TERMINAL && sideBarButton} */}

            {mdDevice && sideBarButton}
            <Space size={8}>
              <div className="logo-cover" style={{ width: "100px", height: "50px" }}>
                <img src={isLight ? Logo : Logo1} alt={`Logo_${PROJECT_NAME}`} style={{ width: "100%", height: "100%", objectFit: "contain" }} />
              </div>
              {/* <div style={{ width: 30, height: 30, borderRadius: 7, background: THEME_COLOR, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Text style={{ color: "#000", fontWeight: 900, fontSize: 10, letterSpacing: 0.4 }}>LXP</Text>
              </div> */}
            </Space>
            {!mdDevice && <Menu
              mode="horizontal"
              selectedKeys={[activeTab]}
              items={navItems.length === 1 ? [] : navItems}
              style={{
                flex: 1,
                minWidth: "300px",
                background: "transparent",
                borderBottom: "none",
                color: T.text,

              }}
              onClick={handleNav}
            />}
          </Space>

          {/* Right */}
          <Space size={16} style={{ width: window.innerWidth < 600 && "100%", justifyContent: window.innerWidth < 600 && "right", }}>


            {/* Theme toggle */}
            {/* <Tooltip title={isLight ? "Switch to Dark Mode" : "Switch to Light Mode"}>
              <Switch
                checked={isLight}
                onChange={toggleTheme}
                checkedChildren={<SunOutlined />}
                unCheckedChildren={<MoonOutlined />}
                style={{ background: isLight ? THEME_COLOR : "#30363D" }}
              />
            </Tooltip> */}

            <Divider direction="vertical" style={{ borderColor: T.border, height: 28, margin: 0 }} />
            <Dropdown
              trigger={["click"]}
              placement="bottomRight"
              styles={{
                root: {
                  marginTop: "-23px",
                  zIndex: 1000,
                },
              }}
              menu={{
                items: [
                  {
                    key: "1",
                    icon: <LockOutlined style={{ color: THEME_COLOR }} />,
                    label: "Change Password",
                    onClick: () => dispatch(setChangePasswordModal(true)),
                  },
                  {
                    type: "divider",
                  },
                  {
                    key: "2",
                    icon: <LogoutOutlined />,
                    label: "Log Out",
                    danger: true,
                    onClick: handleLogOut,
                  },
                ],
              }}
              popupRender={(menu) => (
                <div
                  style={{
                    background: T.bgCard,
                    border: `1px solid ${T.border}`,
                    borderRadius: 10,
                    boxShadow: isLight
                      ? "rgb(0 0 0 / 24%) 0px 4px 11px 0px"
                      : "rgb(255 255 255 / 12%) -2px 3px 15px 0px",
                    minWidth: 180,
                  }}
                >
                  {menu}
                </div>
              )}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  cursor: "pointer",
                  // padding: "4px 8px",
                  borderRadius: 8,
                  transition: "background 0.2s",
                }}
                // onMouseEnter={(e) => (e.currentTarget.style.background = T.bgHover)}
                onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
              >
                <Avatar
                  style={{
                    background: THEME_COLOR,
                    color: THEME_TEXT,
                    fontWeight: 500,
                    fontSize: 14
                  }}
                >
                  {loginResponse?.name?.charAt(0)?.toUpperCase()}
                </Avatar>
                <div>
                  <Text style={{ color: THEME_COLOR, fontSize: 13, fontWeight: 600 }}>{loginResponse?.name}</Text>
                </div>
              </div>
            </Dropdown>
          </Space>
        </div>
      </AntdHeader>


      <Drawer
        title="Menu"
        placement="left"
        onClose={() => setDrawerOpen(false)}
        open={drawerOpen}
        styles={{
          header: { background: T.bgCard, borderBottom: `1px solid ${T.border}` },
          body: { background: T.bgBase, padding: 0 }
        }}
      >
        <Menu
          mode="vertical"
          selectedKeys={[activeTab]}
          items={navItems}
          style={{
            background: "transparent",
            border: "none",
            fontSize: 16
          }}
          onClick={handleNav}
        />
      </Drawer>
    </>
  )
}

export default Header
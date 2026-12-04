import { Avatar, Drawer, Menu, Button, Dropdown, Space, Typography } from "antd";
import { MenuOutlined, DownOutlined, CloseOutlined, LockOutlined, LogoutOutlined } from "@ant-design/icons";
import { lazy, Suspense, useEffect, useState, useRef, useMemo } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { Modal } from "react-bootstrap";
import logo from "./../../../../assets/images/logo.png";
import { HAS_TERMINAL, localStorageKey, MOBILE_URL, PROJECT_NAME, ROUTE_PATH } from "../../../../Config";
import { useAppRoutes } from "../../routes";
import "./style.css";
import { useResponsive } from "../../../../utils/helper";
import androidimg from './../../../../assets/images/android-img.png'
import iosImg from './../../../../assets/images/ios-img.png'
import GetApi from "./getAPi";
import Marquee from "../../../../components/Marquee";
import { useDispatch, useSelector } from "react-redux";
import { useAuth } from "../../../terminal/components/UseAuth";
import { setChangePasswordModal, setTradeModal } from "../../../../store/slices/terminal";

const Login = lazy(() => import("../../../terminal/pages/Auth"));
const { Text } = Typography;

const AppHeader = () => {
  const { contactDetails } = useSelector((state) => state?.user);
  const { token, loginResponse, logout } = useAuth();
  const dispatch = useDispatch();
  const isMobile = useResponsive(991);
  const location = useLocation();
  const routes = useAppRoutes();
  const [open, setOpen] = useState(false);
  const startX = useRef(0);
  const [openKeys, setOpenKeys] = useState([]);
  const [loginOpen, setLoginOpen] = useState(false);
  const cDetails = useSelector(state => state.user.contactDetails)

  const navigate = useNavigate()

  useEffect(() => {
    if (token) {
      setLoginOpen(false);
      localStorage.removeItem(localStorageKey.TERMINAL_LOGIN_MODAL_OPEN);
    }
  }, [token]);

  useEffect(() => () => {
    localStorage.removeItem(localStorageKey.TERMINAL_LOGIN_MODAL_OPEN);
  }, []);

  const openLoginModal = () => {
    localStorage.setItem(localStorageKey.TERMINAL_LOGIN_MODAL_OPEN, "true");
    if (token) return null
    setLoginOpen(true);
    closeSidebar();
  };

  const closeLoginModal = () => {
    localStorage.removeItem(localStorageKey.TERMINAL_LOGIN_MODAL_OPEN);
    setLoginOpen(false);
  };

  const closeSidebar = () => {
    setOpen(false);
    setOpenKeys([]);
  };

  const headerRoutes = useMemo(
    () => [
      ...routes.filter(({ isView, hasHeader, requiresTerminalAuth }) =>
        isView && hasHeader && (!requiresTerminalAuth || token)
      ),
      ...(!token && HAS_TERMINAL ? [{ id: "terminal-login", isLogin: true, isView: false, name: "Login" }] : []),
    ],
    [routes, token]
  );

  // ==================== Nested Dropdown Menu for Desktop (Jewellery) ====================
  const jewelleryRoute = headerRoutes.find(
    (r) => r.path === ROUTE_PATH.JEWELLERY || r.name.toLowerCase().includes("jewellery")
  );

  const jewelleryDropdownItems = useMemo(() => {
    if (!jewelleryRoute?.children?.length) return [];

    return jewelleryRoute.children.map((category) => ({
      key: `cat-${category.Id}`,
      label: <span className="premium-dropdown-text">{category.Name}</span>,
      children: (category.subcategories || []).map((sub) => ({
        key: `sub-${sub.Id}`,
        label: (
          <NavLink
            to={ROUTE_PATH.JEWELLERY}
            className="premium-dropdown-link"
            state={{ categoryId: category.Id, subCategoryId: sub.Id }}
          >
            {sub.Name}
          </NavLink>
        ),
      })),
    }));
  }, [jewelleryRoute]);

  // ==================== Mobile Menu Items (Drawer) ====================
  const mobileMenuItems = useMemo(() => {
    return headerRoutes.map((route) => {
      if (!route.isView) return null;
      // if (route.isLogin) {
      //   return {
      //     key: route.id,
      //     label: (
      //       <span className="mobile-menu-link" onClick={() => {
      //         closeSidebar();
      //         openLoginModal();
      //       }}>
      //         {route.name}
      //       </span>
      //     ),
      //   };

      // }

      if (route.children && route.children.length > 0) {
        return {
          key: route.path,
          label: <span className="mobile-menu-text">{route.name}</span>,
          children: route.children.map((category) => ({
            key: `cat-${category.Id}`,
            label: <span className="mobile-menu-subtext">{category.Name}</span>,
            children: (category.subcategories || []).map((sub) => ({
              key: `sub-${sub.Id}`,
              label: (
                <NavLink
                  to={ROUTE_PATH.JEWELLERY}
                  state={{ categoryId: category.Id, subCategoryId: sub.Id }}
                  className="mobile-menu-link"
                  onClick={closeSidebar}
                >
                  {sub.Name}
                </NavLink>
              ),
            })),
          })),
        };
      }

      return {
        key: route.path,
        label: (
          <NavLink
            to={route.path}
            target={route.openInNewTab ? "_blank" : undefined}
            rel={route.openInNewTab ? "noopener noreferrer" : undefined}
            onClick={closeSidebar}
            className="mobile-menu-link"
          >
            {route.name}
          </NavLink>
        ),
      };
    });
  }, [headerRoutes]);

  // Swipe handlers
  const handleTouchStart = (e) => (startX.current = e.touches[0].clientX);

  const handleTouchEnd = (e) => {
    const diff = e.changedTouches[0].clientX - startX.current;
    if (startX.current < 20 && diff > 70) setOpen(true);
  };

  const clickCountRef = useRef(0);
  const clickTimerRef = useRef(null);
  const lastTouchRef = useRef(0);


  const handleLogoTap = (e) => {
    e.preventDefault();
    e.stopPropagation();

    const now = Date.now();

    if (e.type === "click" && now - lastTouchRef.current < 700) {
      return;
    }

    if (e.type === "touchstart") {
      lastTouchRef.current = now;
    }

    clickCountRef.current += 1;

    if (clickTimerRef.current) {
      clearTimeout(clickTimerRef.current);
    }

    clickTimerRef.current = setTimeout(() => {
      if (clickCountRef.current === 3) {
        openLoginModal();
      } else {
        navigate("/")
      }

      clickCountRef.current = 0;
    }, 600);
  };
  return (
    <header className=" premium-header-container">
      {/* Top Bars */}
      <div className="premium-top-bars">
        <GetApi />
        <Marquee text={contactDetails?.marqueeTop} />
      </div>

      {/* Main Navigation */}
      <div className="premium-main-header">
        <div className="premium-nav-wrapper">

          {/* Menu Area */}
          <div className="premium-menu-area">
            {isMobile ? (
              <Button
                type="text"
                icon={<MenuOutlined />}
                onClick={() => setOpen(true)}
                className="premium-mobile-btn"
              />
            ) : (
              <ul className="premium-desktop-nav">
                {headerRoutes.map((route) => {
                  if (!route.isView) return null;
                  // if (route.isLogin) {
                  //   return (
                  //     <li className="premium-nav-item" key={route.id}>
                  //       <button
                  //         type="button"
                  //         className="premium-nav-link"
                  //         onClick={openLoginModal}
                  //       >
                  //         {route.name}
                  //       </button>
                  //     </li>
                  //   );
                  // }

                  if (route.children && route.children.length > 0) {
                    return (
                      <li className="premium-nav-item" key={route.id}>
                        <Dropdown
                          menu={{ items: jewelleryDropdownItems }}
                          trigger={["hover"]}
                          placement="bottomLeft"
                          overlayClassName="premium-custom-dropdown"
                        >
                          <a
                            className="premium-nav-link"
                            onClick={(e) => e.preventDefault()}
                          >
                            {route.name}
                            <DownOutlined className="premium-dropdown-icon" />
                          </a>
                        </Dropdown>
                      </li>
                    );
                  }

                  return (
                    <li className="premium-nav-item" key={route.id}>
                      <NavLink
                        to={route.path}
                        target={route.openInNewTab ? "_blank" : undefined}
                        rel={route.openInNewTab ? "noopener noreferrer" : undefined}
                        className={({ isActive }) =>
                          `premium-nav-link ${isActive ? "active" : ""}`
                        }
                      >
                        {route.name}
                      </NavLink>
                    </li>
                  );
                })}
              </ul>
            )}
            {token && (
              <div className="premium-account-area">
                <Dropdown
                  trigger={["click"]}
                  placement="bottomRight"
                  menu={{
                    items: [
                      {
                        key: "change-password",
                        icon: <LockOutlined />,
                        label: "Change Password",
                        onClick: () => dispatch(setChangePasswordModal(true)),
                      },
                      { type: "divider" },
                      {
                        key: "logout",
                        icon: <LogoutOutlined />,
                        label: "Log Out",
                        danger: true,
                        onClick: logout,
                      },
                    ],
                  }}
                >
                  <Space className="premium-account-trigger" size={8}>
                    <Avatar className="premium-account-avatar">
                      {(loginResponse?.name || loginResponse?.userId || "U").charAt(0).toUpperCase()}
                    </Avatar>
                    <Text className="premium-account-name">
                      {loginResponse?.name || loginResponse?.userId || "Account"}
                    </Text>
                  </Space>
                </Dropdown>
              </div>
            )}
          </div>


          {/* Logo Area */}
          <div className="premium-logo-area">
            <div className="row">
              <div className="col-lg-2 col-md-12">
                <div className="booking-no">
                  <h6>Booking No</h6>
                  <p>
                    <span className="bookingno1">{cDetails?.number1}</span>
                  </p>
                  <p>
                    <span className="bookingno2" >{cDetails?.number2}</span>
                  </p>
                  <p>
                    <span className="bookingno3" >{cDetails?.number3}</span>
                  </p>
                </div>

              </div>
              <div className="col-lg-8 col-md-12">
                <div className="logo-cover">
                  <Link to="/" onClick={handleLogoTap}>
                    <img src={logo} alt={`${PROJECT_NAME} logo`} loading="lazy" />
                  </Link>
                </div>
              </div>
              <div className="col-lg-2 col-md-12">
                <div className="booking-no mb-2">
                  <h6>E-MAIL ADDRESS</h6>
                  <p>
                    <span className="bookingno1">{cDetails?.email1}</span>
                  </p>
                  <p>
                    <span className="bookingno2" >{cDetails?.email2}</span>
                  </p>

                </div>
                <div className="booking-no">
                  <h6>Available To </h6>
                  <div className='booking-wrapper abv'>
                    <a href={MOBILE_URL.ANDROID} target='_blank'>
                      <img src={androidimg} alt='android' loading='lazy' />
                    </a>
                    <a href={MOBILE_URL.IOS} target='_blank'>
                      <img src={iosImg} alt='ios' loading='lazy' />
                    </a>
                  </div>
                </div>
              </div>
            </div>

          </div>


        </div>
      </div>

      {/* Swipe Zone for Mobile */}
      {isMobile && !open && (
        <div
          className="swipe-zone"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        />
      )}

      {/* Mobile Drawer */}
      {isMobile && (
        <Drawer
          title={
            <img
              src={logo}
              className="premium-drawer-logo"
              alt={`${PROJECT_NAME} logo`}
              onClick={handleLogoTap}
            />
          }
          className="premium-mobile-drawer"
          closeIcon={<CloseOutlined className="premium-close-icon" />}
          placement="left"
          open={open}
          onClose={closeSidebar}
          styles={{
            body: { padding: 0, backgroundColor: "#111" },
            header: { backgroundColor: "#1a1a1a", borderBottom: "1px solid #D4AF37" }
          }}
        >
          <Menu
            mode="inline"
            className="premium-mobile-menu"
            selectedKeys={[location.pathname]}
            items={mobileMenuItems}
            openKeys={openKeys}
            onOpenChange={(keys) => setOpenKeys(keys)}
            expandIcon={({ isOpen }) => (
              <DownOutlined
                style={{
                  color: "#D4AF37",
                  fontSize: "14px",
                  transition: "0.3s",
                  transform: isOpen ? "rotate(180deg)" : "rotate(0deg)",
                }}
              />
            )}
          />
        </Drawer>
      )}

      <Suspense fallback={null}>
        <Modal
          show={loginOpen}
          closable={true}
          centered
          enforceFocus={false}
          onHide={closeLoginModal}
          dialogClassName="bullion-login-dialog"
        >
          <Modal.Body className="p-0">
            <Login />
          </Modal.Body>
        </Modal>
      </Suspense>
    </header>
  );
};

export default AppHeader;

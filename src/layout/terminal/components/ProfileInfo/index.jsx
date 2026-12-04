import React, { memo, useEffect, useMemo, useState } from 'react'
import { BUY, responsiveDevice, THEME_COLOR, THEME_TEXT, themeConfig } from '../../Global';
import { Card, Layout, Select, Table, Tabs, Typography, Avatar, Space, Divider } from 'antd';
import { useSelector } from 'react-redux';
import { get } from '../../../../services/api';
import { API_ENDPOINT } from '../../../../Config';
import { useTerminalSymbols } from '../Common';
import { convertToObject } from '../../../../utils/helper';
import { getValueOrDash } from '../../../../components/ReUseComponent';
import { UserOutlined, MailOutlined, PhoneOutlined, EnvironmentOutlined, BankOutlined } from "@ant-design/icons";
import { useAuth } from '../UseAuth';

const { Text, Title } = Typography;

const ProfileInfor = () => {
    const T = themeConfig();
    const SYMBOLS = useTerminalSymbols("info")
    const SYMBOLS_OBJ = useMemo(() => convertToObject(SYMBOLS, "id"), [SYMBOLS]);
    const [profileTab, setProfileTab] = useState("profile");
    const [selectedSym, setSelectedSym] = useState(null);
    const [info, setInfo] = useState(null);
    const groupDetails = useSelector((state) => state.terminal.groupDetails);
    const { token } = useAuth();
    const { mdDevice } = responsiveDevice();

    useEffect(() => {
        if (SYMBOLS.length > 0 && !selectedSym && profileTab === "symbol") {
            setSelectedSym(SYMBOLS[0]);
        }
    }, [SYMBOLS]);


    const getInfo = async () => {
        try {
            if (profileTab === "symbol" && !selectedSym?.id) return null

            let PAYLOAD = { token: token, infoType: profileTab };
            if (profileTab === "symbol") PAYLOAD.symbolId = selectedSym?.id;

            const res = await get(API_ENDPOINT.PROFILE_INFO, PAYLOAD);
            if (Number(res.code) === 200) {
                setInfo(res.data)
            } else {
                setInfo(null)
            }
        } catch (error) {
            console.log('error', error)
        }
    }

    useEffect(() => {
        if (profileTab == "trade") return
        getInfo()

    }, [profileTab])

    useEffect(() => {
        if (selectedSym?.id) {
            getInfo()
        }
    }, [selectedSym?.id])


    const data = [
        {
            label: "Company",
            value: getValueOrDash(info?.firmName),
            icon: <BankOutlined />,
        },
        {
            label: "Person",
            value: getValueOrDash(info?.name),
            icon: <UserOutlined />,
        },
        {
            label: "Email",
            value: getValueOrDash(info?.email),
            icon: <MailOutlined />,
        },
        {
            label: "City",
            value: getValueOrDash(info?.city),
            icon: <EnvironmentOutlined />,
        },
        {
            label: "Contact",
            value: getValueOrDash(info?.mobile),
            icon: <PhoneOutlined />,
        },
    ];

    const groupColumns = [
        {
            title: <span style={{ fontSize: "12px", padding: "0" }}>Symbol</span>,
            dataIndex: "symbol",
            key: "symbol",
            render: (text) => (
                <Text style={{
                    color: T.text,
                    fontWeight: 500,
                    fontSize: 12
                }}>
                    {text || "--"}
                </Text>
            ),
        },
        {
            title: <span style={{ fontSize: "12px", padding: "0" }}>One Click</span>,
            dataIndex: "oneClick",
            key: "oneClick",
            align: "left",
            render: (value) => (
                <Text style={{ color: T.text, fontWeight: 600, fontFamily: "'JetBrains Mono', monospace", fontSize: 12, paddingLeft: "10px" }}>
                    {value || "--"}
                </Text>
            ),
        },
        {
            title: <span style={{ fontSize: "12px", padding: "0" }}>In Total</span>,
            dataIndex: "inTotal",
            key: "inTotal",
            align: "left",
            render: (value) => (
                <Text style={{
                    color: T.text,
                    paddingLeft: "10px",
                    fontWeight: 600,
                    fontFamily: "'JetBrains Mono', monospace",
                    fontSize: 12
                }}>
                    {value || "--"}
                </Text>
            ),
        },
    ]

    const profileItems = [
        {
            key: "profile",
            label: <span style={{ fontSize: 14, fontWeight: 500 }}>Profile</span>,
            children: (
                <div style={{ padding: "16px",  }}>

                    <Card
                        variant="borderless"
                        style={{
                            borderRadius: 12,
                            background: "var(--bg-card)",
                        }}
                    >
                        {/* Header */}
                        <Space align="center" style={{ marginBottom: 12 }}>
                            <Avatar style={{ background: THEME_COLOR, color: THEME_TEXT, }} size={48} icon={<UserOutlined />} />
                            <div>
                                <Title level={5} style={{ margin: 0 }}>
                                    {getValueOrDash(info?.name)}
                                </Title>
                                <Text type="secondary">{getValueOrDash(info?.firmName)}</Text>
                            </div>
                        </Space>

                        <Divider style={{ margin: "10px 0" }} />

                        {/* Details */}
                        <Space orientation="vertical" size={10} style={{ width: "100%" }}>
                            {data.map((item) => (
                                <div
                                    key={item.label}
                                    style={{
                                        display: "flex",
                                        justifyContent: "space-between",
                                        alignItems: "center",
                                    }}
                                >
                                    <Space size={6}>
                                        {item.icon}
                                        <Text type="secondary" className='profile-title'>{item.label}</Text>
                                    </Space>

                                    <Text strong>{item.value}</Text>
                                </div>
                            ))}
                        </Space>
                    </Card>
                </div>
            ),
        },
        {
            key: "trade",
            label: <span style={{ fontSize: 14, fontWeight: 500 }}>Trade Permission</span>,
            children: (
                <div style={{ padding: "16px", }}>

                    {/* Title */}
                    <div style={{
                        background: T.tableHeader || (isDark ? "#0D1117" : "#F6F8FA"),
                        padding: "12px 16px",
                        borderRadius: "10px 10px 0 0",
                        borderBottom: `1px solid ${T.border}`,
                        marginBottom: 0
                    }}>
                        <Text style={{
                            color: T.text,
                            fontWeight: 700,
                            fontSize: 12,
                            textAlign: "center",
                            display: "block"
                        }}>
                            Trade Permission
                        </Text>
                    </div>

                    {/* Permission Table */}
                    <Card
                        size="small"
                        style={{
                            background: T.bgCard,
                            border: `1px solid ${T.border}`,
                            borderRadius: "0 0 10px 10px",
                            overflow: "hidden",
                            marginTop: -1   // to remove double border
                        }}
                        styles={{ body: { padding: 0 } }}
                    >
                        <Table
                            dataSource={groupDetails.map((s, index) => ({
                                key: s.symbolId || index,
                                symbol: s.symbolName,
                                oneClick: s.oneClick,
                                inTotal: s.inTotal,
                            }))}
                            columns={groupColumns}
                            pagination={false}
                            size="small"
                            bordered={false}
                            rowKey="key"
                            components={{
                                header: {
                                    cell: (props) => (
                                        <th
                                            {...props}
                                            style={{
                                                background: T.tableHeader || (isDark ? "#0D1117" : "#F6F8FA"),
                                                color: T.textSec,
                                                fontWeight: 700,
                                                fontSize: 12,
                                                textTransform: "uppercase",
                                                letterSpacing: 0.6,
                                                padding: "14px 16px",
                                                borderBottom: `1px solid ${T.border}`,
                                            }}
                                        />
                                    ),
                                },
                            }}
                        />
                    </Card>

                    {/* Optional Note */}
                    <Text style={{
                        color: T.textSec,
                        fontSize: 11,
                        textAlign: "center",
                        display: "block",
                        marginTop: 16,
                        lineHeight: 1.5
                    }}>
                        One Click = Quick Trade Permission<br />
                        In Total = Maximum Allowed Quantity
                    </Text>
                </div>
            ),
        },
        {
            key: "symbol",
            label: <span style={{ fontSize: 14, fontWeight: 500 }}>Symbol Property</span>,
            children: (
                <div style={{ padding: "16px",}}>

                    {/* Select Dropdown */}
                    <div style={{ marginBottom: 20 }}>
                        <Text style={{
                            color: T.textSec,
                            fontSize: 12,
                            fontWeight: 600,
                            display: "block",
                            marginBottom: 8
                        }}>
                            Please select symbol property
                        </Text>

                        <Select
                            value={selectedSym?.name}
                            onChange={(value) => {
                                const sym = SYMBOLS_OBJ[value];
                                if (sym) setSelectedSym(sym);
                            }
                            }
                            style={{ width: "100%", fontSize: "12px" }}
                            size="large"
                            options={SYMBOLS.map(s => ({ label: s.name, value: s.id }))}
                        />
                    </div>

                    {/* Session Table */}
                    <Card
                        size="small"
                        style={{
                            background: T.bgCard,
                            border: `1px solid ${T.border}`,
                            borderRadius: 10,
                            overflow: "hidden"
                        }}
                        styles={{ body: { padding: 0 } }}
                    >
                        <Table
                            dataSource={[
                                { day: "Sunday", start: getValueOrDash(info?.startSunday), end: getValueOrDash(info?.endSunday) },
                                { day: "Monday", start: getValueOrDash(info?.startMonday), end: getValueOrDash(info?.endMonday) },
                                { day: "Tuesday", start: getValueOrDash(info?.startTuesday), end: getValueOrDash(info?.endTuesday) },
                                { day: "Wednesday", start: getValueOrDash(info?.startWednesday), end: getValueOrDash(info?.endWednesday) },
                                { day: "Thursday", start: getValueOrDash(info?.startThursday), end: getValueOrDash(info?.endThursday) },
                                { day: "Friday", start: getValueOrDash(info?.startFriday), end: getValueOrDash(info?.endFriday) },
                                { day: "Saturday", start: getValueOrDash(info?.startSaturday), end: getValueOrDash(info?.endSaturday) },
                            ]}
                            columns={[
                                {
                                    title: "Session",
                                    dataIndex: "day",
                                    key: "day",
                                    render: (text) => (
                                        <Text style={{ color: T.text, fontWeight: 500, fontSize: 13 }}>
                                            {text}
                                        </Text>
                                    ),
                                },
                                {
                                    title: "Start",
                                    dataIndex: "start",
                                    key: "start",
                                    align: "left",
                                    render: (text) => (
                                        <Text style={{
                                            color: T.text,
                                            fontFamily: "'JetBrains Mono', monospace",
                                            fontSize: 13
                                        }}>
                                            {text}
                                        </Text>
                                    ),
                                },
                                {
                                    title: "End",
                                    dataIndex: "end",
                                    key: "end",
                                    align: "left",
                                    render: (text) => (
                                        <Text style={{
                                            color: T.text,
                                            fontFamily: "'JetBrains Mono', monospace",
                                            fontSize: 13
                                        }}>
                                            {text}
                                        </Text>
                                    ),
                                },
                            ]}
                            pagination={false}
                            rowKey="day"
                            size="small"
                            style={{ background: T.bgCard }}
                            components={{
                                header: {
                                    cell: (props) => (
                                        <th {...props} style={{
                                            background: T.tableHeader || (isDark ? "#0D1117" : "#F6F8FA"),
                                            color: T.textSec,
                                            fontWeight: 600,
                                            fontSize: 12,
                                            textTransform: "uppercase",
                                            letterSpacing: 0.5,
                                            padding: "12px 16px",
                                            borderBottom: `1px solid ${T.border}`,
                                        }} />
                                    ),
                                },
                            }}
                        />
                    </Card>
                </div>
            ),
        },
    ];


    return (
        <>
            {/* <div className='tabsssdd' style={{ background: T.siderBg, borderTop: `1px solid ${T.border}`, }}> */}
            <div className='tabsssdd' style={{ borderTop: `1px solid ${T.border}`, }}>
                <Tabs
                    activeKey={profileTab}
                    onChange={setProfileTab}
                    size="small"
                    style={{ padding: "0 10px" }}
                    tabBarStyle={{ marginBottom: 0, borderBottom: `1px solid ${T.border}` }}
                    items={profileItems}
                />
            </div>
        </>
    )
}

export default memo(ProfileInfor)
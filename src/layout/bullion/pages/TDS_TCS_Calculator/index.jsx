import React, { useEffect, useState } from "react";
import { Card, Radio, InputNumber, Button, Table, Space } from "antd";
import { DeleteOutlined } from "@ant-design/icons";
import { PageTitle } from "../../../../components/ReUseComponent";

const defaultRow = {
    weight: 0,
    percentage: 0.1,
    rate: 0,
    payable: 0,
};

const TDS_TCS_Calculator = () => {
    const [metalType, setMetalType] = useState("gold");
    const [calcType, setCalcType] = useState("tds");
    const [rows, setRows] = useState([{ ...defaultRow }]);
    const hasTypePercentage = false;

    const [result, setResult] = useState({
        totalWeight: 0,
        totalAmount: 0,
        totalGST: 0,
        totalTdsOrTcs: 0,
        totalPayable: 0,
    });


    const calculatePayable = (weight, rate) => {
        const val = metalType === "gold" ? weight * (rate / 10) : weight * rate;

        return Number(val.toFixed(2)) || 0;
    };

    // ✅ Handle Input Change
    // const handleChange = (index, key, value) => {
    //     const newRows = [...rows];
    //     newRows[index][key] = value || 0;

    //     const { weight, rate } = newRows[index];
    //     newRows[index].payable = calculatePayable(weight, rate);

    //     setRows(newRows);
    // };

    const handleChange = (index, key, value) => {
        const newRows = [...rows];

        if (key === "percentage") {
            newRows.forEach((row) => {
                row.percentage = value || 0;
            });
        } else {
            newRows[index][key] = value || 0;
        }

        const updatedRows = newRows.map((row) => ({ ...row, payable: calculatePayable(row.weight, row.rate), }));

        setRows(updatedRows);
    };

    // ✅ Add Row
    const addRow = () => {
        setRows([...rows, { ...defaultRow }]);
    };

    // ✅ Delete Row
    const deleteRow = (index) => {
        if (rows.length === 1) return;
        setRows(rows.filter((_, i) => i !== index));
    };

    // ✅ Recalculate when metal changes
    useEffect(() => {
        const updatedRows = rows.map((row) => ({
            ...row,
            payable: calculatePayable(row.weight, row.rate),
        }));
        setRows(updatedRows);
    }, [metalType]);

    // ✅ Final Calculation
    useEffect(() => {
        let totalWeight = 0;
        let totalAmount = 0;

        rows.forEach((r) => {
            totalWeight += Number(r.weight) || 0;
            totalAmount += Number(r.payable) || 0;
        });

        const percent = rows[0]?.percentage || 0;

        const tdsOrTcs = (totalAmount * percent) / 100;
        const gst = totalAmount * 0.03;

        const finalPayable =
            calcType === "tds"
                ? totalAmount + gst - tdsOrTcs
                : totalAmount + gst + tdsOrTcs;

        setResult({
            totalWeight,
            totalAmount: Math.round(totalAmount),
            totalGST: Math.round(gst),
            totalTdsOrTcs: Math.round(tdsOrTcs),
            totalPayable: Math.round(finalPayable),
        });
    }, [rows, calcType]);


    const columns = [
        {
            title: "Weight",
            dataIndex: "weight",
            render: (_, record, index) => (
                <InputNumber
                    value={record.weight}
                    onChange={(v) => handleChange(index, "weight", v)}
                    controls={false}
                    style={{ width: "100%" }}
                    onKeyPress={(e) => {
                        if (!/[0-9]/.test(e.key)) {
                            e.preventDefault();
                        }
                    }}
                />
            ),
        },
        {
            title: `${calcType.toUpperCase()} (%)`,
            dataIndex: "percentage",
            render: (_, record, index) => (
                <>
                    <Space.Compact style={{ width: "100%" }}>
                        <div
                            style={{
                                minWidth: 50,
                                height: 32,
                                border: "1px solid #d9d9d9",
                                borderRight: "none",
                                borderRadius: "6px 0 0 6px",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                background: "#fafafa",
                                padding: "0 10px",
                                fontSize: 14,
                            }}
                        >
                            {metalType === "gold" ? "GM" : "KG"}
                        </div>

                        <InputNumber
                            value={record.percentage}
                            disabled={hasTypePercentage ? index !== 0 : true}
                            // disabled={index !== 0}
                            // addonBefore={metalType === "gold" ? "GM" : "KG"}
                            onChange={(v) => handleChange(index, "percentage", v)}
                            onKeyPress={(e) => {
                                if (!/[0-9]/.test(e.key)) {
                                    e.preventDefault();
                                }
                            }}
                            controls={false}
                            style={{ width: "40%" }}
                        />
                    </Space.Compact>
                </>
            ),
        },
        {
            title: "Rate (₹)",
            dataIndex: "rate",
            render: (_, record, index) => (
                <InputNumber
                    value={record.rate}
                    onChange={(v) => handleChange(index, "rate", v)}
                    controls={false}
                    style={{ width: "100%" }}
                    onKeyPress={(e) => {
                        if (!/[0-9]/.test(e.key)) {
                            e.preventDefault();
                        }
                    }}
                />
            ),
        },
        {
            title: "Payable",
            dataIndex: "payable",
            width: 200,
            render: (val) => (
                <div
                    style={{
                        whiteSpace: "normal",
                        wordBreak: "break-word",
                        overflowWrap: "break-word",
                        lineHeight: 1.4,
                        fontWeight: 600,
                    }}
                >
                    {val}
                </div>
            ),
        },
        {
            title: "Option",
            render: (_, __, index) => (
                <Button
                    danger
                    icon={<DeleteOutlined />}
                    disabled={index === 0}
                    onClick={() => deleteRow(index)}
                />
            ),
        },
    ];

    return (
        <div className="main-cover">
            <div className="tds-tcs-calculator">
                <div className="container">
                    <PageTitle title="CALCULATOR" />

                    {/* Tabs */}
                    <div className="metal-tabs">
                        <button className={metalType === "gold" ? "tab active" : "tab"} onClick={() => setMetalType("gold")}>
                            Gold
                        </button>
                        <button className={metalType === "silver" ? "tab active" : "tab"} onClick={() => setMetalType("silver")}>
                            Silver
                        </button>
                    </div>

                    <Card className="main-card">
                        {/* Radio */}
                        <Radio.Group style={{ marginBottom: "10px" }}
                            value={calcType}
                            onChange={(e) => setCalcType(e.target.value)}
                        >
                            <Radio value="tds">TDS Calculator</Radio>
                            <Radio value="tcs">TCS Calculator</Radio>
                        </Radio.Group>

                        {/* Header */}
                        <Table
                            className="custom-table"
                            columns={columns}
                            dataSource={rows.map((r, i) => ({ ...r, key: i }))}
                            pagination={false}
                            scroll={{ x: 700 }}
                        />

                        <div className="add-more">
                            <Button onClick={addRow}>
                                + Add More
                            </Button>
                        </div>

                        {/* Result */}
                        <div className="summary-box">
                            <div className="summary-row">
                                <span>Total Weight</span>
                                <span>{result.totalWeight}</span>
                            </div>
                            <div className="summary-row">
                                <span>Total Amount</span>
                                <span>₹ {result.totalAmount}</span>
                            </div>
                            <div className="summary-row">
                                <span>Total {calcType.toUpperCase()}</span>
                                <span>₹ {result.totalTdsOrTcs}</span>
                            </div>
                            <div className="summary-row">
                                <span>Total GST</span>
                                <span>₹ {result.totalGST}</span>
                            </div>
                            <div className="summary-row total">
                                <span>Payable</span>
                                <span>₹ {result.totalPayable}</span>
                            </div>
                        </div>
                    </Card>
                </div>
            </div>
        </div>
    );
};

export default TDS_TCS_Calculator;
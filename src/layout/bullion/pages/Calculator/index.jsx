import { useState, useMemo, useEffect } from "react";
import { useSelector } from "react-redux";;
import { FormatCurrencyINR } from "../../../../components/ReUseComponent";

const Calculator = () => {
  const rates = useSelector(state => state?.liveRate?.rates) ?? [];

  const [karat, setKarat] = useState("24KT");
  const [weight, setWeight] = useState("");
  const [making, setMaking] = useState(5);
  const [calculationMode, setCalculationMode] = useState("auto"); // button | auto

  const [results, setResults] = useState({
    goldWeight: "0.00",
    goldWeightAmount: 0,
    makingCharges: 0,
    huidCharge: 100,
    gst: 0,
    totalAmount: 0,
  });

  const goldRates = useMemo(() => {
    const karatList = ["24KT", "22KT", "18KT", "14KT"];
    return karatList.reduce((acc, value, index) => {
      acc[value] = parseFloat(rates?.[index]?.ask ?? 0) || 0;
      return acc;
    }, {});
  }, [rates]);

  const selectedRate = goldRates[karat] || 0;

  // 💎 Calculation Function
  const calculateResult = (currentWeight, currentMaking, currentRate) => {
    const goldWeight = parseFloat(currentWeight) || 0;
    const goldWeightAmount = goldWeight * currentRate;
    const makingCharges = goldWeightAmount * (currentMaking / 100);
    const huidCharge = 100;
    const subTotal = goldWeightAmount + makingCharges + huidCharge;
    const gst = subTotal * 0.03;
    const totalAmount = subTotal + gst;

    return {
      goldWeight: goldWeight.toFixed(2),
      goldWeightAmount: Math.round(goldWeightAmount),
      makingCharges: Math.round(makingCharges),
      huidCharge,
      gst: Math.round(gst),
      totalAmount: Math.round(totalAmount),
    };
  };

  // 🔥 Auto Mode
  useEffect(() => {
    if (calculationMode === "auto") {
      const data = calculateResult(weight, making, selectedRate);
      setResults(data);
    }
  }, [weight, making, karat, selectedRate, calculationMode]);

  // Button Mode
  const handleCalculate = () => {
    const data = calculateResult(weight, making, selectedRate);
    setResults(data);
  };

  const handleReset = () => {
    setWeight("");
    setMaking(5);
    setKarat("24KT");
    setResults({
      goldWeight: "0.00",
      goldWeightAmount: 0,
      makingCharges: 0,
      huidCharge: 100,
      gst: 0,
      totalAmount: 0,
    });
  };

  const carats = ["24KT", "22KT", "18KT", "14KT"];

  return (
    <div className="main-cover">
      <div className="karat-calculator">
        <div className="gold-container">
          <div className="left-panel">
            <h2>Choose Your Karat value (KT)</h2>

            <div className="karat-buttons">
              {carats.map((value) => (
                <button
                  key={value}
                  className={karat === value ? "active" : ""}
                  onClick={() => setKarat(value)}
                >
                  {value}
                </button>
              ))}
            </div>

            <h3>Enter The Weight</h3>
            <div className="weight-input">
              <input
                type="number"
                placeholder="0.0000"
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
              />
              <div className="grams-box">GRAMS</div>
            </div>

            <h3>Making Charges (%)</h3>
            <input
              className="making-input"
              type="number"
              value={making}
              onChange={(e) => setMaking(e.target.value)}
            />

            <div className="button-group">
              <button className="reset-btn" onClick={handleReset}>
                RESET
              </button>

              {calculationMode === "button" && (
                <button className="calculate-btn" onClick={handleCalculate}>
                  CALCULATE
                </button>
              )}
            </div>
          </div>

          {/* RIGHT PANEL */}
          <div className="right-panel">
            <div className="summary-row">
              <span>GOLD WEIGHT</span>
              <span>{results.goldWeight} GRAMS</span>
            </div>

            <div className="summary-row">
              <span>GOLD WEIGHT AMOUNT</span>
              <span>{FormatCurrencyINR(results.goldWeightAmount)}</span>
            </div>

            <div className="summary-row">
              <span>MAKING CHARGES</span>
              <span>{FormatCurrencyINR(results.makingCharges)}</span>
            </div>

            <div className="summary-row">
              <span>HUID HALLMARK CHARGE</span>
              <span>{FormatCurrencyINR(results.huidCharge)}</span>
            </div>

            <div className="summary-row">
              <span>GST (3%)</span>
              <span>{FormatCurrencyINR(results.gst)}</span>
            </div>

            <div className="final-row">
              <span>FINAL AMOUNT ( GWA + GST + MAKING + HUID )</span>
              <span>{FormatCurrencyINR(results.totalAmount)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Calculator;

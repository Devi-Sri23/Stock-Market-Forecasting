import { useEffect, useState } from "react";
import ChartComponent from "./ChartComponent";
import "../styles/styles.css";


function Dashboard({ user, setPage }) {

  const companyData = {
    google: [142,145,147,149,150,152,154,156,158,160,162,165,167,170,172,175,177,180],
    microsoft: [310,312,315,317,320,322,325,328,330,332,335,337,340,342,345,348,350,355],
    hcl: [1200,1210,1225,1230,1240,1255,1260,1275,1285,1290,1305,1310,1325,1335,1340,1355,1360,1375]
  };

  const [company, setCompany] = useState("google");
  const [fullData, setFullData] = useState(companyData.google);
  const [prices, setPrices] = useState(companyData.google);
  const [days, setDays] = useState(20);
  const [live, setLive] = useState(false);
  const [alertPrice, setAlertPrice] = useState("");

  // CHANGE COMPANY
  const changeCompany = (c) => {
    setCompany(c);
    setFullData(companyData[c]);
    setPrices(companyData[c].slice(-days));
  };

  // LAST DAYS
  const changeRange = (d) => {
    setDays(d);
    setPrices(fullData.slice(-d));
  };

  // LIVE DATA
  useEffect(() => {
    let interval;
    if (live) {
      interval = setInterval(() => {
        setPrices((prev) => {
          const last = prev.at(-1);
          const newPrice = last + (Math.random() * 6 - 3);
          return [...prev.slice(-30), newPrice];
        });
      }, 2000);
    }
    return () => clearInterval(interval);
  }, [live]);

  // CSV IMPORT
  const handleCSV = (e) => {
    const file = e.target.files[0];
    const reader = new FileReader();

    reader.onload = (evt) => {
      const rows = evt.target.result.split("\n").slice(1);
      const data = rows.map(r => parseFloat(r.split(",")[1])).filter(n => !isNaN(n));
      setFullData(data);
      setPrices(data.slice(-days));
    };

    reader.readAsText(file);
  };

  // CSV EXPORT
  const exportCSV = () => {
    let csv = "Day,Price\n";
    prices.forEach((p, i) => csv += `${i+1},${p}\n`);

    const blob = new Blob([csv], { type: "text/csv" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "stock_data.csv";
    a.click();
  };

  // METRICS
  const last = prices.at(-1) || 0;
  const ema = prices.reduce((a,b)=>a+b,0)/prices.length || 0;
  const support = Math.min(...prices);
  const resistance = Math.max(...prices);

  // ALERT
  useEffect(() => {
    if (alertPrice && last >= alertPrice) {
      alert("🎯 Target Hit!");
    }
  }, [prices]);

  return (
    <div className="dashboard">

      <div className="header">
  
  {/* CENTER TITLE */}
  <h1 className="main-title">📊 Welcome to Stock Marketing</h1>

  {/* RIGHT SIDE */}
  <div className="header-right">
    <span className="live">
      <span className="dot"></span> LIVE MARKET
    </span>

    <button
      className="logout-btn"
      onClick={() => setPage("login")}
    >
      Logout
    </button>
  </div>

</div>

      {/* CONTROLS */}
      <div className="controls">

        <input type="file" onChange={handleCSV} className="btn"/>

        <select onChange={(e)=>changeCompany(e.target.value)} className="btn">
          <option value="">Select Company</option>
          <option value="google">Google</option>
          <option value="microsoft">Microsoft</option>
          <option value="hcl">HCL</option>
        </select>

        <select onChange={(e)=>changeRange(Number(e.target.value))} className="btn">
          <option value="20">Last 20 Days</option>
          <option value="14">Last 14 Days</option>
          <option value="7">Last 7 Days</option>
        </select>

        <input
          type="number"
          placeholder="Alert Price Target"
          className="btn"
          onChange={(e)=>setAlertPrice(e.target.value)}
        />

        <button className="btn primary">Predict</button>
        <button className="btn outline">Refresh</button>

        <button className="btn success" onClick={()=>setLive(!live)}>
          {live ? "Stop Live" : "Start Live"}
        </button>

        <button className="btn primary">Comparison</button>
        <button className="btn outline" onClick={exportCSV}>Export</button>

      </div>

      {/* METRICS */}
      <div className="metrics">
        <div className="card">Last Price <br/> ${last.toFixed(2)}</div>
        <div className="card">EMA (5 Day) <br/> ${ema.toFixed(2)}</div>
        <div className="card">Support <br/> ${support}</div>
        <div className="card">Resistance <br/> ${resistance}</div>
      </div>

      {/* MAIN GRID */}
      <div className="grid">

        <div className="chart-card">
          <h3>Market Performance</h3>
          <ChartComponent data={prices} />
        </div>

        <div className="portfolio-card">
          <h3>Portfolio Tracker</h3>

          <input placeholder="Stock Symbol" />
          <input placeholder="Quantity" />

          <button className="btn primary">Add to Portfolio</button>

          <h4>Your Assets</h4>
        </div>

      </div>
    </div>
  );
}

export default Dashboard;
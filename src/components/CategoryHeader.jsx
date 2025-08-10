import React, { useEffect, useState } from 'react'
import { fetchWeatherSafe } from '../utils/weather.js'
export default function CategoryHeader({ title }) {
  const [wx, setWx] = useState({ temp: null, rh: null, ok: true })
  useEffect(()=>{ fetchWeatherSafe().then(setWx) }, [])
  return (
    <div className="card">
      <div className="section-title">
        <h3 style={{margin:0, fontSize:16}}>{title}</h3>
        <span className="muted">경기도 안성시 일죽면</span>
      </div>
      <div style={{display:'flex', gap:24, flexWrap:'wrap'}}>
        <div className="kpi"><div className="label">현재 기온</div><div className="big">{wx.temp ?? '…'}°C</div></div>
        <div className="kpi"><div className="label">상대습도</div><div className="big">{wx.rh ?? '…'}%</div></div>
      </div>
    </div>
  )
}

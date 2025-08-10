import React, { useEffect, useMemo, useRef, useState } from 'react'
import CategoryHeader from './components/CategoryHeader.jsx'
import UtilityPanel from './components/UtilityPanel.jsx'
  import TransformersPanel from './components/TransformersPanel.jsx'
import DataEditor from './components/DataEditor.jsx'
import ErrorBoundary from './components/ErrorBoundary.jsx'
import { loadStore } from './utils/storage.js'
  import { fetchWeatherSafe } from './utils/weather.js'

const IDLE_MINUTES = 10;
const AUTO_INTERVAL_SECONDS = 60;

function useMockSeries() {
  const now = new Date()
  const dim = new Date(now.getFullYear(), now.getMonth()+1, 0).getDate()
  const daily = (base, amp=0.2) => Array.from({length: dim}, (_,i)=>{
    const seasonal = 1 + amp*Math.sin(i/6)
    return Math.max(0, base*seasonal + (Math.random()-0.5)*base*0.1)
  })
  const monthly = (base, amp=0.25) => Array.from({length:12}, (_,m)=>{
    const seasonal = 1 + amp*Math.sin(m/2.5)
    return Math.max(0, base*seasonal + (Math.random()-0.5)*base*0.08)
  })
  return {
    elec: { daily: daily(120), monthly: monthly(3200) },
    water:{ daily: daily(18),  monthly: monthly(420)  },
    lpg:  { daily: daily(40),  monthly: monthly(1000) },
    ln2:  { daily: daily(60),  monthly: monthly(1500) },
  }
}

export default function App() {
    const [weather, setWeather] = useState({temp:null, rh:null});
    useEffect(()=>{ fetchWeatherSafe().then(setWeather) }, [])
  const [active, setActive] = useState('요약')
  const [tariffs, setTariffs] = useState({electricity:130, water:1000, lpg:1800, ln2:120, source:'MOCK'})
  const timers = useRef({ idle:null, auto:null })
  const mock = useMockSeries()

  

  // apply stored overrides
  const store = loadStore()
  const eff = { ...tariffs }
  if (store.tariffs) {
    for (const k of ['electricity','water','lpg','ln2']) {
      if (typeof store.tariffs[k] === 'number' && !Number.isNaN(store.tariffs[k])) eff[k] = store.tariffs[k]
    }
    eff.source = '입력값'
  }
  const pick = (orig, key) => store.usage[key] ? {
    daily: store.usage[key].daily?.length ? store.usage[key].daily : orig.daily,
    monthly: store.usage[key].monthly?.length ? store.usage[key].monthly : orig.monthly,
  } : orig
  const series = {
    elec: pick(mock.elec, 'elec'),
    water: pick(mock.water, 'water'),
    lpg: pick(mock.lpg, 'lpg'),
    ln2: pick(mock.ln2, 'ln2'),
  }

  // idle auto-rotate
  useEffect(()=>{
    const reset = () => {
      if (timers.current.auto) { clearInterval(timers.current.auto); timers.current.auto = null }
      if (timers.current.idle) clearTimeout(timers.current.idle)
      timers.current.idle = setTimeout(()=>{
        timers.current.auto = setInterval(()=>{
          setActive(prev => {
            const order = ['요약','전기','수도','가스-LPG','가스-LN2']
            const i = order.indexOf(prev); return order[(i+1)%order.length]
          })
        }, AUTO_INTERVAL_SECONDS*1000)
      }, IDLE_MINUTES*60*1000)
    }
    reset()
    const evs = ['mousemove','keydown','wheel','touchstart','click']
    evs.forEach(e=>window.addEventListener(e, reset))
    return ()=>{ evs.forEach(e=>window.removeEventListener(e, reset)); if(timers.current.idle)clearTimeout(timers.current.idle); if(timers.current.auto)clearInterval(timers.current.auto) }
  }, [])

  const Tab = ({ id, label }) => <button className={'tab ' + (active===id?'active':'')} onClick={()=>setActive(id)}>{label}</button>

  return (
    <div className="app">
      <aside>
        <div className="brand">
          <div className="brand-badge">UD</div>
          <div><h1>Utility Dashboard Pro</h1><div className="muted">Vite + React</div></div>
        </div>
        <div className="nav-title">Categories</div>
        <div className={"nav-item " + (active==='요약'?'active':'')} onClick={()=>setActive('요약')}>📊 요약</div>
        <div className={"nav-item " + (active==='전기'?'active':'')} onClick={()=>setActive('전기')}>⚡ 전기</div>
        <div className={"nav-item " + (active==='수도'?'active':'')} onClick={()=>setActive('수도')}>🚰 수도</div>
        <div className={"nav-item " + (active==='가스-LPG'?'active':'')} onClick={()=>setActive('가스-LPG')}>🔥 가스-LPG</div>
        <div className={"nav-item " + (active==='가스-LN2'?'active':'')} onClick={()=>setActive('가스-LN2')}>❄️ 가스-LN2</div>
        <div className={"nav-item " + (active==='데이터'?'active':'')} onClick={()=>setActive('데이터')}>📝 데이터 입력</div>
      </aside>

      <ErrorBoundary>
        <main>
          <div className="toolbar">
            <div className="tabs">
              <Tab id="요약" label="요약" />
              <Tab id="전기" label="전기" />
              <Tab id="수도" label="수도" />
              <Tab id="가스-LPG" label="가스-LPG" />
              <Tab id="가스-LN2" label="가스-LN2" />
              <Tab id="데이터" label="데이터 입력" />
            </div>
            <div style={{flex:1}} />
            
          </div>

          {active==='요약' && (
            <>
              <CategoryHeader title="요약 화면" />
              <div className="grid">
                <div className="card" style={{gridColumn:'span 6'}}>
                  <h3>현재 단가</h3>
                  <div style={{display:'grid',gridTemplateColumns:'repeat(2,1fr)',gap:10}}>
                    <div className="kpi"><div className="label">전기</div><div className="big">{eff.electricity} KRW/kWh</div></div>
                    <div className="kpi"><div className="label">수도</div><div className="big">{eff.water} KRW/m³</div></div>
                    <div className="kpi"><div className="label">LPG</div><div className="big">{eff.lpg} KRW/kg</div></div>
                    <div className="kpi"><div className="label">LN2</div><div className="big">{eff.ln2} KRW/kg</div></div>
                  </div>
                </div>
                <div className="card" style={{gridColumn:'span 6'}}>
                  <h3>빠른 작업</h3>
                  <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:10}}>
                    <button className="btn ghost" onClick={()=>location.reload()}>데이터 새로고침</button>
                    <button className="btn ghost" onClick={()=>window.print()}>보고서 내보내기</button>
                  </div>
                  <div className="muted" style={{marginTop:8}}>자동 순환: 무입력 10분 후 시작, 1분 간격 전환</div>
                </div>
              </div>
            </>
          )}

          {active==='전기' && (<><CategoryHeader title="전기 화면" /><UtilityPanel unit="kWh" daily={series.elec.daily} monthly={series.elec.monthly} price={eff.electricity} kindForCO2="electricity" /></>)}
          {active==='수도' && (<><CategoryHeader title="수도 화면" /><UtilityPanel unit="m³" daily={series.water.daily} monthly={series.water.monthly} price={eff.water} kindForCO2="water" /></>)}
          {active==='가스-LPG' && (<><CategoryHeader title="가스 - LPG" /><UtilityPanel unit="kg" daily={series.lpg.daily} monthly={series.lpg.monthly} price={eff.lpg} kindForCO2="lpg" /></>)}
          {active==='가스-LN2' && (<><CategoryHeader title="가스 - LN2" /><UtilityPanel unit="kg" daily={series.ln2.daily} monthly={series.ln2.monthly} price={eff.ln2} kindForCO2="ln2" /></>)}
          {active==='데이터' && (<><CategoryHeader title="데이터 입력" /><DataEditor onApplied={()=>location.reload()} /></>)}
        </main>
      </ErrorBoundary>
    </div>
  )
}

{active==='변압기' && (
  <>
    <CategoryHeader title="변압기별 사용량" />
    <TransformersPanel
      weather={weather}
      dataMap={store.usage.transformers}
    />
  </>
)}

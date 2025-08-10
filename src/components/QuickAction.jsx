import React from 'react'
export default function QuickAction({ title, desc, onClick, kind='ghost' }) {
  return (<div className="card"><h3 style={{marginTop:0}}>{title}</h3><div className="muted">{desc}</div><div style={{marginTop:8}}><button className={"btn " + (kind==='ghost'?'ghost':'')} onClick={onClick}>실행</button></div></div>)
}

// // import { useEffect, useState } from 'react';
// // import { useNavigate } from 'react-router-dom';
// // import { api } from '../../api/client';
// // import { Kpi, ProgressRow, Badge, LoadingPage, Empty, pctColors } from '../../components/ui';
// // import { useToast } from '../../components/Toast';

// // const CATS = [
// //   ['tool', 'Tool'],
// //   ['concepts', 'Concepts'],
// //   ['practical', 'Practical'],
// //   ['advanced', 'Advanced'],
// // ];
// // const CAT_SHORT = ['T', 'C', 'W', 'E'];

// // const AREAS = [
// //   ['materials', 'Training'],
// //   ['checklist', 'Concept'],
// //   ['writeup', 'Writeup'],
// //   ['ppt', 'Exercise'],
// // ];

// // export default function CohortDashboard() {
// //   const [data, setData] = useState(null);
// //   const [loading, setLoading] = useState(true);
// //   const [areaDomain, setAreaDomain] = useState('all');
// //   const { toastError } = useToast();
// //   const nav = useNavigate();

// //   const load = async () => {
// //     setLoading(true);
// //     try {
// //       setData(await api.cohort());
// //     } catch (e) {
// //       toastError(e);
// //     } finally {
// //       setLoading(false);
// //     }
// //   };
// //   useEffect(() => {
// //     load();
// //   }, []);

// //   if (loading) return <LoadingPage />;
// //   if (!data) return <Empty>No data available.</Empty>;
// //   const { kpis, rows, domainAverages, areaAverages = {}, areaAveragesByDomain = {}, areaDomains = [], flagged } = data;
// //   const areaVals = areaDomain === 'all' ? areaAverages : (areaAveragesByDomain[areaDomain] || {});
// //   const domainKeys = rows.length ? Object.keys(rows[0].domains) : [];

// //   return (
// //     <>
// //       <div className="page-head">
// //         <h1>Training overview</h1>
// //         <p>Live rollup computed from every engineer’s saved progress.</p>
// //       </div>

// //       <div className="grid grid-4">
// //         <Kpi icon="👥" value={kpis.cohortSize} label="Engineers in cohort" />
// //         <Kpi icon="✅" value={`${kpis.avgCompletion}%`} label="Avg completion (active)" />
// //         <Kpi icon="🗂️" value={`${kpis.domainsWithTrainees} / ${kpis.totalDomains}`} label="Domains with trainees" />
// //         <Kpi icon="⚠️" value={kpis.below20} label="Below 20% overall" />
// //       </div>

// //       <div className="grid grid-2" style={{ marginTop: 16 }}>

// //         <div className="card pad-lg">
// //           <div className="section-title" style={{ margin: '0 0 14px' }}>Average completion by domain</div>

// //           {(() => {
// //             const allDomains = {};
// //             (rows || []).forEach((row) => {
// //               Object.entries(row.domains || {}).forEach(([k, d]) => { allDomains[k] = d.name || k; });
// //             });
// //             const keys = Object.keys(allDomains);
// //             if (keys.length === 0) return <p className="muted" style={{ fontSize: 13 }}>No domains yet.</p>;
// //             return keys
// //               .sort((a, b) => allDomains[a].localeCompare(allDomains[b]))
// //               .map((k) => (
// //                 <ProgressRow key={k} label={allDomains[k]} value={domainAverages[k] ?? 0} navy />
// //               ));
// //           })()}

// //         </div>

// //         <div className="card pad-lg">
// //           <div className="row" style={{ justifyContent: 'space-between', alignItems: 'center', margin: '0 0 14px' }}>
// //             <div className="section-title" style={{ margin: 0 }}>Average completion</div>
// //             <select className="select" style={{ maxWidth: 200 }} value={areaDomain} onChange={(e) => setAreaDomain(e.target.value)}>
// //               <option value="all">All domains</option>
// //               {areaDomains.map((d) => (
// //                 <option key={d.key} value={d.key}>{d.name}</option>
// //               ))}
// //             </select>
// //           </div>
// //           {AREAS.map(([k, label]) => (
// //             <ProgressRow key={k} label={label} value={areaVals[k] ?? 0} />
// //           ))}
// //         </div>
// //       </div>

// //       {flagged && flagged.length > 0 && (
// //         <>
// //           <div className="section-title">🚩 Flagged for follow-up</div>
// //            <div className="card" style={{ padding: '6px 20px', maxHeight: 320, overflowY: 'auto' }}>
// //             {flagged.map((f) => (
// //               <div className="list-row" key={f.id}>
// //                 <div style={{ flex: 1 }}>
// //                   <div className="li-title">
// //                     <button className="btn link" onClick={() => nav(`/employee/${f.id}`)}>
// //                       {f.name}
// //                     </button>
// //                   </div>
// //                   <div className="li-sub">
// //                     Training {f.best && f.best.val >= 0 ? f.best.val : 0}% · enrolled {f.days}d ago
// //                   </div>
// //                 </div>
// //                 <Badge kind="danger">Follow up</Badge>
// //               </div>
// //             ))}
// //           </div>
// //         </>
// //       )}

// //       <div className="section-title">Engineer grid</div>
// //       <p className="muted" style={{ fontSize: 12, margin: '-6px 0 10px' }}>
// //         T = Training · C = Tools & Concepts · W = WriteUp · E = Excercise · Ovr = Overall. Click a name for the full breakdown.
// //       </p>
// //       {rows.length === 0 ? (
// //         <Empty>No engineers registered yet.</Empty>
// //       ) : (
// //             <div className="table-wrap cohort-grid" style={{ maxHeight: 520, overflow: 'auto' }}>
// //           <table className="data">
// //             <thead>
// //               <tr>
// //                 <th className="name-cell" style={{ textAlign: 'left' }}>Engineer</th>
// //                 <th>Days</th>
// //                 {domainKeys.map((dk) => (
// //                   <th key={dk} colSpan={5}>
// //                     {rows[0].domains[dk].name}
// //                   </th>
// //                 ))}
// //               </tr>
// //               <tr>
// //                 <th className="name-cell" style={{ textAlign: 'left' }} />
// //                 <th />
// //                 {domainKeys.map((dk) =>
// //                   [...CAT_SHORT, 'Ovr'].map((s, i) => <th key={dk + i}>{s}</th>)
// //                 )}
// //               </tr>
// //             </thead>
// //             <tbody>
// //               {rows.map((r) => (
// //                 <tr key={r.id}>
// //                   <td className="name-cell">
// //                     <button className="btn link" onClick={() => nav(`/employee/${r.id}`)}>
// //                       {r.name}
// //                     </button>
// //                   </td>
// //                   <td style={{ fontWeight: 700, color: 'var(--navy)' }}>{r.daysEnrolled}</td>
// //                   {domainKeys.map((dk) => {
// //                     const d = r.domains[dk];
// //                     const vals = [d.tool, d.concepts, d.practical, d.advanced, d.overall];
// //                     return vals.map((v, i) => {
// //                       const c = pctColors(v);
// //                       return (
// //                         <td key={dk + i}>
// //                           <span className="cell-pill" style={{ background: c.bg, color: c.fg }}>
// //                             {v == null ? '–' : v}
// //                           </span>
// //                         </td>
// //                       );
// //                     });
// //                   })}
// //                 </tr>
// //               ))}
// //             </tbody>
// //           </table>
// //         </div>
// //       )}

// //         <style>{`
// //         .cohort-grid thead tr:first-child th { position: sticky; top: 0; z-index: 2; background: #f8fafc; }
// //         .cohort-grid thead tr:nth-child(2) th { position: sticky; top: 37px; z-index: 2; background: #f8fafc; }
// //         .cohort-grid thead .name-cell { z-index: 3; }
// //       `}</style>
// //     </>
// //   );
// // }

// import { useEffect, useMemo, useState } from 'react';
// import { useNavigate } from 'react-router-dom';
// import { api } from '../../api/client';
// import { Kpi, ProgressRow, Badge, LoadingPage, Empty, pctColors } from '../../components/ui';
// import { useToast } from '../../components/Toast';

// const CAT_SHORT = ['T', 'C', 'W', 'E'];

// const AREAS = [
//   ['materials', 'Training'],
//   ['checklist', 'Concept'],
//   ['writeup', 'Writeup'],
//   ['ppt', 'Exercise'],
// ];

// const DOMAIN_BOXES = [
//   ['materialsPct', 'Training'],
//   ['checklistPct', 'Concept'],
//   ['writeupPct', 'Writeup'],
//   ['exercisePct', 'Exercise'],
// ];

// function ScoreBox({ label, value }) {
//   const c = pctColors(value);
//   return (
//     <div
//       style={{
//         minWidth: 92,
//         padding: '8px 10px',
//         borderRadius: 10,
//         background: c.bg,
//         color: c.fg,
//         textAlign: 'center',
//       }}
//     >
//       <div style={{ fontSize: 11, fontWeight: 600, opacity: 0.85 }}>{label}</div>
//       <div style={{ fontSize: 18, fontWeight: 800 }}>{value == null ? '–' : `${value}%`}</div>
//     </div>
//   );
// }

// function DomainView({ rows, domainKey, nav }) {
//   const [q, setQ] = useState('');
//   const [sort, setSort] = useState('name');

//   const enrolled = useMemo(
//     () =>
//       rows
//         .map((r) => ({ ...r, d: r.domains[domainKey] }))
//         .filter((r) => r.d && ((r.assignedDomains || []).includes(String(r.d.domainId)) || r.d.started)),
//     [rows, domainKey]
//   );

//   const overallOf = (r) => r.d.overall ?? 0;
//   const avgCompletion = enrolled.length ? Math.round(enrolled.reduce((a, r) => a + overallOf(r), 0) / enrolled.length) : 0;
//   const below20 = enrolled.filter((r) => overallOf(r) < 20).length;
//   const areaAvg = (key) => {
//     const vals = enrolled.map((r) => r.d[key]).filter((v) => v != null);
//     return vals.length ? Math.round(vals.reduce((a, b) => a + b, 0) / vals.length) : 0;
//   };

//   const s = q.trim().toLowerCase();
//   const shown = enrolled
//     .filter((r) => !s || String(r.name).toLowerCase().includes(s) || String(r.employeeCode || '').toLowerCase().includes(s))
//     .sort((a, b) =>
//       sort === 'low' ? overallOf(a) - overallOf(b) : sort === 'high' ? overallOf(b) - overallOf(a) : String(a.name).localeCompare(String(b.name))
//     );

//   return (
//     <>
//       <div className="grid grid-4">
//         <Kpi icon="👥" value={enrolled.length} label="Engineers enrolled in domain" />
//         <Kpi icon="✅" value={`${avgCompletion}%`} label="Average completion" />
//         <Kpi icon="⚠️" value={below20} label="Below 20% overall" />
//         <Kpi icon="🏁" value={enrolled.filter((r) => overallOf(r) >= 80).length} label="80% or above" />
//       </div>

//       <div className="card pad-lg" style={{ marginTop: 16 }}>
//         <div className="section-title" style={{ margin: '0 0 14px' }}>Average completion in this domain</div>
//         {AREAS.map(([, label], i) => (
//           <ProgressRow key={label} label={label} value={areaAvg(DOMAIN_BOXES[i][0])} />
//         ))}
//       </div>

//       <div className="row" style={{ justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap', margin: '22px 0 10px' }}>
//         <div className="section-title" style={{ margin: 0 }}>Engineers ({shown.length})</div>
//         <div className="row" style={{ gap: 8, flexWrap: 'wrap' }}>
//           <input
//             className="input"
//             style={{ maxWidth: 260 }}
//             placeholder="Search name or employee ID…"
//             value={q}
//             onChange={(e) => setQ(e.target.value)}
//           />
//           <select className="select" style={{ maxWidth: 180 }} value={sort} onChange={(e) => setSort(e.target.value)}>
//             <option value="name">Sort: name</option>
//             <option value="low">Sort: lowest first</option>
//             <option value="high">Sort: highest first</option>
//           </select>
//         </div>
//       </div>

//       {enrolled.length === 0 ? (
//         <Empty>No engineers are enrolled in this domain yet.</Empty>
//       ) : shown.length === 0 ? (
//         <Empty>No engineers match your search.</Empty>
//       ) : (
//         <div className="card" style={{ padding: '6px 16px', maxHeight: 560, overflowY: 'auto' }}>
//           {shown.map((r) => (
//             <div key={r.id} className="list-row" style={{ alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
//               <div style={{ flex: 1, minWidth: 180 }}>
//                 <div className="li-title">
//                   <button className="btn link" onClick={() => nav(`/employee/${r.id}`)}>
//                     {r.name}
//                   </button>
//                 </div>
//                 <div className="li-sub">
//                   {r.employeeCode || '—'} · {r.daysEnrolled} days enrolled
//                   {overallOf(r) < 20 && (
//                     <span style={{ marginLeft: 8 }}>
//                       <Badge kind="danger">Below 20%</Badge>
//                     </span>
//                   )}
//                 </div>
//               </div>
//               <div className="row" style={{ gap: 8, flexWrap: 'wrap' }}>
//                 {DOMAIN_BOXES.map(([key, label]) => (
//                   <ScoreBox key={key} label={label} value={r.d[key]} />
//                 ))}
//                 <ScoreBox label="Overall" value={r.d.overall} />
//               </div>
//             </div>
//           ))}
//         </div>
//       )}
//     </>
//   );
// }

// export default function CohortDashboard() {
//   const [data, setData] = useState(null);
//   const [loading, setLoading] = useState(true);
//   const [areaDomain, setAreaDomain] = useState('all');
//   const [domainFilter, setDomainFilter] = useState('all');
//   const { toastError } = useToast();
//   const nav = useNavigate();

//   const load = async () => {
//     setLoading(true);
//     try {
//       setData(await api.cohort());
//     } catch (e) {
//       toastError(e);
//     } finally {
//       setLoading(false);
//     }
//   };
//   useEffect(() => {
//     load();
//   }, []);

//   if (loading) return <LoadingPage />;
//   if (!data) return <Empty>No data available.</Empty>;
//   const { kpis, rows, domainAverages, areaAverages = {}, areaAveragesByDomain = {}, areaDomains = [], flagged } = data;
//   const areaVals = areaDomain === 'all' ? areaAverages : (areaAveragesByDomain[areaDomain] || {});
//   const domainKeys = rows.length ? Object.keys(rows[0].domains) : [];
//   const domainOptions = domainKeys
//     .map((k) => ({ key: k, name: rows[0].domains[k].name || k }))
//     .sort((a, b) => a.name.localeCompare(b.name));
//   const selectedName = domainOptions.find((d) => d.key === domainFilter)?.name;
//   const visibleDomainKeys =
//   domainFilter === 'all'
//     ? domainKeys
//     : domainKeys.filter((dk) => dk === domainFilter);

//   return (
//     <>
//       <div className="page-head" style={{ display: 'flex', alignItems: 'flex-end', gap: 12, flexWrap: 'wrap' }}>
//         <div style={{ flex: 1 }}>
//           <h1>Cohort overview{selectedName ? ` — ${selectedName}` : ''}</h1>
//           <p>
//             {selectedName
//               ? 'Engineers enrolled in this domain and their progress in each area.'
//               : 'Live rollup computed from every engineer’s saved progress.'}
//           </p>
//         </div>
//         <select className="select" style={{ maxWidth: 240 }} value={domainFilter} onChange={(e) => setDomainFilter(e.target.value)}>
//           <option value="all">All domains</option>
//           {domainOptions.map((d) => (
//             <option key={d.key} value={d.key}>{d.name}</option>
//           ))}
//         </select>
//       </div>

//       {domainFilter !== 'all' ? (
//         <DomainView rows={rows} domainKey={domainFilter} nav={nav} />
//       ) : (
//         <>
//           <div className="grid grid-4">
//             <Kpi icon="👥" value={kpis.cohortSize} label="Engineers in cohort" />
//             <Kpi icon="✅" value={`${kpis.avgCompletion}%`} label="Avg completion (active)" />
//             <Kpi icon="🗂️" value={`${kpis.domainsWithTrainees} / ${kpis.totalDomains}`} label="Domains with trainees" />
//             <Kpi icon="⚠️" value={kpis.below20} label="Below 20% overall" />
//           </div>

//           <div className="grid grid-2" style={{ marginTop: 16 }}>
//             <div className="card pad-lg">
//               <div className="section-title" style={{ margin: '0 0 14px' }}>Average completion by domain</div>
//               {(() => {
//                 const allDomains = {};
//                 (rows || []).forEach((row) => {
//                   Object.entries(row.domains || {}).forEach(([k, d]) => { allDomains[k] = d.name || k; });
//                 });
//                 const keys = Object.keys(allDomains);
//                 if (keys.length === 0) return <p className="muted" style={{ fontSize: 13 }}>No domains yet.</p>;
//                 return keys
//                   .sort((a, b) => allDomains[a].localeCompare(allDomains[b]))
//                   .map((k) => <ProgressRow key={k} label={allDomains[k]} value={domainAverages[k] ?? 0} navy />);
//               })()}
//             </div>

//             <div className="card pad-lg">
//               <div className="row" style={{ justifyContent: 'space-between', alignItems: 'center', margin: '0 0 14px' }}>
//                 <div className="section-title" style={{ margin: 0 }}>Average completion</div>
//                 <select className="select" style={{ maxWidth: 200 }} value={areaDomain} onChange={(e) => setAreaDomain(e.target.value)}>
//                   <option value="all">All domains</option>
//                   {areaDomains.map((d) => (
//                     <option key={d.key} value={d.key}>{d.name}</option>
//                   ))}
//                 </select>
//               </div>
//               {AREAS.map(([k, label]) => (
//                 <ProgressRow key={k} label={label} value={areaVals[k] ?? 0} />
//               ))}
//             </div>
//           </div>

//           {/* {flagged && flagged.length > 0 && (
//             <>
//               <div className="section-title">🚩 Flagged for follow-up</div>
//               <div className="card" style={{ padding: '6px 20px', maxHeight: 320, overflowY: 'auto' }}>
//                 {flagged.map((f) => (
//                   <div className="list-row" key={f.id}>
//                     <div style={{ flex: 1 }}>
//                       <div className="li-title">
//                         <button className="btn link" onClick={() => nav(`/employee/${f.id}`)}>
//                           {f.name}
//                         </button>
//                       </div>
//                       <div className="li-sub">
//                         Training {f.best && f.best.val >= 0 ? f.best.val : 0}% · enrolled {f.days}d ago
//                       </div>
//                     </div>
//                     <Badge kind="danger">Follow up</Badge>
//                   </div>
//                 ))}
//               </div>
//             </>
//           )} */}

//          <div
//   className="row"
//   style={{
//     justifyContent: 'space-between',
//     alignItems: 'center',
//     flexWrap: 'wrap',
//     gap: 12,
//     marginBottom: 10
//   }}
// >
//   <div>
//     <div className="section-title" style={{ margin: 0 }}>Engineer grid</div>
//     <p className="muted" style={{ fontSize: 12, margin: '5px 0 0' }}>
//       T = Training · C = Concepts · W = WriteUp · E = Exercise · Ovr = Overall
//     </p>
//   </div>

//   <select
//     className="select"
//     style={{ maxWidth: 240 }}
//     value={domainFilter}
//     onChange={(e) => setDomainFilter(e.target.value)}
//   >
//     <option value="all">All domains</option>
//     {domainOptions.map((d) => (
//       <option key={d.key} value={d.key}>{d.name}</option>
//     ))}
//   </select>
// </div>
//           {rows.length === 0 ? (
//             <Empty>No engineers registered yet.</Empty>
//           ) : (
//             <div className="table-wrap cohort-grid" style={{ maxHeight: 520, overflow: 'auto' }}>
//               <table className="data">
//                 <thead>
//                   <tr>
//                     <th className="name-cell" style={{ textAlign: 'left' }}>Engineer</th>
//                     <th>Days</th>
//                     {visibleDomainKeys.map((dk) => (
//                       <th key={dk} colSpan={5}>
//                         {rows[0].domains[dk].name}
//                       </th>
//                     ))}
//                   </tr>
//                   <tr>
//                     <th className="name-cell" style={{ textAlign: 'left' }} />
//                     <th />
//                     {domainKeys.map((dk) => [...CAT_SHORT, 'Ovr'].map((s, i) => <th key={dk + i}>{s}</th>))}
//                   </tr>
//                 </thead>
//                 <tbody>
//                   {rows.map((r) => (
//                     <tr key={r.id}>
//                       <td className="name-cell">
//                         <button className="btn link" onClick={() => nav(`/employee/${r.id}`)}>
//                           {r.name}
//                         </button>
//                       </td>
//                       <td style={{ fontWeight: 700, color: 'var(--navy)' }}>{r.daysEnrolled}</td>
//                       {domainKeys.map((dk) => {
//                         const d = r.domains[dk];
//                         const vals = [d.tool, d.concepts, d.practical, d.advanced, d.overall];
//                         return vals.map((v, i) => {
//                           const c = pctColors(v);
//                           return (
//                             <td key={dk + i}>
//                               <span className="cell-pill" style={{ background: c.bg, color: c.fg }}>
//                                 {v == null ? '–' : v}
//                               </span>
//                             </td>
//                           );
//                         });
//                       })}
//                     </tr>
//                   ))}
//                 </tbody>
//               </table>
//             </div>
//           )}
//         </>
//       )}

//       <style>{`
//         .cohort-grid thead tr:first-child th { position: sticky; top: 0; z-index: 2; background: #f8fafc; }
//         .cohort-grid thead tr:nth-child(2) th { position: sticky; top: 37px; z-index: 2; background: #f8fafc; }
//         .cohort-grid thead .name-cell { z-index: 3; }
//       `}</style>
//     </>
//   );
// }

import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../../api/client";
import {
  Kpi,
  ProgressRow,
  LoadingPage,
  Empty,
  pctColors,
} from "../../components/ui";
import { useToast } from "../../components/Toast";

let cohortCache = null;
let cohortRequest = null;

function getCohortData(forceRefresh = false) {
  if (!forceRefresh && cohortCache) {
    return Promise.resolve(cohortCache);
  }

  if (!forceRefresh && cohortRequest) {
    return cohortRequest;
  }

  const request = api
    .cohort()
    .then((result) => {
      if (cohortRequest === request) {
        cohortCache = result;
      }

      return result;
    })
    .finally(() => {
      if (cohortRequest === request) {
        cohortRequest = null;
      }
    });

  cohortRequest = request;
  return request;
}

const CAT_SHORT = ["T", "C", "W", "E", "Ovr"];

const AREAS = [
  ["materials", "Training"],
  ["checklist", "Concept"],
  ["writeup", "Writeup"],
  ["ppt", "Exercise"],
];

// Reuse an in-flight request if React StrictMode mounts the page twice.
// let cohortRequest = null;

// function fetchCohort() {
//   if (!cohortRequest) {
//     cohortRequest = api.cohort().finally(() => {
//       cohortRequest = null;
//     });
//   }

//   return cohortRequest;
// }

export default function CohortDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [areaDomain, setAreaDomain] = useState("all");
  const [gridDomain, setGridDomain] = useState("all");
  const [refreshing, setRefreshing] = useState(false);

  const load = async (forceRefresh = false) => {
    if (forceRefresh) {
      setRefreshing(true);
    } else if (!cohortCache) {
      setLoading(true);
    }

    try {
      const result = await getCohortData(forceRefresh);
      setData(result);
    } catch (error) {
      toastError(error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    let active = true;

    if (cohortCache) {
      setData(cohortCache);
      setLoading(false);
    } else {
      getCohortData()
        .then((result) => {
          if (active) setData(result);
        })
        .catch((error) => {
          if (active) toastError(error);
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    }

    return () => {
      active = false;
    };
  }, []);
  const { toastError } = useToast();
  const nav = useNavigate();

  useEffect(() => {
    let active = true;

    // const load = async () => {
    //   try {
    //     const result = await fetchCohort();

    //     if (active) {
    //       setData(result);
    //     }
    //   } catch (error) {
    //     if (active) {
    //       toastError(error);
    //     }
    //   } finally {
    //     if (active) {
    //       setLoading(false);
    //     }
    //   }
    // };

    const load = async (isRefresh = false) => {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      try {
        const result = await api.cohort();
        setData(result);
      } catch (error) {
        toastError(error);
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    };

    load();

    return () => {
      active = false;
    };
  }, []);

  // Calculate domain names and keys only when the API data changes.
  const rows = data?.rows || [];
  const kpis = data?.kpis || {};
  const domainAverages = data?.domainAverages || {};
  const areaAverages = data?.areaAverages || {};
  const areaAveragesByDomain = data?.areaAveragesByDomain || {};
  const areaDomains = data?.areaDomains || [];

  const domainOptions = useMemo(() => {
    const domains = new Map();

    rows.forEach((row) => {
      Object.entries(row.domains || {}).forEach(([key, domain]) => {
        if (!domains.has(key)) {
          domains.set(key, {
            key,
            name: domain?.name || key,
          });
        }
      });
    });

    return Array.from(domains.values()).sort((a, b) =>
      a.name.localeCompare(b.name),
    );
  }, [rows]);

  const domainKeys = useMemo(
    () => domainOptions.map((domain) => domain.key),
    [domainOptions],
  );

  // This filter affects only the Engineer Grid.
  const visibleDomainKeys = useMemo(
    () =>
      gridDomain === "all"
        ? domainKeys
        : domainKeys.filter((key) => key === gridDomain),
    [domainKeys, gridDomain],
  );

  const areaVals =
    areaDomain === "all"
      ? areaAverages
      : areaAveragesByDomain[areaDomain] || {};

  const averageDomains = useMemo(
    () =>
      domainOptions.map((domain) => ({
        ...domain,
        average: domainAverages[domain.key] ?? 0,
      })),
    [domainOptions, domainAverages],
  );

  if (loading) {
    return <LoadingPage />;
  }

  if (!data) {
    return <Empty>No data available.</Empty>;
  }

  return (
    <>
      {/* PAGE HEADER */}
      <div
        className="page-head row"
        style={{
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 12,
        }}
      >
        <div>
          <h1>Cohort overview</h1>
          <p>Live rollup computed from every engineer’s saved progress.</p>
        </div>

        <button
          className="btn btn-primary"
          onClick={() => load(true)}
          disabled={refreshing}
        >
          {refreshing ? "Refreshing..." : "↻ Refresh"}
        </button>
      </div>

      {/* COHORT KPI CARDS */}
      <div className="grid grid-4">
        <Kpi
          icon="👥"
          value={kpis.cohortSize ?? 0}
          label="Engineers in cohort"
        />

        <Kpi
          icon="✅"
          value={`${kpis.avgCompletion ?? 0}%`}
          label="Avg completion (active)"
        />

        <Kpi
          icon="🗂️"
          value={`${kpis.domainsWithTrainees ?? 0} / ${kpis.totalDomains ?? 0}`}
          label="Domains with trainees"
        />

        <Kpi icon="⚠️" value={kpis.below20 ?? 0} label="Below 20% overall" />
      </div>

      {/* AVERAGE COMPLETION */}
      <div className="grid grid-2" style={{ marginTop: 16 }}>
        <div className="card pad-lg">
          <div className="section-title" style={{ margin: "0 0 14px" }}>
            Average completion by domain
          </div>

          {averageDomains.length === 0 ? (
            <p className="muted" style={{ fontSize: 13 }}>
              No domains yet.
            </p>
          ) : (
            averageDomains.map((domain) => (
              <ProgressRow
                key={domain.key}
                label={domain.name}
                value={domain.average}
                navy
              />
            ))
          )}
        </div>

        <div className="card pad-lg">
          <div
            className="row"
            style={{
              justifyContent: "space-between",
              alignItems: "center",
              gap: 10,
              marginBottom: 14,
              flexWrap: "wrap",
            }}
          >
            <div className="section-title" style={{ margin: 0 }}>
              Average completion
            </div>

            <select
              className="select"
              style={{ maxWidth: 200 }}
              value={areaDomain}
              onChange={(e) => setAreaDomain(e.target.value)}
            >
              <option value="all">All domains</option>

              {areaDomains.map((domain) => (
                <option key={domain.key} value={domain.key}>
                  {domain.name}
                </option>
              ))}
            </select>
          </div>

          {AREAS.map(([key, label]) => (
            <ProgressRow key={key} label={label} value={areaVals[key] ?? 0} />
          ))}
        </div>
      </div>

      {/* ENGINEER GRID */}
      <div
        className="row"
        style={{
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 12,
          marginTop: 24,
          marginBottom: 10,
        }}
      >
        <div>
          <div className="section-title" style={{ margin: 0 }}>
            Engineer grid
          </div>

          <p className="muted" style={{ fontSize: 12, margin: "5px 0 0" }}>
            T = Training · C = Concepts · W = WriteUp · E = Exercise · Ovr =
            Overall
          </p>
        </div>

        {/* DOMAIN FILTER */}
        <select
          className="select"
          style={{ maxWidth: 240 }}
          value={gridDomain}
          onChange={(e) => setGridDomain(e.target.value)}
        >
          <option value="all">All domains</option>

          {domainOptions.map((domain) => (
            <option key={domain.key} value={domain.key}>
              {domain.name}
            </option>
          ))}
        </select>
      </div>

      {/* ENGINEER TABLE */}
      {rows.length === 0 ? (
        <Empty>No engineers registered yet.</Empty>
      ) : (
        <div
          className="table-wrap cohort-grid"
          style={{
            maxHeight: 520,
            overflow: "auto",
          }}
        >
          <table className="data">
            <thead>
              {/* DOMAIN HEADERS */}
              <tr>
                <th
                  className="name-cell"
                  style={{ textAlign: "left" }}
                  rowSpan={2}
                >
                  Engineer
                </th>

                <th rowSpan={2}>Days</th>

                {visibleDomainKeys.map((domainKey) => {
                  const domain = domainOptions.find(
                    (item) => item.key === domainKey,
                  );

                  return (
                    <th key={domainKey} colSpan={5}>
                      {domain?.name || domainKey}
                    </th>
                  );
                })}
              </tr>

              {/* CATEGORY HEADERS */}
              <tr>
                {visibleDomainKeys.map((domainKey) =>
                  CAT_SHORT.map((shortName, index) => (
                    <th key={`${domainKey}-${index}`}>{shortName}</th>
                  )),
                )}
              </tr>
            </thead>

            <tbody>
              {rows.map((row) => (
                <tr key={row.id}>
                  <td className="name-cell">
                    <button
                      className="btn link"
                      onClick={() => nav(`/employee/${row.id}`)}
                    >
                      {row.name}
                    </button>
                  </td>

                  <td
                    style={{
                      fontWeight: 700,
                      color: "var(--navy)",
                    }}
                  >
                    {row.daysEnrolled ?? 0}
                  </td>

                  {/* ONLY RENDER SELECTED DOMAIN CELLS */}
                  {visibleDomainKeys.map((domainKey) => {
                    const domain = row.domains?.[domainKey];

                    const values = [
                      domain?.tool,
                      domain?.concepts,
                      domain?.practical,
                      domain?.advanced,
                      domain?.overall,
                    ];

                    return values.map((value, index) => {
                      const colors = pctColors(value);

                      return (
                        <td key={`${domainKey}-${index}`}>
                          <span
                            className="cell-pill"
                            style={{
                              background: colors.bg,
                              color: colors.fg,
                            }}
                          >
                            {value == null ? "–" : value}
                          </span>
                        </td>
                      );
                    });
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <style>{`
        .cohort-grid thead tr:first-child th {
          position: sticky;
          top: 0;
          z-index: 2;
          background: #f8fafc;
        }

        .cohort-grid thead tr:nth-child(2) th {
          position: sticky;
          top: 37px;
          z-index: 2;
          background: #f8fafc;
        }

        .cohort-grid thead .name-cell {
          z-index: 3;
        }
      `}</style>
    </>
  );
}

import { useState, useRef, useMemo } from "react";

const CAPS = [
  {id:"a",label:"a) Derechos humanos, igualdad y no discriminación"},
  {id:"b",label:"b) Seguridad pública y eficacia en funciones"},
  {id:"c",label:"c) Primeros auxilios y gestión de emergencias"},
  {id:"d",label:"d) Uso de elementos defensivos (DDHH)"},
  {id:"e",label:"e) Perspectiva de género"},
  {id:"f",label:"f) Probidad y transparencia"},
  {id:"g",label:"g) Sistema de justicia penal y coordinación"},
  {id:"h",label:"h) Defensa personal"},
  {id:"i",label:"i) Resolución alternativa y mediación de conflictos"},
  {id:"j",label:"j) Comunicaciones y sistema de comando de incidentes"},
  {id:"k",label:"k) Conducción y seguimiento vehicular (inspectores)"},
];
const ESCALAFONES = ["Directivos","Profesionales","Técnicos","Administrativos","Auxiliares","Jefatura"];
const CONTRATOS = ["Honorario","Suplencia","Contrata","Planta","Código del Trabajo"];
const TIPOS_FUNCION = ["Profesional","Técnico","Administrativo","Otro"];
const ESTADOS_CAP = ["Lograda","Sin terminar","Reprobado","Repetición","No aplica"];
const RES_DROGAS = ["Negativo","Positivo","Pendiente"];
const MOTIVOS_TERMINO = ["Renuncia voluntaria","Destitución","Incumplimiento de requisitos","Movimiento fuera de la dirección"];

const CAP_BG = {"Lograda":"#dcfce7","Sin terminar":"#fef9c3","Reprobado":"#fee2e2","Repetición":"#dbeafe","No aplica":"#f1f5f9"};
const CAP_TX = {"Lograda":"#166534","Sin terminar":"#854d0e","Reprobado":"#991b1b","Repetición":"#1e40af","No aplica":"#64748b"};
const DR_BG = {"Negativo":"#dcfce7","Positivo":"#fee2e2","Pendiente":"#fef9c3"};
const DR_TX = {"Negativo":"#166534","Positivo":"#991b1b","Pendiente":"#854d0e"};

const C = {
  primary:"#1e3a5f",primaryLight:"#2d5a9e",primaryXLight:"#e8f0fb",
  accent:"#2563eb",bg:"#f0f4f8",card:"#ffffff",border:"#dbe4ef",
  text:"#1e293b",textSec:"#64748b",textLight:"#94a3b8",
  success:"#16a34a",warning:"#d97706",danger:"#dc2626",
};

function emptyCaps(){ return Object.fromEntries(CAPS.map(c=>[c.id,[]])); }
function capEstado(regs){ if(!regs||regs.length===0)return "No aplica"; return regs[regs.length-1].estado||"No aplica"; }
function capLogradas(caps){ return CAPS.filter(c=>capEstado(caps?.[c.id])==="Lograda").length; }
function migrateCaps(caps){
  if(!caps) return emptyCaps();
  const r={};
  for(const c of CAPS){
    const v=caps[c.id];
    if(Array.isArray(v)) r[c.id]=v;
    else if(typeof v==="string"&&v!=="No aplica") r[c.id]=[{fecha:"",estado:v,obs:""}];
    else r[c.id]=[];
  }
  return r;
}

function emptyP(){
  return {id:Date.now(),rut:"",nombre:"",fechaNacimiento:"",fechaIngreso:"",fechaFunciones:"",
    historialFunciones:[],testDrogas:[],cargo:"",profesion:"",tipoFuncion:"",
    inspector:false,unidad:"",escalafon:"",grado:"",contrato:"",formacion:"",
    documentos:[],activo:true,motivoTermino:"",fechaTermino:"",capacitaciones:emptyCaps()};
}

function parseDate(s){if(!s)return"";const p=s.trim().split("-");if(p.length!==3)return"";const[a,b,c]=p;if(a.length===4)return s.trim();return`${c}-${b.padStart(2,"0")}-${a.padStart(2,"0")}`;}
function fmtRut(v){let r=v.replace(/[^0-9kK]/g,"");if(r.length>1)r=r.slice(0,-1).replace(/\B(?=(\d{3})+(?!\d))/g,".")+"-"+r.slice(-1);return r;}
function normRut(s){return(s||"").replace(/\./g,"").trim().toUpperCase();}
function ini(n){return(n||"?").split(" ").slice(0,2).map(w=>w[0]||"").join("").toUpperCase()||"?";}

const rawData=`1;12226008-9;Adones Bocaz Carlos Aliro;Sub. Direcc.Seguridad Publica;Contrata;Profesionales;5;Sí;Ingeniero en investigación policial;Encargado de Subdirección de Seguridad Pública;20-01-2025;20-01-2025
2;17386038-2;Alarcon Espinoza Flavio Alexander;Sub. Direcc.Seguridad Publica;Contrata;Administrativo;13;Sí;Enseñanza media completa;Operador trauma - Operativo: patrullero;01-02-2018;26-01-2022
3;18277455-3;Alvarez Ahumada Luis Ignacio;Sub. Direcc.Seguridad Publica;Contrata;Administrativo;13;Sí;Enseñanza media completa;Operativo: patrullero;01-01-2020;01-01-2020
4;14034991-7;Ancachay Orellana Carlos;Sub. Direcc.Seguridad Pública;Contrata;Administrativo;13;Sí;Enseñanza Media Completa;Operativo: patrullero;02-04-2026;02-04-2026
5;19115165-8;Arevalo Muñoz Jose;Sub. Direcc.Seguridad Pública;Contrata;Administrativo;13;Sí;Enseñanza Media Completa;Operativo: patrullero;06-04-2026;06-04-2026
44;17420219-2;Moreno Valdes Francisco Javier;Sub. Direcc.Seguridad Publica;Planta;Jefatura;10;Sí;Técnico Informática;Jefe de Departamento de Operaciones;01-12-2015;01-07-2023
94;18934203-9;Lopez González Natalia Paz;Sub Direcc.Fisc.Emer. y Seg.Interna;Planta;Profesionales;6;Sí;Periodista;Encargada Subdirección de Fiscalización;29-06-2021;12-06-2025
128;15670183-1;Aguilera Toro Hernán Enrique;Depto Administración de Servicios;Contrata;Administrativo;12;No;Enseñanza media completa;Coordinador de Radio Operadores/Supervisor;04-11-2019;04-11-2019
167;23955496-2;Nieto Garcia Jhoana Vanneza;Depto Estudios y proyectos;Planta;Jefatura;10;No;Psicóloga;Encargada de programa de reinserción social;15-06-2023;15-06-2023
173;11959526-6;Solis Rozas Raúl;Dirección Seguridad Pública;Planta;Directivos;3;No;Ingeniero en sistemas de información;Directivo;23-05-2022;23-05-2022
174;8584300-1;Gutierrez Urra Guillermina del Carmen;Dirección Seguridad Pública;Contrata;Administrativo;12;No;Enseñanza media;Secretaria;17-08-2022;17-08-2022`;

const initialData=rawData.trim().split("\n").map(line=>{
  const cols=line.split(";");
  const ins=(cols[7]||"").trim().toLowerCase();
  return{...emptyP(),id:Date.now()+Math.random(),
    rut:(cols[1]||"").trim().replace(/\./g,"").toUpperCase(),
    nombre:(cols[2]||"").trim(),unidad:(cols[3]||"").trim(),
    contrato:(cols[4]||"").trim(),escalafon:(cols[5]||"").trim(),
    grado:(cols[6]||"").trim(),inspector:["sí","si"].includes(ins),
    profesion:(cols[8]||"").trim(),tipoFuncion:(cols[9]||"").trim(),
    fechaIngreso:parseDate((cols[10]||"").trim()),
    fechaFunciones:parseDate((cols[11]||"").trim()),
  };
}).filter(p=>p.nombre&&p.rut);

const UNIS_DEFAULT=["Sub. Direcc.Seguridad Publica","Sub Direcc.Fisc.Emer. y Seg.Interna","Depto Administración de Servicios","Depto Estudios y proyectos","Dirección Seguridad Pública"];
const NAV=[{id:"dashboard",label:"Dashboard",icon:"📊"},{id:"lista",label:"Profesionales",icon:"👥"},{id:"unidades",label:"Unidades",icon:"🏢"}];

function load(k,fb){
  try{
    const v=localStorage.getItem(k);
    if(!v)return fb;
    const d=JSON.parse(v);
    if(Array.isArray(d)) return d.map(p=>({...p,capacitaciones:migrateCaps(p.capacitaciones),testDrogas:p.testDrogas||[],historialFunciones:p.historialFunciones||[],motivoTermino:p.motivoTermino||"",fechaTermino:p.fechaTermino||""}));
    return fb;
  }catch(e){return fb;}
}
function saveLS(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}

const emptyDroga=()=>({fecha:"",resultado:"Negativo",obs:"",certificado:false});
const emptyMov=()=>({fecha:"",unidadAnterior:"",unidadNueva:"",cargoAnterior:"",cargoNuevo:"",obs:""});
const emptyCapReg=()=>({fecha:"",estado:"Lograda",obs:""});

// CSS animations injected once
const ANIM_CSS=`
@keyframes cat-bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-5px)}}
@keyframes cat-blink{0%,85%,100%{transform:scaleY(1)}92%{transform:scaleY(0.08)}}
@keyframes cat-tail{0%,100%{transform:rotate(-20deg)}50%{transform:rotate(20deg)}}
@keyframes cat-ear{0%,100%{transform:rotate(0deg)}50%{transform:rotate(-8deg)}}
`;

function GuardFigure(){
  return(
    <div style={{display:"flex",justifyContent:"center",padding:"14px 0 8px"}}>
      <style>{ANIM_CSS}</style>
      <div style={{animation:"cat-bob 2s ease-in-out infinite",position:"relative",width:56,height:80}}>
        {/* orejas */}
        <div style={{position:"absolute",top:0,left:4,width:0,height:0,borderLeft:"8px solid transparent",borderRight:"8px solid transparent",borderBottom:"14px solid #f97316",animation:"cat-ear 2s ease-in-out infinite",transformOrigin:"bottom center"}}/>
        <div style={{position:"absolute",top:2,left:6,width:0,height:0,borderLeft:"5px solid transparent",borderRight:"5px solid transparent",borderBottom:"9px solid #fed7aa"}}/>
        <div style={{position:"absolute",top:0,right:4,width:0,height:0,borderLeft:"8px solid transparent",borderRight:"8px solid transparent",borderBottom:"14px solid #f97316",animation:"cat-ear 2s ease-in-out infinite 0.3s",transformOrigin:"bottom center"}}/>
        <div style={{position:"absolute",top:2,right:6,width:0,height:0,borderLeft:"5px solid transparent",borderRight:"5px solid transparent",borderBottom:"9px solid #fed7aa"}}/>
        {/* cabeza */}
        <div style={{position:"absolute",top:10,left:4,width:48,height:42,borderRadius:"50%",background:"#f97316",border:"2px solid #ea580c"}}>
          {/* cara interior */}
          <div style={{position:"absolute",top:8,left:6,right:6,bottom:6,borderRadius:"50%",background:"#fed7aa"}}/>
          {/* ojos */}
          <div style={{position:"absolute",top:14,left:10,width:8,height:10,borderRadius:"50%",background:"#1e3a5f",animation:"cat-blink 3.5s ease-in-out infinite",transformOrigin:"center"}}>
            <div style={{position:"absolute",top:2,left:2,width:3,height:3,borderRadius:"50%",background:"#fff"}}/>
          </div>
          <div style={{position:"absolute",top:14,right:10,width:8,height:10,borderRadius:"50%",background:"#1e3a5f",animation:"cat-blink 3.5s ease-in-out infinite 0.1s",transformOrigin:"center"}}>
            <div style={{position:"absolute",top:2,left:2,width:3,height:3,borderRadius:"50%",background:"#fff"}}/>
          </div>
          {/* nariz */}
          <div style={{position:"absolute",top:24,left:"50%",transform:"translateX(-50%)",width:6,height:5,borderRadius:"50% 50% 50% 50% / 60% 60% 40% 40%",background:"#f43f5e"}}/>
          {/* boca */}
          <div style={{position:"absolute",top:29,left:"50%",transform:"translateX(-50%)",fontSize:8,color:"#ea580c",fontWeight:700}}>w</div>
          {/* bigotes izq */}
          <div style={{position:"absolute",top:26,left:2,width:14,height:1,background:"#9a3412",borderRadius:2}}/>
          <div style={{position:"absolute",top:29,left:2,width:12,height:1,background:"#9a3412",borderRadius:2}}/>
          {/* bigotes der */}
          <div style={{position:"absolute",top:26,right:2,width:14,height:1,background:"#9a3412",borderRadius:2}}/>
          <div style={{position:"absolute",top:29,right:2,width:12,height:1,background:"#9a3412",borderRadius:2}}/>
        </div>
        {/* cuerpo */}
        <div style={{position:"absolute",top:48,left:8,width:40,height:28,borderRadius:"8px 8px 12px 12px",background:"#f97316",border:"2px solid #ea580c"}}>
          {/* barriga */}
          <div style={{position:"absolute",top:4,left:6,right:6,bottom:4,borderRadius:"50%",background:"#fed7aa"}}/>
        </div>
        {/* patas delanteras */}
        <div style={{position:"absolute",top:62,left:2,width:10,height:14,borderRadius:"4px 4px 8px 8px",background:"#f97316"}}/>
        <div style={{position:"absolute",top:62,right:2,width:10,height:14,borderRadius:"4px 4px 8px 8px",background:"#f97316"}}/>
        {/* cola */}
        <div style={{position:"absolute",top:52,right:-10,width:10,height:28,borderRadius:"0 10px 10px 0",background:"#f97316",transformOrigin:"top left",animation:"cat-tail 1.8s ease-in-out infinite"}}/>
        {/* puntita cola */}
        <div style={{position:"absolute",top:76,right:-14,width:10,height:10,borderRadius:"50%",background:"#fed7aa",transformOrigin:"top left",animation:"cat-tail 1.8s ease-in-out infinite"}}/>
      </div>
    </div>
  );
}

export default function App(){
  const [pros,setPros]=useState(()=>load("dsp_pro_v5",null)||initialData);
  const [unis,setUnis]=useState(()=>load("dsp_uni_v2",UNIS_DEFAULT));
  const [nav,setNav]=useState("dashboard");
  const [view,setView]=useState("lista");
  const [editData,setEditData]=useState(null);
  const [selId,setSelId]=useState(null);
  const [search,setSearch]=useState("");
  const [fU,setFU]=useState("");
  const [fI,setFI]=useState("");
  const [fC,setFC]=useState("");
  const [fA,setFA]=useState("activos");
  const [msg,setMsg]=useState("");
  const [editUni,setEditUni]=useState({idx:-1,val:""});
  const [newUni,setNewUni]=useState("");
  const [sideOpen,setSideOpen]=useState(true);
  const [modo,setModo]=useState(null); // null=login, "ver"=lectura, "editar"=edicion
  const [claveInput,setClaveInput]=useState("");
  const [claveError,setClaveError]=useState(false);
  const [newDroga,setNewDroga]=useState(emptyDroga());
  const [newMov,setNewMov]=useState(emptyMov());
  const [newCapReg,setNewCapReg]=useState({});
  const [expandedCap,setExpandedCap]=useState(null);
  const fileRef=useRef();

  const saveP=d=>{setPros(d);saveLS("dsp_pro_v5",d);};
  const saveU=d=>{setUnis(d);saveLS("dsp_uni_v2",d);};
  const set=(k,v)=>setEditData(p=>({...p,[k]:v}));

  const filtered=useMemo(()=>pros.filter(p=>{
    const q=search.toLowerCase();
    if(q&&!p.nombre.toLowerCase().includes(q)&&!(p.rut||"").includes(q)&&!(p.profesion||"").toLowerCase().includes(q))return false;
    if(fU&&p.unidad!==fU)return false;
    if(fI==="si"&&!p.inspector)return false;
    if(fI==="no"&&p.inspector)return false;
    if(fC&&p.contrato!==fC)return false;
    if(fA==="activos"&&!p.activo)return false;
    if(fA==="inactivos"&&p.activo)return false;
    return true;
  }),[pros,search,fU,fI,fC,fA]);

  const stats=useMemo(()=>({
    total:pros.length,
    activos:pros.filter(p=>p.activo!==false).length,
    bajas:pros.filter(p=>p.activo===false).length,
    inspectores:pros.filter(p=>p.inspector&&p.activo!==false).length,
    capCompletas:pros.filter(p=>capLogradas(p.capacitaciones)===11).length,
    porUnidad:unis.map(u=>({u,n:pros.filter(p=>p.unidad===u&&p.activo!==false).length})),
  }),[pros,unis]);

  const handleSave=()=>{
    if(!editData.rut||!editData.nombre){alert("RUT y nombre son obligatorios.");return;}
    const existe=pros.find(p=>normRut(p.rut)===normRut(editData.rut)&&p.id!==editData.id);
    if(existe){alert("Ya existe un profesional con ese RUT.");return;}
    saveP(pros.find(p=>p.id===editData.id)?pros.map(p=>p.id===editData.id?editData:p):[...pros,editData]);
    setView("lista");setNav("lista");
  };

  const handleFile=async(e)=>{
    const file=e.target.files[0];if(!file)return;setMsg("Procesando...");
    try{
      await new Promise((res,rej)=>{if(window.XLSX){res();return;}const s=document.createElement("script");s.src="https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js";s.onload=res;s.onerror=rej;document.head.appendChild(s);});
      const buf=await file.arrayBuffer();const wb=window.XLSX.read(buf,{type:"array"});
      const names=wb.SheetNames;const unified=names.find(n=>/(todos|all|completo|general|resumen)/i.test(n));
      const toRead=unified?[unified]:names;const seen=new Set();const rows=[];
      for(const name of toRead){
        const data=window.XLSX.utils.sheet_to_json(wb.Sheets[name],{defval:""});
        for(const row of data){
          const g=(...ks)=>{for(const k of ks){const v=row[k];if(v!==undefined&&v!=="")return String(v).trim();}return "";};
          const nombre=g("Nombre","NOMBRE");const rut=fmtRut(g("RUT","rut","Rut").replace(/\./g,"").toUpperCase());
          if(!nombre&&!rut)continue;const key=rut||nombre;if(seen.has(key))continue;seen.add(key);
          const ins=(g("Inspector","INSPECTOR")||"").toLowerCase();
          rows.push({...emptyP(),id:Date.now()+Math.random(),rut,nombre,
            fechaIngreso:parseDate(g("Fecha de ingreso municipal")),
            fechaFunciones:parseDate(g("Fecha de inicio de funciones descritas")),
            unidad:g("Subdirección","SUBDIRECCION","Subdireccion","subdirección","subdireccion","Unidad"),
            contrato:g("Tipo de contrato","CONTRATO","Contrato"),
            escalafon:g("Escalafón actual","Escalafon actual","ESCALAFON"),
            grado:g("Grado","GRADO"),inspector:["sí","si","s","yes","y","1","true"].includes(ins),
            profesion:g("Profesión informada","Profesion informada"),
            tipoFuncion:g("Tipo de función que desempeña","Tipo de funcion"),
          });
        }
      }
      if(!rows.length){setMsg("No se encontraron filas.");return;}
      let updated=[...pros];let added=0,upd=0;
      for(const row of rows){
        const idx=updated.findIndex(p=>normRut(p.rut)===normRut(row.rut)&&row.rut!=="");
        if(idx>=0){updated[idx]={...updated[idx],...row,id:updated[idx].id,capacitaciones:updated[idx].capacitaciones,testDrogas:updated[idx].testDrogas||[],historialFunciones:updated[idx].historialFunciones||[]};upd++;}
        else{updated.push(row);added++;}
      }
      saveP(updated);
      const newUs=[...new Set(rows.map(r=>r.unidad).filter(Boolean))].filter(u=>!unis.includes(u));
      if(newUs.length)saveU([...unis,...newUs]);
      setMsg(`✓ ${added} agregados, ${upd} actualizados.`);
    }catch(err){setMsg("Error: "+err.message);}
    e.target.value="";
  };

  const exportCSV=()=>{
    const h=["RUT","Nombre","Activo","Motivo término","Fecha término","F.Ingreso","F.Funciones","Profesión","Inspector","Unidad","Escalafón","Grado","Contrato",...CAPS.map(c=>`${c.id.toUpperCase()}_estado`)];
    const rows=pros.map(p=>[p.rut,p.nombre,p.activo?"Sí":"No",p.motivoTermino||"",p.fechaTermino||"",p.fechaIngreso,p.fechaFunciones,p.profesion,p.inspector?"Sí":"No",p.unidad,p.escalafon,p.grado,p.contrato,...CAPS.map(c=>capEstado(p.capacitaciones?.[c.id]))]);
    const csv=[h,...rows].map(r=>r.map(v=>`"${(v||"").toString().replace(/"/g,'""')}"`).join(",")).join("\n");
    const a=document.createElement("a");a.href=URL.createObjectURL(new Blob(["\uFEFF"+csv],{type:"text/csv"}));a.download="profesionales_dsp.csv";a.click();
  };

  // shared styles
  const inp={padding:"8px 12px",borderRadius:8,border:`1px solid ${C.border}`,fontSize:13,outline:"none",width:"100%",boxSizing:"border-box",background:"#fff"};
  const lbl={display:"block",fontSize:12,color:C.textSec,marginBottom:4,fontWeight:500};
  const sec={fontSize:11,fontWeight:700,color:C.textSec,margin:"0 0 12px",textTransform:"uppercase",letterSpacing:"0.08em"};
  const sBtn=(active)=>({display:"flex",alignItems:"center",gap:10,padding:"10px 16px",borderRadius:8,cursor:"pointer",background:active?"rgba(37,99,235,0.2)":"transparent",color:active?"#93c5fd":"#cbd5e1",fontWeight:active?600:400,fontSize:14,border:"none",width:"100%",textAlign:"left"});

  const Btn=({onClick,children,variant="primary",small})=>{
    const base={padding:small?"5px 10px":"8px 16px",borderRadius:8,border:"none",cursor:"pointer",fontSize:small?12:13,fontWeight:500};
    const s={primary:{...base,background:C.accent,color:"#fff"},secondary:{...base,background:C.card,color:C.text,border:`1px solid ${C.border}`},danger:{...base,background:"#fee2e2",color:C.danger}};
    return <button style={s[variant]||s.primary} onClick={onClick}>{children}</button>;
  };
  const Card=({children,style={}})=><div style={{background:C.card,borderRadius:12,padding:"20px 24px",marginBottom:16,boxShadow:"0 1px 3px rgba(0,0,0,0.06)",...style}}>{children}</div>;

  const Sidebar=()=>(
    <div style={{width:sideOpen?220:64,minHeight:"100vh",background:C.primary,display:"flex",flexDirection:"column",flexShrink:0,transition:"width 0.2s"}}>
      <div style={{padding:"20px 16px",borderBottom:"1px solid rgba(255,255,255,0.1)"}}>
        {sideOpen?(<div><p style={{margin:0,fontSize:11,color:"rgba(255,255,255,0.4)",textTransform:"uppercase",letterSpacing:"0.1em"}}>Municipalidad de Vitacura</p><p style={{margin:"4px 0 0",fontSize:15,fontWeight:700,color:"#fff"}}>DSP · Registro</p></div>):(<p style={{margin:0,fontSize:18,textAlign:"center"}}>🛡</p>)}
      </div>
      <nav style={{padding:"12px 8px",flex:1}}>
        {NAV.map(item=>(
          <button key={item.id} style={sBtn(nav===item.id)} onClick={()=>{setNav(item.id);if(item.id!=="unidades")setView("lista");}}>
            <span style={{fontSize:16,flexShrink:0}}>{item.icon}</span>
            {sideOpen&&<span>{item.label}</span>}
          </button>
        ))}
      </nav>
      <div style={{borderTop:"1px solid rgba(255,255,255,0.1)"}}>
        <GuardFigure/>
      </div>
      <div style={{padding:"8px"}}>
        <button style={sBtn(false)} onClick={()=>setSideOpen(o=>!o)}>
          <span style={{fontSize:16}}>{sideOpen?"◀":"▶"}</span>
          {sideOpen&&<span>Colapsar</span>}
        </button>
      </div>
    </div>
  );

  const TopBar=({title,actions})=>(
    <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:24,flexWrap:"wrap",gap:12}}>
      <h1 style={{margin:0,fontSize:22,fontWeight:700,color:C.text}}>{title}</h1>
      <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>{actions}</div>
    </div>
  );

  const editable = modo==="editar";
  const sel=pros.find(p=>p.id===selId);

  // PANTALLA DE ACCESO
  if(!modo) return(
    <div style={{display:"flex",alignItems:"center",justifyContent:"center",minHeight:"100vh",background:C.primary,fontFamily:"system-ui,sans-serif"}}>
      <div style={{background:C.card,borderRadius:20,padding:"40px 48px",width:340,boxShadow:"0 20px 60px rgba(0,0,0,0.3)",textAlign:"center"}}>
        <GuardFigure/>
        <p style={{margin:"8px 0 4px",fontSize:11,color:C.textSec,textTransform:"uppercase",letterSpacing:"0.1em"}}>Municipalidad de Vitacura</p>
        <h2 style={{margin:"0 0 28px",fontSize:20,fontWeight:700,color:C.text}}>DSP · Registro de Personal</h2>
        <button onClick={()=>setModo("ver")} style={{width:"100%",padding:"10px",borderRadius:10,border:`1px solid ${C.border}`,background:C.bg,color:C.text,fontSize:14,fontWeight:500,cursor:"pointer",marginBottom:12}}>
          👁 Solo lectura
        </button>
        <div style={{marginBottom:8}}>
          <input
            type="password"
            placeholder="Clave de edición"
            value={claveInput}
            onChange={e=>{setClaveInput(e.target.value);setClaveError(false);}}
            onKeyDown={e=>{if(e.key==="Enter"){if(claveInput==="gatitobonito"){setModo("editar");setClaveInput("");}else setClaveError(true);}}}
            style={{width:"100%",padding:"10px 12px",borderRadius:10,border:`1px solid ${claveError?C.danger:C.border}`,fontSize:14,outline:"none",boxSizing:"border-box",marginBottom:8}}
          />
          {claveError&&<p style={{margin:"0 0 8px",fontSize:12,color:C.danger}}>Clave incorrecta</p>}
          <button onClick={()=>{if(claveInput==="gatitobonito"){setModo("editar");setClaveInput("");}else setClaveError(true);}} style={{width:"100%",padding:"10px",borderRadius:10,border:"none",background:C.accent,color:"#fff",fontSize:14,fontWeight:600,cursor:"pointer"}}>
            ✏️ Modo edición
          </button>
        </div>
      </div>
    </div>
  );

  // DASHBOARD
  if(nav==="dashboard") return(
    <div style={{display:"flex",fontFamily:"system-ui,sans-serif",minHeight:"100vh",background:C.bg}}>
      <Sidebar/>
      <div style={{flex:1,padding:"28px 32px",overflow:"auto"}}>
        <TopBar title="Dashboard" actions={[
          editable&&<Btn key="imp" variant="secondary" onClick={()=>fileRef.current.click()}>📥 Importar Excel</Btn>,
          <Btn key="exp" variant="secondary" onClick={exportCSV}>📤 Exportar CSV</Btn>,
          <Btn key="sal" variant="secondary" onClick={()=>{setModo(null);setClaveInput("");setClaveError(false);}}>🔒 Salir</Btn>,
        ].filter(Boolean)}/>
        <input ref={fileRef} type="file" accept=".xlsx,.xls" style={{display:"none"}} onChange={handleFile}/>
        {msg&&<div style={{fontSize:12,padding:"8px 12px",borderRadius:8,background:"#dbeafe",color:"#1e40af",marginBottom:16}}>{msg}</div>}
        <div style={{display:"flex",gap:16,marginBottom:24,flexWrap:"wrap"}}>
          {[{label:"Total registros",val:stats.total,bg:C.primary,tx:"#fff",icon:"👥"},{label:"Activos",val:stats.activos,bg:"#dcfce7",tx:"#166534",icon:"✅"},{label:"Término de funciones",val:stats.bajas,bg:"#fee2e2",tx:"#991b1b",icon:"📋"},{label:"Inspectores activos",val:stats.inspectores,bg:"#fef9c3",tx:"#854d0e",icon:"🔍"},{label:"Caps. completas",val:stats.capCompletas,bg:"#dbeafe",tx:"#1e40af",icon:"🎓"}].map(s=>(
            <div key={s.label} style={{background:s.bg,borderRadius:12,padding:"16px 20px",flex:1,minWidth:120,color:s.tx}}>
              <p style={{margin:0,fontSize:22}}>{s.icon}</p>
              <p style={{margin:"6px 0 2px",fontSize:28,fontWeight:700}}>{s.val}</p>
              <p style={{margin:0,fontSize:12,opacity:0.8}}>{s.label}</p>
            </div>
          ))}
        </div>
        <Card>
          <p style={sec}>Distribución por unidad</p>
          {stats.porUnidad.map(({u,n})=>(
            <div key={u} style={{marginBottom:12}}>
              <div style={{display:"flex",justifyContent:"space-between",fontSize:13,marginBottom:4}}>
                <span style={{color:C.text,fontWeight:500}}>{u}</span>
                <span style={{color:C.textSec}}>{n}</span>
              </div>
              <div style={{background:"#e2e8f0",borderRadius:99,height:8}}>
                <div style={{background:C.accent,borderRadius:99,height:8,width:`${stats.activos>0?(n/stats.activos)*100:0}%`}}/>
              </div>
            </div>
          ))}
        </Card>
        <Card>
          <p style={sec}>Acciones rápidas</p>
          <div style={{display:"flex",gap:12,flexWrap:"wrap"}}>
            <Btn onClick={()=>{setEditData(emptyP());setView("form");setNav("lista");}}>+ Agregar profesional</Btn>
            <Btn variant="secondary" onClick={()=>setNav("lista")}>Ver listado completo</Btn>
            <Btn variant="secondary" onClick={()=>setNav("unidades")}>Gestionar unidades</Btn>
          </div>
        </Card>
      </div>
    </div>
  );

  // UNIDADES
  if(nav==="unidades") return(
    <div style={{display:"flex",fontFamily:"system-ui,sans-serif",minHeight:"100vh",background:C.bg}}>
      <Sidebar/>
      <div style={{flex:1,padding:"28px 32px",overflow:"auto"}}>
        <TopBar title="Gestionar unidades"/>
        <Card style={{maxWidth:600}}>
          <p style={{fontSize:13,color:C.textSec,marginTop:0}}>Al renombrar una unidad, todos los profesionales asignados se actualizan automáticamente.</p>
          <div style={{display:"flex",flexDirection:"column",gap:8,marginBottom:20}}>
            {unis.map((u,i)=>(
              <div key={i} style={{display:"grid",gridTemplateColumns:"1fr auto auto",gap:8,alignItems:"center",padding:"10px 14px",background:C.bg,borderRadius:8,border:`1px solid ${C.border}`}}>
                {editUni.idx===i
                  ?<><input value={editUni.val} onChange={e=>setEditUni({idx:i,val:e.target.value})} style={inp}/><Btn small onClick={()=>{const old=unis[i];const nu=unis.map((x,j)=>j===i?editUni.val.trim():x);saveU(nu);saveP(pros.map(p=>p.unidad===old?{...p,unidad:editUni.val.trim()}:p));setEditUni({idx:-1,val:""});}}>Guardar</Btn><Btn small variant="secondary" onClick={()=>setEditUni({idx:-1,val:""})}>Cancelar</Btn></>
                  :<><span style={{fontSize:13,fontWeight:500}}>{u}</span><Btn small variant="secondary" onClick={()=>setEditUni({idx:i,val:u})}>Renombrar</Btn><Btn small variant="danger" onClick={()=>{if(confirm("¿Eliminar?"))saveU(unis.filter((_,j)=>j!==i));}}>Eliminar</Btn></>
                }
              </div>
            ))}
          </div>
          <div style={{display:"flex",gap:8}}>
            <input placeholder="Nueva unidad…" value={newUni} onChange={e=>setNewUni(e.target.value)} style={{...inp,flex:1}}/>
            <Btn onClick={()=>{if(!newUni.trim())return;saveU([...unis,newUni.trim()]);setNewUni("");}}>Agregar</Btn>
          </div>
        </Card>
      </div>
    </div>
  );

  // DETALLE
  if(nav==="lista"&&view==="detalle"&&sel){
    const drogas=sel.testDrogas||[];
    const movs=sel.historialFunciones||[];
    return(
      <div style={{display:"flex",fontFamily:"system-ui,sans-serif",minHeight:"100vh",background:C.bg}}>
        <Sidebar/>
        <div style={{flex:1,padding:"28px 32px",overflow:"auto"}}>
          <div style={{display:"flex",alignItems:"center",gap:16,marginBottom:24,flexWrap:"wrap"}}>
            <Btn variant="secondary" onClick={()=>setView("lista")}>← Volver</Btn>
            <div style={{width:50,height:50,borderRadius:"50%",background:C.primaryLight,display:"flex",alignItems:"center",justifyContent:"center",fontWeight:700,fontSize:16,color:"#fff"}}>{ini(sel.nombre)}</div>
            <div style={{flex:1}}>
              <h2 style={{margin:0,fontSize:20,fontWeight:700,color:C.text}}>{sel.nombre}</h2>
              <p style={{margin:"2px 0 0",fontSize:13,color:C.textSec}}>{sel.rut} · {sel.profesion||sel.tipoFuncion||"Sin cargo"} · {sel.unidad}</p>
            </div>
            {!sel.activo&&(
              <div style={{textAlign:"right"}}>
                <span style={{fontSize:12,padding:"3px 10px",borderRadius:6,background:"#fee2e2",color:C.danger,fontWeight:600}}>Término de funciones</span>
                {sel.motivoTermino&&<p style={{margin:"3px 0 0",fontSize:11,color:C.danger}}>{sel.motivoTermino}{sel.fechaTermino?` · ${sel.fechaTermino}`:""}</p>}
              </div>
            )}
            {editable&&(sel.activo
              ? <Btn variant="secondary" onClick={()=>{setEditData({...sel,capacitaciones:migrateCaps(sel.capacitaciones),historialFunciones:[...(sel.historialFunciones||[])],testDrogas:[...(sel.testDrogas||[])],documentos:[...(sel.documentos||[])],activo:false,motivoTermino:"Renuncia voluntaria",fechaTermino:""});setView("form");}}>Marcar término</Btn>
              : <Btn variant="secondary" onClick={()=>saveP(pros.map(p=>p.id===sel.id?{...p,activo:true,motivoTermino:"",fechaTermino:""}:p))}>Reactivar</Btn>
            )}
            {editable&&<Btn onClick={()=>{setEditData({...sel,capacitaciones:migrateCaps(sel.capacitaciones),historialFunciones:[...(sel.historialFunciones||[])],testDrogas:[...(sel.testDrogas||[])],documentos:[...(sel.documentos||[])]});setView("form");}}>Editar</Btn>}
          </div>

          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16}}>
            <Card>
              <p style={sec}>Datos laborales</p>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}>
                {[["Fecha ingreso",sel.fechaIngreso],["Fecha funciones",sel.fechaFunciones],["Profesión",sel.profesion],["Tipo función",sel.tipoFuncion],["Unidad",sel.unidad],["Escalafón",sel.escalafon],["Grado",sel.grado],["Contrato",sel.contrato],["Inspector/a",sel.inspector?"Sí":"No"],["Formación",sel.formacion]].map(([k,v])=>(
                  <div key={k} style={{padding:"6px 0",borderBottom:`1px solid ${C.border}`}}>
                    <p style={{margin:0,fontSize:11,color:C.textSec}}>{k}</p>
                    <p style={{margin:"2px 0 0",fontSize:13,fontWeight:600,color:C.text}}>{v||"—"}</p>
                  </div>
                ))}
              </div>
            </Card>
            <div>
              <Card>
                <p style={sec}>Test de drogas ({drogas.length})</p>
                {drogas.length===0?<p style={{fontSize:13,color:C.textLight,margin:0}}>Sin registros</p>:
                  <div style={{display:"flex",flexDirection:"column",gap:6}}>
                    {[...drogas].reverse().map((d,i)=>(
                      <div key={i} style={{padding:"8px 12px",background:C.bg,borderRadius:8,border:`1px solid ${C.border}`}}>
                        <div style={{display:"flex",justifyContent:"space-between"}}>
                          <span style={{fontSize:13,fontWeight:600}}>{d.fecha}</span>
                          <span style={{fontSize:11,padding:"2px 8px",borderRadius:6,background:DR_BG[d.resultado]||"#f1f5f9",color:DR_TX[d.resultado]||C.textSec,fontWeight:600}}>{d.resultado}</span>
                        </div>
                        {d.obs&&<p style={{margin:"3px 0 0",fontSize:12,color:C.textSec}}>📝 {d.obs}</p>}
                        {d.certificado&&<p style={{margin:"2px 0 0",fontSize:12,color:C.success}}>📄 Con certificado médico</p>}
                      </div>
                    ))}
                  </div>
                }
              </Card>
              <Card>
                <p style={sec}>Historial de movimientos ({movs.length})</p>
                {movs.length===0?<p style={{fontSize:13,color:C.textLight,margin:0}}>Sin movimientos</p>:
                  <div style={{display:"flex",flexDirection:"column",gap:6}}>
                    {[...movs].reverse().map((m,i)=>(
                      <div key={i} style={{padding:"8px 12px",background:C.bg,borderRadius:8,border:`1px solid ${C.border}`}}>
                        <p style={{margin:0,fontSize:12,fontWeight:700}}>{m.fecha}</p>
                        {m.unidadAnterior&&<p style={{margin:"2px 0 0",fontSize:12,color:C.textSec}}>🏢 {m.unidadAnterior} → {m.unidadNueva}</p>}
                        {m.cargoAnterior&&<p style={{margin:"2px 0 0",fontSize:12,color:C.textSec}}>💼 {m.cargoAnterior} → {m.cargoNuevo}</p>}
                        {m.obs&&<p style={{margin:"2px 0 0",fontSize:12,color:C.textSec}}>📝 {m.obs}</p>}
                      </div>
                    ))}
                  </div>
                }
              </Card>
            </div>
          </div>

          {(sel.documentos||[]).length>0&&<Card><p style={sec}>Documentos</p>{sel.documentos.map((d,i)=><div key={i} style={{fontSize:13,padding:"6px 10px",background:C.bg,borderRadius:6,marginBottom:4}}>📄 {d}</div>)}</Card>}

          <Card>
            <p style={sec}>Capacitaciones Ley N° 21.802</p>
            <div style={{display:"flex",flexDirection:"column",gap:8}}>
              {CAPS.map(c=>{
                const regs=sel.capacitaciones?.[c.id]||[];
                const estado=capEstado(regs);
                const expanded=expandedCap===c.id;
                return(
                  <div key={c.id} style={{border:`1px solid ${C.border}`,borderRadius:10,overflow:"hidden"}}>
                    <div style={{display:"grid",gridTemplateColumns:"1fr auto auto",gap:12,alignItems:"center",padding:"10px 14px",background:C.bg,cursor:"pointer"}} onClick={()=>setExpandedCap(expanded?null:c.id)}>
                      <span style={{fontSize:13}}>{c.label}</span>
                      <span style={{fontSize:11,padding:"3px 10px",borderRadius:6,background:CAP_BG[estado],color:CAP_TX[estado],fontWeight:600,whiteSpace:"nowrap"}}>{estado}</span>
                      <span style={{fontSize:11,color:C.textSec}}>{regs.length} reg. {expanded?"▲":"▼"}</span>
                    </div>
                    {expanded&&(
                      <div style={{padding:"10px 14px",background:"#fff",borderTop:`1px solid ${C.border}`}}>
                        {regs.length===0?<p style={{margin:0,fontSize:12,color:C.textLight}}>Sin registros.</p>:
                          <div style={{display:"flex",flexDirection:"column",gap:4}}>
                            {[...regs].reverse().map((r,i)=>(
                              <div key={i} style={{display:"flex",gap:10,alignItems:"center",fontSize:12,padding:"4px 0",borderBottom:`1px solid ${C.border}`}}>
                                <span style={{color:C.textSec,minWidth:90}}>{r.fecha||"Sin fecha"}</span>
                                <span style={{padding:"1px 7px",borderRadius:5,background:CAP_BG[r.estado],color:CAP_TX[r.estado],fontWeight:600,fontSize:11}}>{r.estado}</span>
                                {r.obs&&<span style={{color:C.textSec}}>— {r.obs}</span>}
                              </div>
                            ))}
                          </div>
                        }
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </Card>
        </div>
      </div>
    );
  }

  // FORMULARIO
  if(nav==="lista"&&view==="form"&&editData){
    const addDroga=()=>{if(!newDroga.fecha)return;setEditData(p=>({...p,testDrogas:[...(p.testDrogas||[]),{...newDroga}]}));setNewDroga(emptyDroga());};
    const addMov=()=>{if(!newMov.fecha)return;setEditData(p=>({...p,historialFunciones:[...(p.historialFunciones||[]),{...newMov}]}));setNewMov(emptyMov());};
    const getCapReg=(id)=>newCapReg[id]||emptyCapReg();
    const setCapReg=(id,k,v)=>setNewCapReg(prev=>({...prev,[id]:{...getCapReg(id),[k]:v}}));
    const addCapReg=(capId)=>{
      const reg=getCapReg(capId);
      setEditData(p=>({...p,capacitaciones:{...p.capacitaciones,[capId]:[...(p.capacitaciones[capId]||[]),{...reg}]}}));
      setNewCapReg(prev=>({...prev,[capId]:emptyCapReg()}));
    };
    return(
      <div style={{display:"flex",fontFamily:"system-ui,sans-serif",minHeight:"100vh",background:C.bg}}>
        <Sidebar/>
        <div style={{flex:1,padding:"28px 32px",overflow:"auto"}}>
          <div style={{display:"flex",alignItems:"center",gap:16,marginBottom:24}}>
            <Btn variant="secondary" onClick={()=>setView("lista")}>← Volver</Btn>
            <h1 style={{margin:0,fontSize:22,fontWeight:700,color:C.text}}>{editData.nombre||"Nuevo profesional"}</h1>
          </div>
          <div style={{maxWidth:820}}>
            <Card>
              <p style={sec}>Datos personales</p>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
                <div><label style={lbl}>RUT *</label><input style={inp} value={editData.rut} onChange={e=>set("rut",fmtRut(e.target.value))} placeholder="12.345.678-9"/></div>
                <div><label style={lbl}>Nombre completo *</label><input style={inp} value={editData.nombre} onChange={e=>set("nombre",e.target.value)}/></div>
                <div><label style={lbl}>Fecha de nacimiento</label><input type="date" style={inp} value={editData.fechaNacimiento||""} onChange={e=>set("fechaNacimiento",e.target.value)}/></div>
                <div><label style={lbl}>Profesión informada</label><input style={inp} value={editData.profesion||""} onChange={e=>set("profesion",e.target.value)}/></div>
              </div>
            </Card>

            <Card>
              <p style={sec}>Datos laborales</p>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
                <div><label style={lbl}>Fecha ingreso municipal</label><input type="date" style={inp} value={editData.fechaIngreso||""} onChange={e=>set("fechaIngreso",e.target.value)}/></div>
                <div><label style={lbl}>Fecha inicio de funciones</label><input type="date" style={inp} value={editData.fechaFunciones||""} onChange={e=>set("fechaFunciones",e.target.value)}/></div>
                <div><label style={lbl}>Cargo</label><input style={inp} value={editData.cargo||""} onChange={e=>set("cargo",e.target.value)}/></div>
                <div><label style={lbl}>Tipo de función</label><select style={inp} value={editData.tipoFuncion||""} onChange={e=>set("tipoFuncion",e.target.value)}><option value="">— Seleccionar —</option>{TIPOS_FUNCION.map(t=><option key={t}>{t}</option>)}</select></div>
                <div><label style={lbl}>Unidad</label><select style={inp} value={editData.unidad||""} onChange={e=>set("unidad",e.target.value)}><option value="">— Seleccionar —</option>{unis.map(u=><option key={u}>{u}</option>)}</select></div>
                <div><label style={lbl}>Escalafón</label><select style={inp} value={editData.escalafon||""} onChange={e=>set("escalafon",e.target.value)}><option value="">— Seleccionar —</option>{ESCALAFONES.map(x=><option key={x}>{x}</option>)}</select></div>
                <div><label style={lbl}>Grado</label><input type="number" style={inp} value={editData.grado||""} onChange={e=>set("grado",e.target.value)}/></div>
                <div><label style={lbl}>Tipo de contrato</label><select style={inp} value={editData.contrato||""} onChange={e=>set("contrato",e.target.value)}><option value="">— Seleccionar —</option>{CONTRATOS.map(c=><option key={c}>{c}</option>)}</select></div>
                <div><label style={lbl}>Formación</label><input style={inp} value={editData.formacion||""} onChange={e=>set("formacion",e.target.value)}/></div>
                <div style={{display:"flex",gap:20,alignItems:"center",paddingTop:18}}>
                  <label style={{display:"flex",alignItems:"center",gap:6,fontSize:13,cursor:"pointer"}}><input type="checkbox" checked={!!editData.inspector} onChange={e=>set("inspector",e.target.checked)} style={{width:15,height:15}}/>Inspector/a</label>
                  <label style={{display:"flex",alignItems:"center",gap:6,fontSize:13,cursor:"pointer"}}><input type="checkbox" checked={editData.activo!==false} onChange={e=>set("activo",e.target.checked)} style={{width:15,height:15}}/>Activo/a</label>
                </div>
                {editData.activo===false&&<>
                  <div><label style={lbl}>Motivo de término</label><select style={inp} value={editData.motivoTermino||""} onChange={e=>set("motivoTermino",e.target.value)}><option value="">— Seleccionar —</option>{MOTIVOS_TERMINO.map(m=><option key={m}>{m}</option>)}</select></div>
                  <div><label style={lbl}>Fecha de término</label><input type="date" style={inp} value={editData.fechaTermino||""} onChange={e=>set("fechaTermino",e.target.value)}/></div>
                </>}
              </div>
            </Card>

            <Card>
              <p style={sec}>Test de drogas</p>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr auto",gap:10,alignItems:"end",padding:"12px",background:C.bg,borderRadius:8,marginBottom:10}}>
                <div><label style={lbl}>Fecha</label><input type="date" style={inp} value={newDroga.fecha} onChange={e=>setNewDroga(d=>({...d,fecha:e.target.value}))}/></div>
                <div><label style={lbl}>Resultado</label><select style={inp} value={newDroga.resultado} onChange={e=>setNewDroga(d=>({...d,resultado:e.target.value}))}>{RES_DROGAS.map(r=><option key={r}>{r}</option>)}</select></div>
                <div><label style={lbl}>Observación</label><input style={inp} value={newDroga.obs} onChange={e=>setNewDroga(d=>({...d,obs:e.target.value}))} placeholder="Opcional"/></div>
                <div><label style={{display:"flex",alignItems:"center",gap:5,fontSize:12,marginBottom:6,cursor:"pointer"}}><input type="checkbox" checked={newDroga.certificado} onChange={e=>setNewDroga(d=>({...d,certificado:e.target.checked}))}/>Certif.</label><Btn small onClick={addDroga}>+ Agregar</Btn></div>
              </div>
              {(editData.testDrogas||[]).length>0&&<div style={{display:"flex",flexDirection:"column",gap:6}}>
                {[...(editData.testDrogas||[])].reverse().map((d,i)=>{const ri=(editData.testDrogas.length-1)-i;return(
                  <div key={i} style={{display:"grid",gridTemplateColumns:"1fr auto",gap:8,padding:"8px 12px",background:C.bg,borderRadius:8,border:`1px solid ${C.border}`}}>
                    <div><div style={{display:"flex",gap:8,alignItems:"center"}}><span style={{fontSize:13,fontWeight:600}}>{d.fecha}</span><span style={{fontSize:11,padding:"2px 7px",borderRadius:6,background:DR_BG[d.resultado]||"#f1f5f9",color:DR_TX[d.resultado]||C.textSec,fontWeight:600}}>{d.resultado}</span>{d.certificado&&<span style={{fontSize:11,color:C.success}}>📄</span>}</div>{d.obs&&<p style={{margin:"3px 0 0",fontSize:12,color:C.textSec}}>{d.obs}</p>}</div>
                    <span style={{cursor:"pointer",color:C.danger,fontSize:16}} onClick={()=>setEditData(p=>({...p,testDrogas:p.testDrogas.filter((_,j)=>j!==ri)}))}>×</span>
                  </div>);
                })}
              </div>}
            </Card>

            <Card>
              <p style={sec}>Historial de cambios de unidad / funciones</p>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:10,padding:"12px",background:C.bg,borderRadius:8,marginBottom:10}}>
                <div><label style={lbl}>Fecha</label><input type="date" style={inp} value={newMov.fecha} onChange={e=>setNewMov(m=>({...m,fecha:e.target.value}))}/></div>
                <div><label style={lbl}>Unidad anterior</label><input style={inp} value={newMov.unidadAnterior} onChange={e=>setNewMov(m=>({...m,unidadAnterior:e.target.value}))}/></div>
                <div><label style={lbl}>Unidad nueva</label><input style={inp} value={newMov.unidadNueva} onChange={e=>setNewMov(m=>({...m,unidadNueva:e.target.value}))}/></div>
                <div><label style={lbl}>Cargo anterior</label><input style={inp} value={newMov.cargoAnterior} onChange={e=>setNewMov(m=>({...m,cargoAnterior:e.target.value}))}/></div>
                <div><label style={lbl}>Cargo nuevo</label><input style={inp} value={newMov.cargoNuevo} onChange={e=>setNewMov(m=>({...m,cargoNuevo:e.target.value}))}/></div>
                <div><label style={lbl}>Observación</label><input style={inp} value={newMov.obs} onChange={e=>setNewMov(m=>({...m,obs:e.target.value}))} placeholder="Opcional"/></div>
                <div style={{gridColumn:"1/-1",display:"flex",justifyContent:"flex-end"}}><Btn small onClick={addMov}>Agregar movimiento</Btn></div>
              </div>
              {(editData.historialFunciones||[]).length>0&&<div style={{display:"flex",flexDirection:"column",gap:6}}>
                {[...(editData.historialFunciones||[])].reverse().map((m,i)=>{const ri=(editData.historialFunciones.length-1)-i;return(
                  <div key={i} style={{display:"grid",gridTemplateColumns:"1fr auto",gap:8,padding:"8px 12px",background:C.bg,borderRadius:8,border:`1px solid ${C.border}`}}>
                    <div><p style={{margin:0,fontSize:12,fontWeight:700}}>{m.fecha}</p>{m.unidadAnterior&&<p style={{margin:"2px 0 0",fontSize:12,color:C.textSec}}>🏢 {m.unidadAnterior} → {m.unidadNueva}</p>}{m.cargoAnterior&&<p style={{margin:"2px 0 0",fontSize:12,color:C.textSec}}>💼 {m.cargoAnterior} → {m.cargoNuevo}</p>}{m.obs&&<p style={{margin:"2px 0 0",fontSize:12,color:C.textSec}}>📝 {m.obs}</p>}</div>
                    <span style={{cursor:"pointer",color:C.danger,fontSize:16}} onClick={()=>setEditData(p=>({...p,historialFunciones:p.historialFunciones.filter((_,j)=>j!==ri)}))}>×</span>
                  </div>);
                })}
              </div>}
            </Card>

            <Card>
              <p style={sec}>Documentos de contratación</p>
              <div style={{display:"flex",gap:8,marginBottom:8}}>
                <input placeholder="Nombre o referencia" id="docIn" style={{...inp,flex:1}}/>
                <Btn onClick={()=>{const v=document.getElementById("docIn").value.trim();if(!v)return;setEditData(p=>({...p,documentos:[...(p.documentos||[]),v]}));document.getElementById("docIn").value="";}}>Agregar</Btn>
              </div>
              {(editData.documentos||[]).map((d,i)=>(
                <div key={i} style={{fontSize:13,padding:"6px 10px",background:C.bg,borderRadius:6,display:"flex",justifyContent:"space-between",marginBottom:4}}>
                  <span>📄 {d}</span><span style={{cursor:"pointer",color:C.danger}} onClick={()=>setEditData(p=>({...p,documentos:p.documentos.filter((_,j)=>j!==i)}))}>×</span>
                </div>
              ))}
            </Card>

            <Card>
              <p style={sec}>Capacitaciones Ley N° 21.802</p>
              <div style={{display:"flex",flexDirection:"column",gap:10}}>
                {CAPS.map(c=>{
                  const regs=editData.capacitaciones?.[c.id]||[];
                  const estado=capEstado(regs);
                  const reg=getCapReg(c.id);
                  const expanded=expandedCap===c.id;
                  return(
                    <div key={c.id} style={{border:`1px solid ${C.border}`,borderRadius:10,overflow:"hidden"}}>
                      <div style={{display:"grid",gridTemplateColumns:"1fr auto auto",gap:10,alignItems:"center",padding:"10px 14px",background:C.bg,cursor:"pointer"}} onClick={()=>setExpandedCap(expanded?null:c.id)}>
                        <span style={{fontSize:13}}>{c.label}</span>
                        <span style={{fontSize:11,padding:"3px 10px",borderRadius:6,background:CAP_BG[estado],color:CAP_TX[estado],fontWeight:600,whiteSpace:"nowrap"}}>{estado}</span>
                        <span style={{fontSize:11,color:C.textSec}}>{regs.length} reg. {expanded?"▲":"▼"}</span>
                      </div>
                      {expanded&&(
                        <div style={{padding:"12px 14px",background:"#fff",borderTop:`1px solid ${C.border}`}}>
                          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr auto",gap:8,marginBottom:10,padding:"10px",background:C.bg,borderRadius:8}}>
                            <div><label style={lbl}>Fecha</label><input type="date" style={inp} value={reg.fecha} onChange={e=>setCapReg(c.id,"fecha",e.target.value)}/></div>
                            <div><label style={lbl}>Estado</label><select style={inp} value={reg.estado} onChange={e=>setCapReg(c.id,"estado",e.target.value)}>{ESTADOS_CAP.map(s=><option key={s}>{s}</option>)}</select></div>
                            <div><label style={lbl}>Observación</label><input style={inp} value={reg.obs} onChange={e=>setCapReg(c.id,"obs",e.target.value)} placeholder="Opcional"/></div>
                            <div style={{paddingTop:20}}><Btn small onClick={()=>addCapReg(c.id)}>+ Agregar</Btn></div>
                          </div>
                          {regs.length===0?<p style={{margin:0,fontSize:12,color:C.textLight}}>Sin registros aún.</p>:
                            <div style={{display:"flex",flexDirection:"column",gap:4}}>
                              {[...regs].reverse().map((r,i)=>{const ri=(regs.length-1)-i;return(
                                <div key={i} style={{display:"grid",gridTemplateColumns:"1fr auto",gap:8,alignItems:"center",padding:"5px 8px",background:C.bg,borderRadius:6,border:`1px solid ${C.border}`}}>
                                  <div style={{display:"flex",gap:10,alignItems:"center",flexWrap:"wrap"}}>
                                    <span style={{fontSize:12,color:C.textSec,minWidth:90}}>{r.fecha||"Sin fecha"}</span>
                                    <span style={{fontSize:11,padding:"1px 7px",borderRadius:5,background:CAP_BG[r.estado],color:CAP_TX[r.estado],fontWeight:600}}>{r.estado}</span>
                                    {r.obs&&<span style={{fontSize:12,color:C.textSec}}>— {r.obs}</span>}
                                  </div>
                                  <span style={{cursor:"pointer",color:C.danger,fontSize:14}} onClick={()=>setEditData(p=>({...p,capacitaciones:{...p.capacitaciones,[c.id]:p.capacitaciones[c.id].filter((_,j)=>j!==ri)}}))}>×</span>
                                </div>);
                              })}
                            </div>
                          }
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </Card>

            <div style={{display:"flex",gap:10,paddingBottom:"2rem"}}>
              <Btn onClick={handleSave}>Guardar</Btn>
              <Btn variant="secondary" onClick={()=>setView("lista")}>Cancelar</Btn>
              {pros.find(p=>p.id===editData.id)&&<Btn variant="danger" onClick={()=>{if(!confirm("¿Eliminar?"))return;saveP(pros.filter(p=>p.id!==editData.id));setView("lista");}}>Eliminar</Btn>}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // LISTA
  return(
    <div style={{display:"flex",fontFamily:"system-ui,sans-serif",minHeight:"100vh",background:C.bg}}>
      <Sidebar/>
      <div style={{flex:1,padding:"28px 32px",overflow:"auto"}}>
        <TopBar title="Profesionales DSP" actions={[
          <span key="cnt" style={{fontSize:13,color:C.textSec,alignSelf:"center"}}>{stats.activos} activos · {stats.bajas} término</span>,
          editable&&<Btn key="imp" variant="secondary" onClick={()=>fileRef.current.click()}>📥 Importar Excel</Btn>,
          <Btn key="exp" variant="secondary" onClick={exportCSV}>📤 Exportar CSV</Btn>,
          editable&&<Btn key="add" onClick={()=>{setEditData(emptyP());setView("form");}}>+ Agregar</Btn>,
        ]}/>
        <input ref={fileRef} type="file" accept=".xlsx,.xls" style={{display:"none"}} onChange={handleFile}/>
        {msg&&<div style={{fontSize:12,padding:"8px 12px",borderRadius:8,background:"#dbeafe",color:"#1e40af",marginBottom:16}}>{msg}</div>}
        <Card style={{marginBottom:16}}>
          <div style={{display:"grid",gridTemplateColumns:"2fr 1fr 1fr 1fr 1fr",gap:10}}>
            <input placeholder="Buscar por nombre, RUT o profesión…" value={search} onChange={e=>setSearch(e.target.value)} style={inp}/>
            <select value={fU} onChange={e=>setFU(e.target.value)} style={inp}><option value="">Todas las unidades</option>{unis.map(u=><option key={u}>{u}</option>)}</select>
            <select value={fC} onChange={e=>setFC(e.target.value)} style={inp}><option value="">Todos los contratos</option>{CONTRATOS.map(c=><option key={c}>{c}</option>)}</select>
            <select value={fI} onChange={e=>setFI(e.target.value)} style={inp}><option value="">Inspector/a: todos</option><option value="si">Solo inspectores</option><option value="no">No inspectores</option></select>
            <select value={fA} onChange={e=>setFA(e.target.value)} style={inp}><option value="activos">Solo activos</option><option value="inactivos">Término de funciones</option><option value="todos">Todos</option></select>
          </div>
        </Card>
        {filtered.length===0
          ?<div style={{padding:"3rem",textAlign:"center",color:C.textLight,fontSize:14,background:C.card,borderRadius:12}}>{pros.length===0?"Aún no hay registros.":"Sin resultados."}</div>
          :<div style={{display:"flex",flexDirection:"column",gap:6}}>
            {filtered.map(p=>{
              const logradas=capLogradas(p.capacitaciones);
              const pct=Math.round((logradas/11)*100);
              const ultimaDroga=(p.testDrogas||[]).slice(-1)[0];
              return(
                <div key={p.id} onClick={()=>{setSelId(p.id);setView("detalle");}} style={{display:"grid",gridTemplateColumns:"auto 1fr auto auto",gap:16,alignItems:"center",padding:"12px 20px",background:C.card,border:`1px solid ${C.border}`,borderRadius:12,cursor:"pointer",opacity:p.activo===false?0.55:1,boxShadow:"0 1px 2px rgba(0,0,0,0.04)"}}
                  onMouseEnter={e=>e.currentTarget.style.boxShadow="0 4px 12px rgba(0,0,0,0.1)"}
                  onMouseLeave={e=>e.currentTarget.style.boxShadow="0 1px 2px rgba(0,0,0,0.04)"}
                >
                  <div style={{width:40,height:40,borderRadius:"50%",background:p.activo!==false?C.primaryLight:"#94a3b8",display:"flex",alignItems:"center",justifyContent:"center",fontWeight:700,fontSize:13,color:"#fff",flexShrink:0}}>{ini(p.nombre)}</div>
                  <div>
                    <p style={{margin:0,fontSize:14,fontWeight:600,color:C.text}}>{p.nombre}
                      {p.activo===false&&<span style={{fontSize:11,marginLeft:8,padding:"1px 7px",borderRadius:4,background:"#fee2e2",color:C.danger,fontWeight:600}}>{p.motivoTermino||"Término"}</span>}
                    </p>
                    <p style={{margin:"2px 0 0",fontSize:12,color:C.textSec}}>{p.rut} · {p.profesion||p.tipoFuncion||"Sin cargo"} · {p.unidad||"Sin unidad"}</p>
                  </div>
                  <div style={{display:"flex",gap:6,flexWrap:"wrap",justifyContent:"flex-end",alignItems:"center"}}>
                    {p.inspector&&<span style={{fontSize:11,padding:"2px 8px",borderRadius:6,background:"#fef9c3",color:"#854d0e",fontWeight:600}}>Inspector/a</span>}
                    {p.contrato&&<span style={{fontSize:11,padding:"2px 8px",borderRadius:6,background:C.primaryXLight,color:C.primary,fontWeight:500}}>{p.contrato}</span>}
                    {ultimaDroga&&<span style={{fontSize:11,padding:"2px 8px",borderRadius:6,background:DR_BG[ultimaDroga.resultado]||"#f1f5f9",color:DR_TX[ultimaDroga.resultado]||C.textSec,fontWeight:500}}>🧪 {ultimaDroga.resultado}</span>}
                  </div>
                  <div style={{textAlign:"center",minWidth:60}}>
                    <p style={{margin:0,fontSize:12,fontWeight:700,color:logradas===11?C.success:logradas>0?C.warning:C.textLight}}>{logradas}/11</p>
                    <div style={{background:"#e2e8f0",borderRadius:99,height:4,marginTop:4,width:50}}>
                      <div style={{background:logradas===11?C.success:logradas>0?C.warning:"#e2e8f0",borderRadius:99,height:4,width:`${pct}%`}}/>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        }
      </div>
    </div>
  );
}
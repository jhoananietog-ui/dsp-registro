import { useState, useRef } from "react";
import * as XLSX from "xlsx";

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
const UNIDADES_DEFAULT = [
  "Sub. Direcc.Seguridad Publica","Sub Direcc.Fisc.Emer. y Seg.Interna",
  "Depto Administración de Servicios","Depto Estudios y proyectos","Dirección Seguridad Pública"
];
const CAP_BG = {"Lograda":"#d1fae5","Sin terminar":"#fef3c7","Reprobado":"#fee2e2","Repetición":"#dbeafe","No aplica":"#f3f4f6"};
const CAP_TX = {"Lograda":"#065f46","Sin terminar":"#92400e","Reprobado":"#991b1b","Repetición":"#1e40af","No aplica":"#6b7280"};

const SK = "dsp_pro_v3";
const SKU = "dsp_uni_v2";
const lbl = {display:"block",fontSize:12,color:"#6b7280",marginBottom:4};
const sec = {fontSize:13,fontWeight:500,color:"#6b7280",margin:"0 0 8px",textTransform:"uppercase",letterSpacing:"0.05em"};
const card = {background:"#f9fafb",borderRadius:8,padding:"8px 10px"};

function ini(n){ return (n||"?").split(" ").slice(0,2).map(w=>w[0]||"").join("").toUpperCase()||"?"; }
function fmtRut(v){ let r=v.replace(/[^0-9kK]/g,""); if(r.length>1) r=r.slice(0,-1).replace(/\B(?=(\d{3})+(?!\d))/g,".")+"-"+r.slice(-1); return r; }
function normRut(s){ return (s||"").replace(/\./g,"").trim().toUpperCase(); }
function parseDate(s){ if(!s) return ""; const p=s.trim().split("-"); if(p.length!==3) return ""; const [a,b,c]=p; if(a.length===4) return s.trim(); return `${c}-${b.padStart(2,"0")}-${a.padStart(2,"0")}`; }

function emptyP(){ return {id:Date.now(),rut:"",nombre:"",fechaNacimiento:"",fechaIngreso:"",fechaFunciones:"",historialFunciones:[],cargo:"",profesion:"",tipoFuncion:"",inspector:false,unidad:"",escalafon:"",grado:"",contrato:"",formacion:"",testDrogas:"",documentos:[],activo:true,capacitaciones:Object.fromEntries(CAPS.map(c=>[c.id,"No aplica"]))}; }

const rawData = `1;12226008-9;Adones Bocaz Carlos Aliro;Sub. Direcc.Seguridad Publica;Contrata;Profesionales;5;Sí;Ingeniero en investigación policial;Encargado de Subdirección de Seguridad Pública;20-01-2025;20-01-2025
2;17386038-2;Alarcon Espinoza Flavio Alexander;Sub. Direcc.Seguridad Publica;Contrata;Administrativo;13;Sí;Enseñanza media completa;Operador trauma - Operativo: patrullero;01-02-2018;26-01-2022
3;18277455-3;Alvarez Ahumada Luis Ignacio;Sub. Direcc.Seguridad Publica;Contrata;Administrativo;13;Sí;Enseñanza media completa;Operativo: patrullero;01-01-2020;01-01-2020
4;14034991-7;Ancachay Orellana Carlos;Sub. Direcc.Seguridad Pública;Contrata;Administrativo;13;Sí;Enseñanza Media Completa;Operativo: patrullero;02-04-2026;02-04-2026
5;19115165-8;Arevalo Muñoz Jose;Sub. Direcc.Seguridad Pública;Contrata;Administrativo;13;Sí;Enseñanza Media Completa;Operativo: patrullero;06-04-2026;06-04-2026
6;19154183-9;Avila Ponce Nicholas Ignacio;Sub. Direcc.Seguridad Publica;Contrata;Administrativo;13;Sí;Enseñanza media completa;Operativo: patrullero;03-03-2025;03-03-2025
7;11337972-3;Ayala Catalán Roberto Enrique;Sub. Direcc.Seguridad Publica;Contrata;Administrativo;13;Sí;Enseñanza media completa;Operativo: patrullero;01-01-2020;01-01-2020
8;16516940-9;Barrientos Pino Felipe Antonio;Sub. Direcc.Seguridad Publica;Contrata;Administrativo;13;Sí;Enseñanza media completa;Operador trauma - Operativo: patrullero;15-07-2022;15-07-2022
9;19883235-9;Benito Espinosa Juan Matías;Sub. Direcc.Seguridad Publica;Contrata;Administrativo;13;Sí;Enseñanza media completa;Operador trauma - Operativo: patrullero;01-04-2023;01-04-2023
10;18366432-8;Caamaño González Miguel Ángel;Sub. Direcc.Seguridad Publica;Contrata;Administrativo;13;Sí;Técnico en enfermeria nivel superior;Motorista PPA;21-04-2025;21-04-2025
11;16641903-4;Carrasco Lastra Ruben;Sub. Direcc.Seguridad Pública;Contrata;Administrativo;13;Sí;Enseñanza Media Completa;Operativo: patrullero;06-04-2026;06-04-2026
12;17127647-0;Castro Caroca Jaime Antonio;Sub. Direcc.Seguridad Publica;Contrata;Administrativo;13;Sí;Pedagogía En educación física;Operativo: patrullero;08-05-2023;03-05-2023
13;16913546-0;Cerna Oliveros Diego;Sub. Direcc.Seguridad Publica;Contrata;Administrativo;13;Sí;Enseñanza media completa;Operativo: patrullero;01-01-2020;01-01-2020
14;15788406-9;Cespedes Morales Victor;Sub. Direcc.Seguridad Pública;Contrata;Administrativo;13;Sí;Enseñanza Media Completa;Operativo: patrullero;07-04-2026;07-04-2026
15;12282145-5;Céspedes Silva Salvador Enrique;Sub. Direcc.Seguridad Publica;Contrata;Administrativo;13;Sí;Enseñanza media completa;Operativo: patrullero;02-12-2024;02-12-2024
16;13070197-3;Cid Llanquimán Jorge Leonel;Sub. Direcc.Seguridad Publica;Contrata;Administrativo;13;Sí;Enseñanza media completa;Operativo: patrullero;01-08-2010;01-08-2010
17;21039486-9;Cifuentes Poblete Jason;Sub. Direcc.Seguridad Pública;Contrata;Administrativo;13;Sí;Enseñanza Media Completa;Operativo: patrullero;11-06-2026;11-06-2026
18;17374923-6;Cofré Elgueta Víctor Nicolás;Sub. Direcc.Seguridad Publica;Contrata;Administrativo;13;Sí;Enseñanza media completa;Operativo: patrullero;22-02-2025;22-02-2025
19;10812001-0;Cofre Martinez Cristian;Sub. Direcc.Seguridad Pública;Contrata;Administrativo;13;Sí;Enseñanza Media Completa;Operativo: patrullero;06-04-2026;06-04-2026
20;19289070-5;Cubillos Ramírez Matías Nicolás;Sub. Direcc.Seguridad Publica;Contrata;Administrativo;13;Sí;Enseñanza media completa;Operativo: patrullero;01-07-2022;01-01-2020
21;15474864-4;Díaz Campos Michael Cristian;Sub. Direcc.Seguridad Publica;Contrata;Administrativo;12;Sí;Enseñanza media completa;Jefe de turno/Operador trauma;01-09-2018;01-03-2018
22;17049401-6;Díaz Duran Juan Carlos;Sub. Direcc.Seguridad Publica;Contrata;Administrativo;13;Sí;Enseñanza media completa;Operativo: patrullero;01-01-2020;01-01-2020
23;17733092-2;Durán Peña José Ignacio;Sub. Direcc.Seguridad Publica;Contrata;Administrativo;13;Sí;Enseñanza media completa;Operativo: patrullero;01-01-2020;01-01-2020
24;15871178-8;Espinoza Vilches Gonzalo;Sub. Direcc.Seguridad Publica;Contrata;Administrativo;13;Sí;Enseñanza media completa;Operativo: patrullero;26-01-2022;01-02-2018
25;15472133-9;Fernandez Vargas Cristian Fabian;Sub. Direcc.Seguridad Publica;Contrata;Administrativo;11;Sí;Técnico profesional en preparación física;Jefe operativo;01-01-2020;01-01-2020
26;14189915-5;Figueroa Suazo Giordy Chariff;Sub. Direcc.Seguridad Publica;Contrata;Administrativo;13;Sí;Técnico de nivel superior en administración pública;Operativo: patrullero;01-01-2020;01-01-2020
27;12233682-4;Fuentes Bermedo Juan Miguel;Sub. Direcc.Seguridad Publica;Contrata;Administrativo;13;Sí;Enseñanza media completa;Operativo: patrullero;01-08-2016;01-01-2016
28;17188965-0;Galdames González Sebastián Andrés;Sub. Direcc.Seguridad Publica;Contrata;Administrativo;13;Sí;Enseñanza media completa;Operativo: patrullero;01-01-2026;05-02-2026
29;15709600-1;García Farías Nelson Alonso;Sub. Direcc.Seguridad Publica;Contrata;Administrativo;13;Sí;Enseñanza media completa;Operativo: patrullero;19-05-2025;01-01-2020
30;13050627-5;Garrido Madriaza Alfredo Romualdo;Sub. Direcc.Seguridad Publica;Contrata;Administrativo;13;Sí;Enseñanza media completa;Operativo: patrullero;01-08-2016;01-08-2016
31;12463705-8;Gonzalez Grandon Cristian Alfredo;Sub. Direcc.Seguridad Publica;Contrata;Administrativo;12;Sí;Enseñanza media completa;Supervisor/Encargado pauta de servicio;09-01-2018;09-01-2018
32;13420637-3;Hernandez Del Pozo Jose Luis;Sub. Direcc.Seguridad Publica;Contrata;Administrativo;12;Sí;Enseñanza media completa;Jefe de turno/Operador trauma;08-05-2023;08-05-2023
33;17379893-8;Hernandez Torres Jorge Israel;Sub. Direcc.Seguridad Publica;Contrata;Administrativo;13;Sí;Enseñanza media completa;Operativo: patrullero;01-01-2020;01-01-2020
34;18463321-3;Jauregui Solís Matías Alonso;Sub. Direcc.Seguridad Publica;Contrata;Administrativo;13;Sí;Enseñanza media completa;Operativo: patrullero;01-01-2020;01-01-2020
35;18168890-4;Jorquera Reyes Eduardo Antonio;Sub. Direcc.Seguridad Publica;Contrata;Administrativo;13;Sí;Enseñanza media completa;Operativo: patrullero;06-07-2022;06-07-2022
36;17952069-9;Lagos Silva Agustin Ignacio;Sub. Direcc.Seguridad Publica;Contrata;Administrativo;13;Sí;Técnico industrial;Operativo: patrullero;15-11-2021;15-11-2021
37;16804494-1;Lopez Hernández Claudio Andrés;Sub. Direcc.Seguridad Publica;Contrata;Administrativo;13;Sí;Enseñanza media completa;Operativo: patrullero;21-04-2025;21-04-2025
38;17487689-4;Maliqueo Provoste Rafael Moises;Sub. Direcc.Seguridad Publica;Contrata;Administrativo;13;Sí;Enseñanza media completa;Operativo: patrullero;01-01-2021;19-05-2025
39;18544648-4;Manquehual Mora Jonathan;Sub. Direcc.Seguridad Publica;Contrata;Administrativo;13;Sí;Ingeniero en maquinaria y vehículos;Operativo: patrullero;19-05-2025;19-05-2025
40;16435381-8;Marín Marín Guillermo Segundo;Sub. Direcc.Seguridad Publica;Contrata;Administrativo;13;Sí;Ingeniero en prevención de riesgos;Operador trauma - Operativo: patrullero;16-03-2020;16-03-2020
41;20004283-2;Martinez Castro Isaac Esteban;Sub. Direcc.Seguridad Publica;Contrata;Administrativo;13;Sí;Enseñanza media completa;Operativo: patrullero;22-02-2021;22-02-2021
42;16749327-0;Martinez Pavez Marco Antonio;Sub. Direcc.Seguridad Publica;Contrata;Administrativo;13;Sí;Enseñanza media completa;Operativo: patrullero;14-02-2022;
43;18811590-K;Mora Tapia Fabian Alexis;Sub. Direcc.Seguridad Publica;Contrata;Administrativo;13;Sí;Técnico nivel medio en construcción metálicas;Operativo: patrullero;01-01-2020;01-01-2020
44;17420219-2;Moreno Valdes Francisco Javier;Sub. Direcc.Seguridad Publica;Planta;Jefatura;10;Sí;Técnico Informática;Jefe de Departamento de Operaciones;01-12-2015;01-07-2023
45;16360245-8;Muñoz Jerez Juan Manuel;Sub. Direcc.Seguridad Publica;Contrata;Administrativo;13;Sí;Técnico financiero;Operativo: patrullero;22-02-2025;22-02-2025
46;17391005-3;Muñoz Vilches Francisca Paola;Sub. Direcc.Seguridad Publica;Contrata;Administrativo;13;Sí;Técnico de nivel superior en administración;Operativo: patrullero;27-02-2025;27-02-2025
47;18248344-3;Muñoz Villagra Mauricio Esteban;Sub. Direcc.Seguridad Publica;Contrata;Administrativo;12;Sí;Enseñanza media completa;Jefe de turno/Operativo: patrullero;01-01-2020;01-04-2023
48;11688743-6;Neculman Carillan Julio Bruno;Sub. Direcc.Seguridad Publica;Contrata;Administrativo;13;Sí;Enseñanza Media Completa;Operativo: patrullero;01-08-2016;01-01-2020
49;17341293-2;Parra Bravo Maximiliano Anselmo;Sub. Direcc.Seguridad Publica;Contrata;Administrativo;13;Sí;Enseñanza Media Completa;Operativo: patrullero;01-01-2020;01-01-2020
50;12851800-2;Perez Arancibia Claudio Patricio;Sub. Direcc.Seguridad Publica;Contrata;Administrativo;13;Sí;Enseñanza Media Completa;Operativo: patrullero;14-06-2010;15-09-2010
51;18184597-K;Perez Bravo Edelio Antonio;Sub. Direcc.Seguridad Publica;Contrata;Administrativo;13;Sí;Enseñanza Media Completa;Operador trauma - Operativo: patrullero;08-04-2023;08-04-2023
52;15454228-0;Pinto Perez Daniel;Sub. Direcc.Seguridad Pública;Contrata;Administrativo;13;Sí;Enseñanza Media Completa;Operativo: patrullero;11-06-2026;11-06-2026
53;13912141-4;Prado Toro Erick Iván;Sub. Direcc.Seguridad Publica;Contrata;Administrativo;13;Sí;Enseñanza Media Completa;Operativo: patrullero;26-05-2025;26-05-2025
54;14304475-0;Quijada Vergara Juan Carlos;Sub. Direcc.Seguridad Publica;Contrata;Administrativo;13;Sí;Enseñanza Media Completa;Operativo: patrullero;02-08-2018;02-08-2018
55;13242985-5;Reyes Moyano Cristian Manuel;Sub. Direcc.Seguridad Publica;Contrata;Administrativo;12;Sí;Técnico Jurídico;Supervisor/Encargado pauta de servicio;02-11-2017;02-11-2017
56;10516887-K;Rojas Rebello Víctor Miguel;Sub. Direcc.Seguridad Publica;Contrata;Administrativo;13;Sí;Enseñanza Media Completa;Operativo: patrullero;02-06-2014;01-06-2014
57;14177499-9;Romero Parada Gonzalo Andres;Sub. Direcc.Seguridad Publica;Contrata;Administrativo;13;Sí;Técnico prevención de riesgo;Operativo: patrullero;01-01-2020;01-01-2020
58;19319374-9;Rubilar Álvarez Enrique Anselmo;Sub. Direcc.Seguridad Publica;Contrata;Administrativo;13;Sí;Enseñanza Media Completa;Operador trauma - Operativo: patrullero;01-04-2023;01-04-2023
59;13032352-9;Ruiz Aste Rodrigo Andres;Sub. Direcc.Seguridad Publica;Contrata;Administrativo;12;Sí;Técnico En Turismo Y hotelería;Jefe de turno/Operativo: patrullero;01-08-2019;01-08-2019
60;12493019-7;San Juan Ortiz Cristian Manuel;Sub. Direcc.Seguridad Publica;Contrata;Administrativo;13;Sí;Enseñanza Media Completa;Operativo: patrullero;01-08-2016;31-12-2016
61;16517518-2;San Martin Aqueveque Carlos Omar;Sub. Direcc.Seguridad Publica;Contrata;Administrativo;13;Sí;Enseñanza Media Completa;Operativo: patrullero;05-02-2019;05-02-2019
62;19036770-3;Sandoval Delgado Felipe;Sub. Direcc.Seguridad Pública;Contrata;Administrativo;13;Sí;Enseñanza Media Completa;Operativo: patrullero;06-04-2026;06-04-2026
63;16967357-8;Soto Ruiz Jonatan;Sub. Direcc.Seguridad Publica;Contrata;Administrativo;13;Sí;Enseñanza Media Completa;Operativo: patrullero;01-01-2020;25-05-2025
64;12844522-6;Tardon Vivar Erick Williams;Sub. Direcc.Seguridad Publica;Contrata;Administrativo;13;Sí;Enseñanza Media Completa;Operativo: patrullero;07-01-2019;01-01-2020
65;12369143-1;Trejos Jauregui Gustavo Alfredo;Sub. Direcc.Seguridad Publica;Contrata;Administrativo;13;Sí;Enseñanza Media Completa;Operativo: patrullero;02-11-2017;24-01-2022
66;7317723-5;Trincado Aravena Luis Expedito;Sub. Direcc.Seguridad Publica;Contrata;Administrativo;13;Sí;Enseñanza Media Completa;Operativo: patrullero;01-02-2019;01-02-2019
67;13673256-0;Valderrama Moreno Carlos Antonio;Sub. Direcc.Seguridad Publica;Contrata;Administrativo;13;Sí;Enseñanza Media Completa;Operativo: patrullero;26-05-2025;25-05-2025
68;16292967-4;Valerio Morales Sebastian;Sub. Direcc.Seguridad Pública;Contrata;Administrativo;13;Sí;Enseñanza Media Completa;Operativo: patrullero;11-06-2026;11-06-2026
69;17859519-9;Vasquez Salgado Bryan;Sub. Direcc.Seguridad Publica;Contrata;Administrativo;13;Sí;Técnico De Nivel Medio En Electrónico;Operador trauma - Operativo: patrullero;01-01-2020;01-01-2020
70;17849806-1;Vergara Retamal Josimar;Sub. Direcc.Seguridad Publica;Contrata;Administrativo;13;Sí;Enseñanza Media Completa;Operativo: patrullero;24-01-2022;24-01-2022
71;16847645-0;Zuñiga Castillo Roxana;Sub. Direcc.Seguridad Pública;Contrata;Administrativo;13;Sí;Enseñanza Media Completa;Operativo: patrullero;07-04-2026;07-04-2026
72;20394806-9;Godoy Lagos Alvaro Humberto;Sub Direcc.Fisc.Emer. y Seg.Interna;Contrata;Administrativo;13;Sí;Enseñanza media completa;Operativo: Inspector;01-04-2026;01-04-2026
73;16075566-0;Muñoz Trujillo Hernan Alejandro;Sub Direcc.Fisc.Emer. y Seg.Interna;Contrata;Administrativo;13;Sí;Enseñanza media completa;Operativo: Inspector;01-04-2026;01-04-2026
74;19083011-K;Navarrete Gacitua Alizon Michelle;Sub Direcc.Fisc.Emer. y Seg.Interna;Contrata;Administrativo;13;No;Enseñanza media completa;Operativo: Inspector;01-04-2026;01-04-2026
75;18696170-6;Nuñez Ruiz Cristopher Mariano;Sub Direcc.Fisc.Emer. y Seg.Interna;Contrata;Administrativo;13;Sí;Enseñanza media completa;Operativo: Inspector;01-04-2026;01-04-2026
76;18770347-6;Aguilera Recabal Fernando Antonio;Sub Direcc.Fisc.Emer. y Seg.Interna;Contrata;Administrativo;13;Sí;Enseñanza media completa;Operativo: Inspector;02-08-2022;08-02-2023
77;9404167-8;Ahumada Vergara Jorge Luis;Sub Direcc.Fisc.Emer. y Seg.Interna;Planta;Administrativo;13;Sí;Enseñanza media completa;Jefe de turno;01-03-1998;01-03-1998
78;9982012-8;Arauna Vasquez Juan Servando;Sub Direcc.Fisc.Emer. y Seg.Interna;Contrata;Administrativo;13;Sí;Enseñanza media completa;Operativo: Inspector;01-01-2016;01-06-2023
79;11440884-0;Arias Zambrano Luis Jacob;Sub Direcc.Fisc.Emer. y Seg.Interna;Contrata;Administrativo;13;Sí;Enseñanza media completa;Operativo: Inspector;01-01-2020;01-06-2023
80;8036894-1;Arriagada Barría Rodrigo Fernando;Sub Direcc.Fisc.Emer. y Seg.Interna;Contrata;Administrativo;13;Sí;Enseñanza media completa;Operativo: Inspector;01-11-2010;01-11-2010
81;9699438-9;Candia Díaz Christian Enrique;Sub Direcc.Fisc.Emer. y Seg.Interna;Contrata;Administrativo;13;Sí;Enseñanza media completa;Operativo: Inspector;12-08-2014;01-06-2023
82;9008182-9;Cardenas Fuentes Pedro Daniel;Sub Direcc.Fisc.Emer. y Seg.Interna;Contrata;Administrativo;12;Sí;Enseñanza media completa;Jefe de turno;01-09-1997;01-06-2023
83;15469922-8;Castro Araya Patricio Andres;Sub Direcc.Fisc.Emer. y Seg.Interna;Contrata;Administrativo;12;Sí;Enseñanza media completa;Supervisor/Administrativo;01-01-2008;01-01-2023
84;8677242-6;Chavez Vejar Dinar Víctor;Sub Direcc.Fisc.Emer. y Seg.Interna;Contrata;Administrativo;13;Sí;Enseñanza media completa;Operativo: Inspector;01-01-2010;01-01-2010
85;8114137-1;Cisternas Valenzuela Jaime Arturo;Sub Direcc.Fisc.Emer. y Seg.Interna;Contrata;Administrativo;13;Sí;Enseñanza media completa;Operativo: Inspector;01-01-2020;01-06-2023
86;9579867-5;De La Calle Sanhueza Fernando Enrique;Sub Direcc.Fisc.Emer. y Seg.Interna;Contrata;Administrativo;13;Sí;Enseñanza media completa;Operativo: Inspector;01-08-2016;01-08-2016
87;11266154-9;Espinoza Leiva Jorge Roberto;Sub Direcc.Fisc.Emer. y Seg.Interna;Contrata;Administrativo;13;Sí;Enseñanza media completa;Operativo: Inspector;11-05-1995;11-05-1995
88;14126306-4;Espinoza Salgado Jorge;Sub Direcc.Fisc.Emer. y Seg.Interna;Contrata;Administrativo;13;Sí;Enseñanza media completa;Operativo: Inspector;14-05-2025;14-05-2025
89;12890734-3;Femenias Villanueva Roberto Mauricio;Sub Direcc.Fisc.Emer. y Seg.Interna;Contrata;Administrativo;13;Sí;Enseñanza media completa;Operativo: Inspector;01-01-2020;01-06-2023
90;11857143-6;Gallardo Toro José Manuel;Sub Direcc.Fisc.Emer. y Seg.Interna;Planta;Técnico;12;Sí;Técnico mecánico;Administrativo/Supervisor de Fiscalización;11-05-1995;11-05-1995
91;12243017-0;Gonzalez Gonzalez Julio Cesar;Sub Direcc.Fisc.Emer. y Seg.Interna;Contrata;Administrativo;12;Sí;Enseñanza media completa;Jefe de turno/Supervisor;01-09-1999;01-09-1999
92;16151080-7;Grassau Loyola Kurt Cristopher;Sub Direcc.Fisc.Emer. y Seg.Interna;Contrata;Administrativo;13;Sí;Enseñanza media completa;Operativo: Inspector;01-01-2021;01-01-2023
93;16783478-7;Jara Tapia Mario Eduardo;Sub Direcc.Fisc.Emer. y Seg.Interna;Contrata;Administrativo;13;Sí;Enseñanza media completa;Operativo: Inspector;01-01-2020;01-01-2020
94;18934203-9;Lopez González Natalia Paz;Sub Direcc.Fisc.Emer. y Seg.Interna;Planta;Profesionales;6;Sí;Periodista;Encargada Subdirección de Fiscalización;29-06-2021;12-06-2025
95;16014217-0;Lopez Maldonado Carlos;Sub Direcc.Fisc.Emer. y Seg.Interna;Contrata;Administrativo;13;Sí;Enseñanza media completa;Operativo: Inspector/Motorista;01-01-2020;01-01-2020
96;14160193-8;Luza Valencia Cristian;Sub Direcc.Fisc.Emer. y Seg.Interna;Contrata;Administrativo;13;Sí;Enseñanza media completa;Operativo: Inspector;01-09-2020;01-09-2020
97;10596968-6;Margotta Ibarra Patricio Javier;Sub Direcc.Fisc.Emer. y Seg.Interna;Planta;Administrativo;12;Sí;Enseñanza media completa;Jefe de turno;01-10-1996;01-10-1996
98;10183734-3;Marin Cortes Manuel Guillermo;Sub. Direcc.Seguridad Publica;Contrata;Administrativo;13;Sí;Enseñanza media completa;Operativo: Inspector;01-08-2016;01-06-2023
99;12473216-6;Montero Cuevas Paulino Alexys;Sub Direcc.Fisc.Emer. y Seg.Interna;Contrata;Administrativo;13;Sí;Enseñanza media completa;Operativo: Inspector/Motorista;01-01-2020;01-06-2023
100;12887644-8;Muñoz Fernández Elizabeth Angélica;Sub Direcc.Fisc.Emer. y Seg.Interna;Planta;Administrativo;13;No;Enseñanza media completa;Secretaria;25-01-2006;25-01-2006
101;8118130-6;Navarro Guerrero Valentín Aliro;Sub Direcc.Fisc.Emer. y Seg.Interna;Contrata;Administrativo;13;Sí;Enseñanza media completa;Operativo: Inspector;25-06-2013;01-06-2023
102;11300241-7;Olate Olate Rafael Marcelo;Sub Direcc.Fisc.Emer. y Seg.Interna;Contrata;Administrativo;13;Sí;Enseñanza media completa;Operativo: Inspector;17-07-2017;17-07-2017
103;9330537-K;Olave Bustamante Carlos German;Sub Direcc.Fisc.Emer. y Seg.Interna;Contrata;Administrativo;13;Sí;Enseñanza media completa;Operativo: Inspector;17-01-2008;17-01-2008
104;7809058-8;Parra Arriagada Roberto;Sub Direcc.Fisc.Emer. y Seg.Interna;Contrata;Administrativo;13;Sí;Enseñanza media completa;Operativo: Inspector;01-08-2016;01-08-2016
105;12077829-3;Pérez Cabrera Jorge Luis;Sub Direcc.Fisc.Emer. y Seg.Interna;Contrata;Administrativo;13;Sí;Técnico nivel superior;Operativo: Inspector;22-01-2024;22-01-2024
106;12875445-8;Pino Alvarez Rodrigo;Sub Direcc.Fisc.Emer. y Seg.Interna;Contrata;Administrativo;13;Sí;Enseñanza media completa;Operativo: Inspector;01-01-2020;01-06-2023
107;7969990-K;Pinto Ardiles Sergio Roberto;Sub Direcc.Fisc.Emer. y Seg.Interna;Contrata;Administrativo;13;Sí;Enseñanza media completa;Operativo: Inspector;03-04-2017;03-04-2017
108;9157917-0;Poblete Leiva Vicente Iván;Sub Direcc.Fisc.Emer. y Seg.Interna;Contrata;Administrativo;13;Sí;Enseñanza media completa;Operativo: Inspector;01-01-2020;01-06-2023
109;11948609-2;Quezada Bravo Jorge;Sub Direcc.Fisc.Emer. y Seg.Interna;Contrata;Administrativo;13;Sí;Enseñanza media completa;Operativo: Inspector;01-08-2016;01-06-2023
110;13234153-2;Quezada Domenech Carlos Rodrigo;Sub Direcc.Fisc.Emer. y Seg.Interna;Contrata;Administrativo;12;Sí;Enseñanza media completa;Administrativo: Supervisa contrato guardias;29-07-2002;01-01-2023
111;9608080-8;Ramirez Egaña Jaime Rolando;Sub Direcc.Fisc.Emer. y Seg.Interna;Contrata;Administrativo;13;Sí;Enseñanza media completa;Operativo: Inspector;01-01-2020;01-01-2020
112;9187593-4;Retamal Araya Hugo Fernando;Sub Direcc.Fisc.Emer. y Seg.Interna;Contrata;Administrativo;13;Sí;Enseñanza media completa;Supervisor;01-03-2002;01-03-2002
113;8777730-8;Reyes Cavieres Luis Antonio;Sub Direcc.Fisc.Emer. y Seg.Interna;Contrata;Administrativo;13;Sí;Enseñanza media completa;Operativo: Inspector;01-08-2016;01-06-2023
114;17181208-9;Riquelme Mora Miguel Angel;Sub Direcc.Fisc.Emer. y Seg.Interna;Contrata;Administrativo;12;No;Enseñanza media completa;Administrativo;06-07-2022;01-03-2026
115;9099911-7;Salas Micachich Walter Christian;Sub Direcc.Fisc.Emer. y Seg.Interna;Contrata;Administrativo;13;Sí;Enseñanza media completa;Operativo: Inspector;01-08-2019;01-06-2023
116;11341222-4;Salinas Reyes José Luis;Sub Direcc.Fisc.Emer. y Seg.Interna;Contrata;Administrativo;13;Sí;Enseñanza media completa;Operativo: Inspector;01-09-2016;01-09-2016
117;15716340-K;Santana Rodriguez Manuel Antonio;Sub Direcc.Fisc.Emer. y Seg.Interna;Contrata;Administrativo;13;Sí;Enseñanza media completa;Operativo: Inspector;01-01-2020;01-06-2023
118;13700559-K;Schweir Concha Jaime;Sub Direcc.Fisc.Emer. y Seg.Interna;Contrata;Administrativo;11;Sí;Enseñanza media completa;Jefe Operativo;01-08-2016;01-06-2023
119;16964039-4;Silva Antiñir Alberto;Sub Direcc.Fisc.Emer. y Seg.Interna;Contrata;Administrativo;13;Sí;Enseñanza media completa;Operativo: Inspector;01-01-2020;01-01-2020
120;12641930-9;Silva Del Pozo Fernando Leonardo;Sub Direcc.Fisc.Emer. y Seg.Interna;Contrata;Administrativo;13;Sí;Enseñanza media completa;Operativo: Inspector;19-05-2025;19-05-2025
121;13637168-1;Tamayo Herrera Jorge Carlos;Sub Direcc.Fisc.Emer. y Seg.Interna;Contrata;Administrativo;12;Sí;Enseñanza media completa;Analista/Supervisor;01-09-2010;03-01-2022
122;7502277-8;Vargas Quintanilla Pedro Luis;Sub Direcc.Fisc.Emer. y Seg.Interna;Contrata;Administrativo;12;Sí;Enseñanza media completa;Administrativo/Supervisor;17-07-2017;01-06-2023
123;8774132-K;Vasquez Pozo Ricardo Marcelo;Sub Direcc.Fisc.Emer. y Seg.Interna;Planta;Profesionales;5;No;Ingeniero Geome;Encargado Departamento de operaciones de fiscalización;23-04-1992;23-04-1992
124;14134401-3;Vergara Aguilera Williams Hernán;Sub Direcc.Fisc.Emer. y Seg.Interna;Contrata;Administrativo;12;Sí;Enseñanza media completa;Supervisor;01-11-2009;01-01-2025
125;13669320-4;Vergara Alvarez Pablo Andres;Sub Direcc.Fisc.Emer. y Seg.Interna;Planta;Profesionales;11;Sí;Psicólogo;Encargado de personas de Fiscalización;08-07-2013;14-05-2023
126;12880501-K;Vergara Guerrero Cristian Andrés;Sub Direcc.Fisc.Emer. y Seg.Interna;Contrata;Administrativo;13;Sí;Enseñanza media completa;Operativo: Inspector/Motorista;01-01-2021;01-06-2023
127;9252714-K;Zavala Monroy Cristian René;Sub Direcc.Fisc.Emer. y Seg.Interna;Contrata;Administrativo;13;Sí;Enseñanza media completa;Operativo: Inspector;20-02-2017;01-06-2023
128;15670183-1;Aguilera Toro Hernán Enrique;Depto Administración de Servicios;Contrata;Administrativo;12;No;Enseñanza media completa;Coordinador de Radio Operadores/Supervisor;04-11-2019;04-11-2019
129;18347836-2;Allende Burgos Jordán Alexis;Depto Administración de Servicios;Contrata;Administrativo;13;No;Enseñanza media completa;Jefe de turno en CCTV;19-05-2025;01-01-2026
130;11403705-2;Alvarado Acuña Cristian Manuel;Depto Administración de Servicios;Contrata;Administrativo;12;No;Enseñanza media completa;Coordinador de Línea 1403;01-01-2015;02-01-2025
131;15706930-6;Álvarez Retamal Felipe Andrés;Depto Administración de Servicios;Contrata;Técnico;10;No;Abogado;Encargado de Departamento Administración de Servicios;01-08-2016;06-01-2022
132;15292753-3;Alvarez Vásquez Luis Patricio;Depto Administración de Servicios;Contrata;Administrativo;12;No;Enseñanza media completa;Radio Operador CCTV;01-09-2010;01-06-2023
133;15909273-9;Bravo Dubo Víctor Manuel;Depto Administración de Servicios;Contrata;Administrativo;12;No;Enseñanza media completa;Radio Operador CCTV;27-05-2019;27-05-2019
134;10894519-2;Painevilo Painevil Cristian;Depto Administración de Servicios;Suplencia;Administrativo;15;No;Enseñanza media completa;Monitoreo CCTV;01-01-2026;01-01-2026
135;14220984-5;Curaqueo Huichaqueo Juan Patricio;Depto Administración de Servicios;Contrata;Administrativo;12;No;Enseñanza media completa;Radio Operador CCTV;26-05-2010;26-05-2010
136;18230299-6;Miranda Oporto Daniel Alberto;Depto Administración de Servicios;Suplencia;Administrativo;15;No;Enseñanza media completa;Monitoreo CCTV;07-01-2026;03-01-2026
137;9842914-K;Díaz Saavedra Claudio Patricio;Depto Administración de Servicios;Planta;Administrativo;13;No;Enseñanza media completa;Coordinador Analítica CCTV/Supervisor;03-12-2004;03-12-2012
138;19746414-3;González Tapia Diego José;Depto Administración de Servicios;Suplencia;Administrativo;15;No;Enseñanza media completa;Monitoreo CCTV;01-01-2026;14-01-2026
139;17816222-5;Donoso Donoso Pablo Alfonso;Depto Administración de Servicios;Contrata;Administrativo;12;No;Enseñanza media completa;Radio Operador CCTV;01-01-2020;02-06-2023
140;9807574-7;Velasco Sobarzo Edson Claudio;Depto Administración de Servicios;Suplencia;Administrativo;15;No;Enseñanza media completa;Monitoreo CCTV;01-01-2026;01-01-2026
141;15314434-6;Encina Urrutia Joseph Ismael;Depto Administración de Servicios;Contrata;Administrativo;12;No;Técnico en administración de empresas;Telefonista línea 1403;01-08-2016;12-01-2023
142;16045682-5;Flores Fuentes Luis Raúl;Depto Administración de Servicios;Contrata;Administrativo;13;No;Técnico en electricidad;Telefonista línea 1403;24-01-2022;01-01-2026
143;13476508-9;Espinoza Garrido Francisco Javier;Depto Administración de Servicios;Suplencia;Administrativo;15;No;Enseñanza media completa;Monitoreo CCTV;02-01-2026;02-01-2026
144;15735675-5;Martinez Jara Francisco Javier;Depto Administración de Servicios;Suplencia;Administrativo;15;No;Enseñanza media completa;Monitoreo CCTV;08-01-2026;09-01-2026
145;11770010-0;Gaete Bustos Juan Carlos;Depto Administración de Servicios;Contrata;Administrativo;12;No;Enseñanza media completa;Radio Operador CCTV;01-11-2009;01-01-2026
146;15619088-8;Meza Martinez German;Depto Administración de Servicios;Suplencia;Administrativo;15;No;Investigador policial;Monitoreo CCTV;02-01-2026;02-01-2026
147;10485306-4;Gonzalez Aguilera Luis Enrique;Depto Administración de Servicios;Contrata;Administrativo;12;No;Enseñanza media completa;Radio Operador CCTV;01-02-2013;01-01-2026
148;18646674-8;González Barra Adriana Genoveva;Depto Administración de Servicios;Contrata;Administrativo;13;No;Enseñanza media completa;Telefonista línea 1403;17-08-2022;17-08-2022
149;21986231-8;Valdés Otárola Isabel Andrea;Depto Administración de Servicios;Suplencia;Administrativo;15;No;Enseñanza media completa;Monitoreo CCTV;07-01-2026;07-01-2026
150;18161370-K;Cancino Ossandón Jaime Christopher;Depto Administración de Servicios;Suplencia;Administrativo;15;No;Enseñanza media completa;Monitoreo CCTV;13-01-2026;13-01-2026
151;16176870-7;Jarpa Pincheira Luis Esteban;Depto Administración de Servicios;Contrata;Administrativo;12;No;Enseñanza media completa;Radio Operador CCTV;01-04-2023;01-01-2024
152;19507344-9;Pinto Espinoza Javier Eduardo;Depto Administración de Servicios;Suplencia;Administrativo;15;No;Enseñanza media completa;Monitoreo CCTV;14-01-2026;02-01-2026
153;15430825-9;Jaramillo Ortega Juan Luis;Depto Administración de Servicios;Contrata;Administrativo;13;No;Enseñanza media completa;Monitoreo CCTV;13-01-2026;13-01-2026
154;20595648-4;San Martin Reyes Leandro Felipe;Depto Administración de Servicios;Suplencia;Administrativo;15;No;Enseñanza media completa;Monitoreo CCTV;01-01-2026;01-01-2026
155;18814924-3;Leiva Moises;Depto Administración de Servicios;Contrata;Administrativo;13;No;Enseñanza media completa;Jefe de turno en CCTV;;;
156;15715085-5;Maldonado Contreras Erika Paulina;Depto Administración de Servicios;Contrata;Administrativo;13;No;Enseñanza media completa;Telefonista línea 1403;17-08-2022;01-01-2026
157;14607860-5;Oyarce Sepulveda Miguel Fernando;Depto Administración de Servicios;Contrata;Administrativo;13;No;Enseñanza media completa;Control Interno Central Apoyo;01-08-2016;01-01-2026
158;12123837-3;Ramírez Fernández Rodrigo Andrés;Depto Administración de Servicios;Contrata;Administrativo;13;No;Enseñanza media completa;Jefe de turno en CCTV;01-12-2015;01-04-2022
159;9489565-0;Rojas Cuevas Juan Pablo;Depto Administración de Servicios;Planta;Administrativo;12;No;Enseñanza media completa;Coordinador Central de Monitoreo/Supervisor;01-03-1992;01-01-2024
160;19023805-9;Paillao Calfucura Sebastian Jesús;Depto Administración de Servicios;Suplencia;Administrativo;15;No;Enseñanza media completa;Monitoreo CCTV;01-01-2026;01-01-2026
161;16033208-5;Segura Avendaño Fernando Andres;Depto Administración de Servicios;Contrata;Administrativo;13;No;Enseñanza media completa;Jefe de turno en CCTV;08-05-2023;08-05-2023
162;16052609-2;Troncoso Badilla Jennifer Katiana;Depto Administración de Servicios;Contrata;Administrativo;13;No;Enseñanza media completa;Telefonista línea 1403;09-06-2025;01-01-2026
163;12869714-4;Vera Diaz Herman Alejandro;Depto Administración de Servicios;Contrata;Administrativo;12;No;Enseñanza media completa;Supervisor/Profesional área administrativa;18-01-2007;06-09-2025
164;11125531-8;Vergara Abarza Jorge Orlando;Depto Administración de Servicios;Contrata;Administrativo;12;No;Enseñanza media completa;Radio Operador CCTV;07-03-2011;07-01-2022
165;16452290-3;Vasquez Briceño Rodrigo Ariel;Depto Estudios y proyectos;Contrata;Técnico;9;No;Técnico En Administración Pública;Profesional;01-04-2009;02-03-2020
166;14159360-9;Escobar Rivas Cristian Andrés;Depto Estudios y proyectos;Contrata;Profesionales;7;No;Psicólogo;Coordinador del Observatorio;01-07-2022;01-07-2022
167;23955496-2;Nieto Garcia Jhoana Vanneza;Depto Estudios y proyectos;Planta;Jefatura;10;No;Psicóloga;Encargada de programa de reinserción social;15-06-2023;15-06-2023
168;18501869-5;Zuñiga Perez Alejandra Angelith;Depto Estudios y proyectos;Planta;Directivos;7;No;Cientista Social / MBA;Directivo: Gestión administrativa;07-03-2022;27-12-2024
169;17025967-K;Estay Astudillo Jaime Ignacio;Depto Estudios y proyectos;Contrata;Administrativo;12;No;Enseñanza Media Completa;Analista;02-12-2024;01-04-2025
170;17000534-1;Barra Lincura Catherine Vanessa;Depto Estudios y proyectos;Contrata;Profesionales;9;No;Geógrafo;Profesional;05-05-2025;05-05-2025
171;18725968-1;Muñoz Fuentes Phillips Santiago;Depto Estudios y proyectos;Planta;Técnico;14;No;Técnico Profesional En Dirección De Eventos;Técnico/Administrativo;15-06-2023;20-10-2025
172;19316081-6;Reyes Escobar Gerson;Depto Estudios y proyectos;Contrata;Profesionales;12;No;Geógrafo;Profesional;08-06-2026;08-06-2026
173;11959526-6;Solis Rozas Raúl;Dirección Seguridad Pública;Planta;Directivos;3;No;Ingeniero en sistemas de información;Directivo;23-05-2022;23-05-2022
174;8584300-1;Gutierrez Urra Guillermina del Carmen;Dirección Seguridad Pública;Contrata;Administrativo;12;No;Enseñanza media;Secretaria;17-08-2022;17-08-2022`;

const parsedInitial = rawData.trim().split("\n").map(line => {
  const cols = line.split(";");
  const rut = (cols[1]||"").trim().replace(/\./g,"").toUpperCase();
  const ins = (cols[7]||"").trim().toLowerCase();
  return {
    id: Date.now() + Math.random(),
    rut,
    nombre: (cols[2]||"").trim(),
    unidad: (cols[3]||"").trim(),
    contrato: (cols[4]||"").trim(),
    escalafon: (cols[5]||"").trim(),
    grado: (cols[6]||"").trim(),
    inspector: ["sí","si","s","yes","y","1","true"].includes(ins),
    profesion: (cols[8]||"").trim(),
    tipoFuncion: (cols[9]||"").trim(),
    fechaIngreso: parseDate((cols[10]||"").trim()),
    fechaFunciones: parseDate((cols[11]||"").trim()),
    cargo: "", fechaNacimiento: "", historialFunciones: [],
    formacion: "", testDrogas: "", documentos: [], activo: true,
    capacitaciones: Object.fromEntries(CAPS.map(c=>[c.id,"No aplica"])),
  };
}).filter(p => p.nombre && p.rut);

function loadStorage(key, fallback) {
  try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; } catch(e) { return fallback; }
}
function saveStorage(key, val) {
  try { localStorage.setItem(key, JSON.stringify(val)); } catch(e) {}
}

export default function App() {
  const [pros, setPros] = useState(() => {
    const saved = loadStorage(SK, null);
    return saved && saved.length > 0 ? saved : parsedInitial;
  });
  const [unis, setUnis] = useState(() => loadStorage(SKU, UNIDADES_DEFAULT));
  const [view, setView] = useState("lista");
  const [editData, setEditData] = useState(null);
  const [selId, setSelId] = useState(null);
  const [search, setSearch] = useState("");
  const [fU, setFU] = useState("");
  const [fI, setFI] = useState("");
  const [fC, setFC] = useState("");
  const [fA, setFA] = useState("activos");
  const [histInp, setHistInp] = useState("");
  const [msg, setMsg] = useState("");
  const [showUnis, setShowUnis] = useState(false);
  const [editUni, setEditUni] = useState({idx:-1,val:""});
  const [newUni, setNewUni] = useState("");
  const fileRef = useRef();

  const saveP = (d) => { setPros(d); saveStorage(SK, d); };
  const saveU = (d) => { setUnis(d); saveStorage(SKU, d); };

  const set = (k,v) => setEditData(p=>({...p,[k]:v}));
  const setCap = (id,v) => setEditData(p=>({...p,capacitaciones:{...p.capacitaciones,[id]:v}}));

  const filtered = pros.filter(p => {
    const q = search.toLowerCase();
    if(q && !p.nombre.toLowerCase().includes(q) && !(p.rut||"").includes(q) && !(p.profesion||"").toLowerCase().includes(q)) return false;
    if(fU && p.unidad !== fU) return false;
    if(fI === "si" && !p.inspector) return false;
    if(fI === "no" && p.inspector) return false;
    if(fC && p.contrato !== fC) return false;
    if(fA === "activos" && !p.activo) return false;
    if(fA === "inactivos" && p.activo) return false;
    return true;
  });

  const handleSave = () => {
    if(!editData.rut || !editData.nombre) { alert("RUT y nombre son obligatorios."); return; }
    const existe = pros.find(p => normRut(p.rut) === normRut(editData.rut) && p.id !== editData.id);
    if(existe) { alert("Ya existe un profesional con ese RUT."); return; }
    saveP(pros.find(p=>p.id===editData.id) ? pros.map(p=>p.id===editData.id?editData:p) : [...pros,editData]);
    setView("lista");
  };

  const handleFile = async(e) => {
    const file = e.target.files[0];
    if(!file) return;
    setMsg("Procesando...");
    try {
      const buf = await file.arrayBuffer();
      const wb = XLSX.read(buf, {type:"array"});
      const names = wb.SheetNames;
      const unified = names.find(n=>/(todos|all|completo|general|resumen)/i.test(n));
      const toRead = unified ? [unified] : names;
      const seen = new Set(); const rows = [];
      for(const name of toRead){
        const data = XLSX.utils.sheet_to_json(wb.Sheets[name], {defval:""});
        for(const row of data){
          const g=(...ks)=>{for(const k of ks){const v=row[k];if(v!==undefined&&v!=="")return String(v).trim();}return "";};
          const nombre = g("Nombre","NOMBRE","nombre");
          const rut = fmtRut(g("RUT","rut","Rut").replace(/\./g,"").toUpperCase());
          if(!nombre && !rut) continue;
          const key = rut || nombre;
          if(seen.has(key)) continue;
          seen.add(key);
          const ins = (g("Inspector","INSPECTOR","inspector")||"").toLowerCase();
          rows.push({
            id: Date.now()+Math.random(), rut, nombre,
            fechaIngreso: parseDate(g("Fecha de ingreso municipal","Fecha Ingreso Municipal")),
            fechaFunciones: parseDate(g("Fecha de inicio de funciones descritas","Fecha Inicio Funciones")),
            unidad: g("Subdirección","SUBDIRECCION","Subdireccion","subdirección","subdireccion","Unidad","UNIDAD"),
            contrato: g("Tipo de contrato","CONTRATO","Contrato"),
            escalafon: g("Escalafón actual","Escalafon actual","ESCALAFON","Escalafón"),
            grado: g("Grado","GRADO"),
            inspector: ["sí","si","s","yes","y","1","true"].includes(ins),
            profesion: g("Profesión informada","Profesion informada","PROFESION","Profesión"),
            tipoFuncion: g("Tipo de función que desempeña","Tipo de funcion","Tipo Función"),
            cargo:"", fechaNacimiento:"", historialFunciones:[], formacion:"", testDrogas:"", documentos:[], activo:true,
            capacitaciones: Object.fromEntries(CAPS.map(c=>[c.id,"No aplica"])),
          });
        }
      }
      if(!rows.length){ setMsg("No se encontraron filas con datos."); return; }
      let updated = [...pros]; let added=0, upd=0;
      for(const row of rows){
        const idx = updated.findIndex(p=>normRut(p.rut)===normRut(row.rut)&&row.rut!=="");
        if(idx>=0){ updated[idx]={...updated[idx],...row,id:updated[idx].id,capacitaciones:updated[idx].capacitaciones}; upd++; }
        else{ updated.push(row); added++; }
      }
      saveP(updated);
      const newUs = [...new Set(rows.map(r=>r.unidad).filter(Boolean))].filter(u=>!unis.includes(u));
      if(newUs.length) saveU([...unis,...newUs]);
      setMsg(`✓ ${added} agregados, ${upd} actualizados.`);
    } catch(err){ setMsg("Error: "+err.message); }
    e.target.value="";
  };

  const exportCSV = () => {
    const h = ["RUT","Nombre","Activo","F.Nacimiento","F.Ingreso","F.Funciones","Cargo","Profesión","Tipo Función","Inspector","Unidad","Escalafón","Grado","Contrato","Test Drogas",...CAPS.map(c=>c.id.toUpperCase())];
    const rows = pros.map(p=>[p.rut,p.nombre,p.activo?"Sí":"No",p.fechaNacimiento,p.fechaIngreso,p.fechaFunciones,p.cargo,p.profesion,p.tipoFuncion,p.inspector?"Sí":"No",p.unidad,p.escalafon,p.grado,p.contrato,p.testDrogas,...CAPS.map(c=>p.capacitaciones?.[c.id]||"No aplica")]);
    const csv = [h,...rows].map(r=>r.map(v=>`"${(v||"").toString().replace(/"/g,'""')}"`).join(",")).join("\n");
    const a = document.createElement("a"); a.href=URL.createObjectURL(new Blob(["\uFEFF"+csv],{type:"text/csv"})); a.download="profesionales_dsp.csv"; a.click();
  };

  const sel = pros.find(p=>p.id===selId);

  if(showUnis) return (
    <div style={{padding:"1rem",maxWidth:800,margin:"0 auto"}}>
      <div style={{display:"flex",alignItems:"center",gap:12,marginBottom:"1.5rem"}}>
        <button onClick={()=>setShowUnis(false)}>← Volver</button>
        <h2 style={{margin:0,fontSize:18,fontWeight:500}}>Gestionar unidades</h2>
      </div>
      <div style={{display:"flex",flexDirection:"column",gap:6,marginBottom:"1.5rem"}}>
        {unis.map((u,i)=>(
          <div key={i} style={{display:"grid",gridTemplateColumns:"1fr auto auto",gap:8,alignItems:"center",...card}}>
            {editUni.idx===i
              ? <><input value={editUni.val} onChange={e=>setEditUni({idx:i,val:e.target.value})}/><button onClick={()=>{const old=unis[i];const nu=unis.map((x,j)=>j===i?editUni.val.trim():x);saveU(nu);saveP(pros.map(p=>p.unidad===old?{...p,unidad:editUni.val.trim()}:p));setEditUni({idx:-1,val:""});}}>Guardar</button><button onClick={()=>setEditUni({idx:-1,val:""})}>Cancelar</button></>
              : <><span style={{fontSize:13}}>{u}</span><button onClick={()=>setEditUni({idx:i,val:u})}>Renombrar</button><button onClick={()=>{if(confirm("¿Eliminar?"))saveU(unis.filter((_,j)=>j!==i));}}>Eliminar</button></>
            }
          </div>
        ))}
      </div>
      <div style={{display:"flex",gap:8}}>
        <input placeholder="Nueva unidad…" value={newUni} onChange={e=>setNewUni(e.target.value)} style={{flex:1}}/>
        <button onClick={()=>{if(!newUni.trim())return;saveU([...unis,newUni.trim()]);setNewUni("");}}>Agregar</button>
      </div>
    </div>
  );

  if(view==="detalle" && sel) return (
    <div style={{padding:"1rem",maxWidth:800,margin:"0 auto"}}>
      <div style={{display:"flex",alignItems:"center",gap:12,marginBottom:"1.5rem",flexWrap:"wrap"}}>
        <button onClick={()=>setView("lista")}>← Volver</button>
        <div style={{width:40,height:40,borderRadius:"50%",background:"#dbeafe",display:"flex",alignItems:"center",justifyContent:"center",fontWeight:500,fontSize:13,color:"#1e40af"}}>{ini(sel.nombre)}</div>
        <div style={{flex:1}}>
          <h2 style={{margin:0,fontSize:18,fontWeight:500}}>{sel.nombre}</h2>
          <p style={{margin:0,fontSize:12,color:"#6b7280"}}>{sel.rut} · {sel.profesion||sel.cargo||"Sin cargo"}</p>
        </div>
        <button onClick={()=>saveP(pros.map(p=>p.id===sel.id?{...p,activo:!p.activo}:p))}>{sel.activo?"Marcar baja":"Reactivar"}</button>
        <button onClick={()=>{setEditData({...sel,capacitaciones:{...sel.capacitaciones},historialFunciones:[...(sel.historialFunciones||[])],documentos:[...(sel.documentos||[])]});setView("form");}}>Editar</button>
      </div>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8,marginBottom:"1.5rem"}}>
        {[["Fecha nacimiento",sel.fechaNacimiento],["Fecha ingreso",sel.fechaIngreso],["Fecha funciones",sel.fechaFunciones],["Profesión",sel.profesion],["Tipo función",sel.tipoFuncion],["Unidad",sel.unidad],["Escalafón",sel.escalafon],["Grado",sel.grado],["Contrato",sel.contrato],["Inspector/a",sel.inspector?"Sí":"No"],["Test drogas",sel.testDrogas],["Formación",sel.formacion]].map(([k,v])=>(
          <div key={k} style={card}><p style={{margin:0,fontSize:11,color:"#6b7280"}}>{k}</p><p style={{margin:0,fontSize:13,fontWeight:500}}>{v||"—"}</p></div>
        ))}
      </div>
      {(sel.historialFunciones||[]).length>0&&<div style={{marginBottom:"1rem"}}><p style={{fontSize:13,fontWeight:500,color:"#6b7280",margin:"0 0 6px"}}>Historial fechas de funciones</p><div style={{display:"flex",flexWrap:"wrap",gap:6}}>{sel.historialFunciones.map((h,i)=><span key={i} style={{fontSize:12,padding:"3px 8px",background:"#dbeafe",color:"#1e40af",borderRadius:6}}>{h.fecha}</span>)}</div></div>}
      {(sel.documentos||[]).length>0&&<div style={{marginBottom:"1rem"}}><p style={{fontSize:13,fontWeight:500,color:"#6b7280",margin:"0 0 6px"}}>Documentos</p>{sel.documentos.map((d,i)=><div key={i} style={{fontSize:13,padding:"4px 8px",...card,marginBottom:4}}>📄 {d}</div>)}</div>}
      <p style={{fontSize:13,fontWeight:500,color:"#6b7280",margin:"0 0 8px"}}>Capacitaciones Ley N° 21.802</p>
      <div style={{display:"flex",flexDirection:"column",gap:6}}>
        {CAPS.map(c=>{const est=sel.capacitaciones?.[c.id]||"No aplica";return(
          <div key={c.id} style={{display:"grid",gridTemplateColumns:"1fr auto",gap:12,alignItems:"center",padding:"7px 10px",...card}}>
            <span style={{fontSize:13}}>{c.label}</span>
            <span style={{fontSize:11,padding:"2px 8px",borderRadius:6,background:CAP_BG[est],color:CAP_TX[est],whiteSpace:"nowrap"}}>{est}</span>
          </div>
        );})}
      </div>
    </div>
  );

  if(view==="form" && editData) return (
    <div style={{padding:"1rem",maxWidth:800,margin:"0 auto"}}>
      <div style={{display:"flex",alignItems:"center",gap:12,marginBottom:"1.5rem"}}>
        <button onClick={()=>setView("lista")}>← Volver</button>
        <h2 style={{margin:0,fontSize:18,fontWeight:500}}>{editData.nombre||"Nuevo profesional"}</h2>
      </div>
      <section style={{marginBottom:"1.5rem"}}>
        <p style={sec}>Datos personales</p>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
          <div><label style={lbl}>RUT *</label><input value={editData.rut} onChange={e=>set("rut",fmtRut(e.target.value))} placeholder="12.345.678-9"/></div>
          <div><label style={lbl}>Nombre completo *</label><input value={editData.nombre} onChange={e=>set("nombre",e.target.value)}/></div>
          <div><label style={lbl}>Fecha de nacimiento</label><input type="date" value={editData.fechaNacimiento} onChange={e=>set("fechaNacimiento",e.target.value)}/></div>
          <div><label style={lbl}>Profesión informada</label><input value={editData.profesion||""} onChange={e=>set("profesion",e.target.value)}/></div>
        </div>
      </section>
      <section style={{marginBottom:"1.5rem"}}>
        <p style={sec}>Datos laborales</p>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
          <div><label style={lbl}>Fecha ingreso municipal</label><input type="date" value={editData.fechaIngreso} onChange={e=>set("fechaIngreso",e.target.value)}/></div>
          <div><label style={lbl}>Fecha inicio de funciones</label><input type="date" value={editData.fechaFunciones} onChange={e=>set("fechaFunciones",e.target.value)}/></div>
          <div><label style={lbl}>Cargo</label><input value={editData.cargo} onChange={e=>set("cargo",e.target.value)}/></div>
          <div><label style={lbl}>Tipo de función</label><select value={editData.tipoFuncion||""} onChange={e=>set("tipoFuncion",e.target.value)}><option value="">— Seleccionar —</option>{TIPOS_FUNCION.map(t=><option key={t}>{t}</option>)}</select></div>
          <div><label style={lbl}>Unidad</label><select value={editData.unidad} onChange={e=>set("unidad",e.target.value)}><option value="">— Seleccionar —</option>{unis.map(u=><option key={u}>{u}</option>)}</select></div>
          <div><label style={lbl}>Escalafón</label><select value={editData.escalafon} onChange={e=>set("escalafon",e.target.value)}><option value="">— Seleccionar —</option>{ESCALAFONES.map(x=><option key={x}>{x}</option>)}</select></div>
          <div><label style={lbl}>Grado</label><input type="number" value={editData.grado} onChange={e=>set("grado",e.target.value)} placeholder="Ej: 7"/></div>
          <div><label style={lbl}>Tipo de contrato</label><select value={editData.contrato} onChange={e=>set("contrato",e.target.value)}><option value="">— Seleccionar —</option>{CONTRATOS.map(c=><option key={c}>{c}</option>)}</select></div>
          <div style={{display:"flex",alignItems:"center",gap:8,paddingTop:20}}>
            <input type="checkbox" id="insp" checked={!!editData.inspector} onChange={e=>set("inspector",e.target.checked)} style={{width:16,height:16}}/>
            <label htmlFor="insp" style={{fontSize:14}}>Es inspector/a municipal</label>
          </div>
          <div style={{display:"flex",alignItems:"center",gap:8,paddingTop:20}}>
            <input type="checkbox" id="act" checked={editData.activo!==false} onChange={e=>set("activo",e.target.checked)} style={{width:16,height:16}}/>
            <label htmlFor="act" style={{fontSize:14}}>Activo/a en la institución</label>
          </div>
        </div>
      </section>
      <section style={{marginBottom:"1.5rem"}}>
        <p style={sec}>Historial de cambios de fecha de funciones</p>
        <div style={{display:"flex",gap:8,marginBottom:8}}>
          <input type="date" value={histInp} onChange={e=>setHistInp(e.target.value)} style={{flex:1}}/>
          <button onClick={()=>{if(!histInp)return;setEditData(p=>({...p,historialFunciones:[...(p.historialFunciones||[]),{fecha:histInp}]}));setHistInp("");}}>Agregar</button>
        </div>
        <div style={{display:"flex",flexWrap:"wrap",gap:6}}>
          {(editData.historialFunciones||[]).map((h,i)=>(
            <span key={i} style={{fontSize:12,padding:"3px 8px",background:"#dbeafe",color:"#1e40af",borderRadius:6,display:"flex",alignItems:"center",gap:4}}>
              {h.fecha}<span style={{cursor:"pointer"}} onClick={()=>setEditData(p=>({...p,historialFunciones:p.historialFunciones.filter((_,j)=>j!==i)}))}>×</span>
            </span>
          ))}
        </div>
      </section>
      <section style={{marginBottom:"1.5rem"}}>
        <p style={sec}>Formación y controles</p>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
          <div><label style={lbl}>Formación (título e institución)</label><input value={editData.formacion} onChange={e=>set("formacion",e.target.value)}/></div>
          <div><label style={lbl}>Fecha test de drogas</label><input type="date" value={editData.testDrogas} onChange={e=>set("testDrogas",e.target.value)}/></div>
        </div>
      </section>
      <section style={{marginBottom:"1.5rem"}}>
        <p style={sec}>Documentos de contratación</p>
        <div style={{display:"flex",gap:8,marginBottom:8}}>
          <input placeholder="Nombre o referencia del documento" id="docIn" style={{flex:1}}/>
          <button onClick={()=>{const v=document.getElementById("docIn").value.trim();if(!v)return;setEditData(p=>({...p,documentos:[...(p.documentos||[]),v]}));document.getElementById("docIn").value="";}}>Agregar</button>
        </div>
        {(editData.documentos||[]).map((d,i)=>(
          <div key={i} style={{fontSize:13,padding:"4px 8px",...card,display:"flex",justifyContent:"space-between",marginBottom:4}}>
            <span>📄 {d}</span><span style={{cursor:"pointer",color:"#dc2626"}} onClick={()=>setEditData(p=>({...p,documentos:p.documentos.filter((_,j)=>j!==i)}))}>×</span>
          </div>
        ))}
      </section>
      <section style={{marginBottom:"2rem"}}>
        <p style={sec}>Capacitaciones Ley N° 21.802</p>
        <div style={{display:"flex",flexDirection:"column",gap:8}}>
          {CAPS.map(c=>(
            <div key={c.id} style={{display:"grid",gridTemplateColumns:"1fr auto",gap:12,alignItems:"center",padding:"8px 10px",...card}}>
              <span style={{fontSize:13}}>{c.label}</span>
              <select value={editData.capacitaciones[c.id]||"No aplica"} onChange={e=>setCap(c.id,e.target.value)} style={{minWidth:130,fontSize:12}}>
                {ESTADOS_CAP.map(st=><option key={st}>{st}</option>)}
              </select>
            </div>
          ))}
        </div>
      </section>
      <div style={{display:"flex",gap:10,paddingBottom:"2rem"}}>
        <button onClick={handleSave} style={{fontWeight:500}}>Guardar</button>
        <button onClick={()=>setView("lista")}>Cancelar</button>
        {pros.find(p=>p.id===editData.id)&&<button onClick={()=>{if(!confirm("¿Eliminar?"))return;saveP(pros.filter(p=>p.id!==editData.id));setView("lista");}} style={{color:"#dc2626",marginLeft:"auto"}}>Eliminar</button>}
      </div>
    </div>
  );

  const activos = pros.filter(p=>p.activo!==false).length;
  const bajas = pros.filter(p=>p.activo===false).length;
  return (
    <div style={{padding:"1rem",maxWidth:900,margin:"0 auto"}}>
      <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:"1rem",flexWrap:"wrap"}}>
        <h2 style={{margin:0,fontSize:18,fontWeight:500,flex:1}}>Profesionales DSP</h2>
        <span style={{fontSize:12,color:"#6b7280"}}>{activos} activos · {bajas} bajas</span>
        <button onClick={()=>setShowUnis(true)} style={{fontSize:12}}>Gestionar unidades</button>
        <button onClick={exportCSV} style={{fontSize:12}}>Exportar CSV</button>
        <button onClick={()=>fileRef.current.click()} style={{fontSize:12}}>Importar Excel</button>
        <input ref={fileRef} type="file" accept=".xlsx,.xls" style={{display:"none"}} onChange={handleFile}/>
        <button onClick={()=>{setEditData(emptyP());setView("form");}} style={{fontSize:13,fontWeight:500}}>+ Agregar</button>
      </div>
      {msg&&<div style={{fontSize:12,padding:"6px 10px",borderRadius:6,background:"#dbeafe",color:"#1e40af",marginBottom:10}}>{msg}</div>}
      <div style={{display:"grid",gridTemplateColumns:"repeat(5,1fr)",gap:8,marginBottom:"1rem"}}>
        <input placeholder="Buscar…" value={search} onChange={e=>setSearch(e.target.value)}/>
        <select value={fU} onChange={e=>setFU(e.target.value)}><option value="">Todas las unidades</option>{unis.map(u=><option key={u}>{u}</option>)}</select>
        <select value={fC} onChange={e=>setFC(e.target.value)}><option value="">Todos los contratos</option>{CONTRATOS.map(c=><option key={c}>{c}</option>)}</select>
        <select value={fI} onChange={e=>setFI(e.target.value)}><option value="">Inspector/a: todos</option><option value="si">Solo inspectores</option><option value="no">No inspectores</option></select>
        <select value={fA} onChange={e=>setFA(e.target.value)}><option value="activos">Solo activos</option><option value="inactivos">Solo bajas</option><option value="todos">Todos</option></select>
      </div>
      {filtered.length===0
        ? <div style={{padding:"2rem",textAlign:"center",color:"#9ca3af",fontSize:14}}>{pros.length===0?"Aún no hay registros.":"Sin resultados."}</div>
        : <div style={{display:"flex",flexDirection:"column",gap:6}}>
            {filtered.map(p=>{
              const logradas = Object.values(p.capacitaciones||{}).filter(v=>v==="Lograda").length;
              return(
                <div key={p.id} onClick={()=>{setSelId(p.id);setView("detalle");}} style={{display:"grid",gridTemplateColumns:"auto 1fr auto auto",gap:12,alignItems:"center",padding:"10px 14px",background:"#fff",border:"1px solid #e5e7eb",borderRadius:12,cursor:"pointer",opacity:p.activo===false?0.55:1}}>
                  <div style={{width:36,height:36,borderRadius:"50%",background:"#dbeafe",display:"flex",alignItems:"center",justifyContent:"center",fontWeight:500,fontSize:12,color:"#1e40af",flexShrink:0}}>{ini(p.nombre)}</div>
                  <div>
                    <p style={{margin:0,fontSize:14,fontWeight:500}}>{p.nombre}{p.activo===false&&<span style={{fontSize:11,marginLeft:6,padding:"1px 6px",borderRadius:4,background:"#fee2e2",color:"#991b1b"}}>Baja</span>}</p>
                    <p style={{margin:0,fontSize:12,color:"#6b7280"}}>{p.rut} · {p.profesion||p.cargo||"Sin cargo"} · {p.unidad||"Sin unidad"}</p>
                  </div>
                  <div style={{display:"flex",gap:4,flexWrap:"wrap",justifyContent:"flex-end"}}>
                    {p.inspector&&<span style={{fontSize:11,padding:"2px 7px",borderRadius:6,background:"#fef3c7",color:"#92400e"}}>Inspector/a</span>}
                    {p.contrato&&<span style={{fontSize:11,padding:"2px 7px",borderRadius:6,background:"#f3f4f6",color:"#374151"}}>{p.contrato}</span>}
                  </div>
                  <div style={{fontSize:12,color:logradas===11?"#065f46":logradas>0?"#92400e":"#9ca3af",minWidth:40,textAlign:"right"}}>{logradas}/11</div>
                </div>
              );
            })}
          </div>
      }
    </div>
  );
}
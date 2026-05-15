import React, { useState } from "react";
import { downloadUnitPlanDocx, downloadLessonPlanDocx } from "./lib/buildDocx.js";

// ── Constants ─────────────────────────────────────────────────────────────────
const SUBJECTS = ["Science","Mathematics","English Language Arts","Arabic Language Acquisition B","Arabic Language Acquisition A","Social Studies","History","Geography","Art","Music","Physical Education","ICT / Computer Science","ESL / EAL","TOK / Philosophy","Other"];
const GRADES   = ["Grade 1","Grade 2","Grade 3","Grade 4","Grade 5","Grade 6","Grade 7 / MYP Year 2","Grade 8 / MYP Year 3","Grade 9 / MYP Year 4","Grade 10 / MYP Year 5","Grade 11","Grade 12"];
const MYP_GRADES = ["MYP Year 1","MYP Year 1-2","MYP Year 1-2-3","MYP Year 2","MYP Year 3","MYP Year 4","MYP Year 5","N/A"];
const LESSON_TYPES = ["Introduction / Launch","Vocabulary & Reading","Inquiry / Activity","STEM Connection","Review","Quiz","Discussion","Project Work","Assessment"];

const SEM1_WEEKS = [
  {w:1,dates:"Aug 4–8",note:"Aug 4 first day"},{w:2,dates:"Aug 11–15",note:"MAP Test / Aug 12 holiday"},
  {w:3,dates:"Aug 18–22",note:""},{w:4,dates:"Aug 25–29",note:""},{w:5,dates:"Sep 1–5",note:"Sep 3 AAPrimary"},
  {w:6,dates:"Sep 8–12",note:"Sep 3 AASecondary"},{w:7,dates:"Sep 15–19",note:"Sep 17 OLA"},
  {w:8,dates:"Sep 22–26",note:"Sep 26 PFC"},{w:9,dates:"Sep 29–Oct 3",note:"Field trip"},
  {w:10,dates:"Oct 6–10",note:"Oct 6 Teacher's Day"},{w:11,dates:"Oct 13–17",note:"Oct 13 holiday"},
  {w:12,dates:"Oct 20–24",note:"MID TERM BREAK",isBreak:true},{w:13,dates:"Oct 27–31",note:"MAP test / DP mock"},
  {w:14,dates:"Nov 3–7",note:"Nov 7 Sports Day"},{w:15,dates:"Nov 10–14",note:""},
  {w:16,dates:"Nov 17–21",note:"Nov 20 English Day"},{w:17,dates:"Nov 24–28",note:""},
  {w:18,dates:"Dec 1–5",note:"Dec 5 holiday"},{w:19,dates:"Dec 8–12",note:"Dec 8–10 Final exam"},
];
const SEM2_WEEKS = [
  {w:1,dates:"Jan 12–16",note:"Jan 12 First day"},{w:2,dates:"Jan 19–23",note:""},{w:3,dates:"Jan 26–30",note:""},
  {w:4,dates:"Feb 2–6",note:"Feb 4 AAPrimary"},{w:5,dates:"Feb 9–13",note:"Feb 10 AASecondary"},
  {w:6,dates:"Feb 16–20",note:"Feb 17 Chinese NY"},{w:7,dates:"Feb 23–27",note:"Stream Fair"},
  {w:8,dates:"Mar 2–6",note:"MAP test"},{w:9,dates:"Mar 9–13",note:""},
  {w:10,dates:"Mar 16–20",note:"Mar 20 EID Holiday"},{w:11,dates:"Mar 23–27",note:"Mar 26 International Day"},
  {w:12,dates:"Mar 30–Apr 3",note:"Field trip"},{w:13,dates:"Apr 6–10",note:"Apr 6 Holiday"},
  {w:14,dates:"Apr 13–17",note:"SONGKRAN HOLIDAY",isBreak:true},{w:15,dates:"Apr 20–24",note:"Apr 24 Thai Day"},
  {w:16,dates:"Apr 27–May 1",note:""},{w:17,dates:"May 4–8",note:"May 4 Holiday"},
  {w:18,dates:"May 11–15",note:"May 12 IB Orientation"},{w:19,dates:"May 18–22",note:""},
  {w:20,dates:"May 25–29",note:"May 29 holiday"},{w:21,dates:"Jun 2–5",note:"Jun 2–5 Final exam"},
  {w:22,dates:"Jun 8–12",note:"Jun 8–9 Supplementary"},
];

// Each semester: 3 units of 5 weeks each (non-break weeks)
// Sem1: Unit1=w1-7, Unit2=w8-11+13, Unit3=w14-19
// Sem2: Unit1=w1-7, Unit2=w8-13, Unit3=w15-22
const UNIT_WEEK_RANGES = {
  sem1: [[1,2,3,4,5,6,7],[8,9,10,11,13],[14,15,16,17,18]],
  sem2: [[1,2,3,4,5,6,7],[8,9,10,11,12,13],[15,16,17,18,19,20]],
};

// ── Styles ────────────────────────────────────────────────────────────────────
const NAVY = "#1E3A5F"; const BLUE = "#2563EB"; const LBLUE = "#EFF6FF";
const inp = { width:"100%",padding:"8px 11px",border:"1.5px solid #E2E8F0",borderRadius:7,
  fontFamily:"'DM Sans',sans-serif",fontSize:13,color:"#1E293B",background:"#FAFBFC",
  outline:"none",boxSizing:"border-box" };
const sel = {...inp};

function Label({children}) {
  return <div style={{fontSize:11,fontWeight:700,letterSpacing:"0.07em",textTransform:"uppercase",
    color:"#64748B",marginBottom:5,fontFamily:"'DM Sans',sans-serif"}}>{children}</div>;
}
function Card({children,style={}}) {
  return <div style={{background:"#fff",borderRadius:12,padding:"20px 22px",
    boxShadow:"0 2px 12px rgba(0,0,0,0.07)",marginBottom:16,...style}}>{children}</div>;
}
function SectionHead({children,color=NAVY}) {
  return <div style={{background:color,color:"#fff",fontWeight:700,fontSize:13,
    fontFamily:"'DM Sans',sans-serif",padding:"8px 14px",borderRadius:"6px 6px 0 0",
    marginBottom:0}}>{children}</div>;
}
function Spinner({text="Generating..."}) {
  return <span style={{display:"flex",alignItems:"center",gap:8,justifyContent:"center"}}>
    <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    <span style={{width:14,height:14,border:"2px solid rgba(255,255,255,0.3)",borderTop:"2px solid #fff",
      borderRadius:"50%",animation:"spin .7s linear infinite",display:"inline-block"}}/>
    {text}
  </span>;
}
function Btn({onClick,disabled,children,color=NAVY,small=false}) {
  return <button onClick={onClick} disabled={disabled} style={{
    padding:small?"6px 14px":"11px 20px",border:"none",borderRadius:8,
    background:disabled?"#94A3B8":color,color:"#fff",fontFamily:"'DM Sans',sans-serif",
    fontSize:small?12:13,fontWeight:700,cursor:disabled?"not-allowed":"pointer",
    display:"inline-flex",alignItems:"center",gap:6,whiteSpace:"nowrap"
  }}>{children}</button>;
}
function Tag({children,color="#DBEAFE",text="#1E40AF"}) {
  return <span style={{background:color,color:text,borderRadius:5,padding:"2px 8px",
    fontSize:11,fontWeight:700,fontFamily:"'DM Mono',monospace"}}>{children}</span>;
}

// ── AI helper ─────────────────────────────────────────────────────────────────


// ── DOCX download via Anthropic tool proxy ────────────────────────────────────
// We generate docx in-browser using a JS port approach — build the blob from the API
async function downloadDocx(type, aiData, meta) {
  if (type === "unit") {
    await downloadUnitPlanDocx(aiData, meta);
  } else {
    await downloadLessonPlanDocx(aiData, meta);
  }
}

// ── Lesson entry row ──────────────────────────────────────────────────────────
function LessonRow({idx, lesson, onChange}) {
  return (
    <div style={{display:"grid",gridTemplateColumns:"24px 1fr 120px 160px 1fr",
      gap:8,alignItems:"start",marginBottom:8,
      background:idx%2===0?"#F8FAFC":"#fff",padding:"8px 10px",borderRadius:7,
      border:"1px solid #E2E8F0"}}>
      <div style={{fontFamily:"'DM Mono',monospace",fontSize:12,fontWeight:700,
        color:NAVY,paddingTop:10,textAlign:"center"}}>{idx+1}</div>
      <div>
        <Label>Lesson Title / Topic</Label>
        <input style={inp} value={lesson.title} placeholder="e.g. Encounter the Phenomenon"
          onChange={e=>onChange("title",e.target.value)}/>
      </div>
      <div>
        <Label>Type</Label>
        <select style={sel} value={lesson.type} onChange={e=>onChange("type",e.target.value)}>
          {LESSON_TYPES.map(t=><option key={t}>{t}</option>)}
        </select>
      </div>
      <div>
        <Label>Textbook Pages</Label>
        <input style={inp} value={lesson.pages} placeholder="e.g. pp. 5–9"
          onChange={e=>onChange("pages",e.target.value)}/>
      </div>
      <div>
        <Label>Key Vocabulary</Label>
        <input style={inp} value={lesson.vocab} placeholder="e.g. matter, mass, volume"
          onChange={e=>onChange("vocab",e.target.value)}/>
      </div>
    </>
    }
    </div>
  );
}

// ── Week block for unit setup ─────────────────────────────────────────────────
function WeekBlock({weekNum, dateRange, note, lessons, lessonsPerWeek, onLessonChange, onLessonsPerWeekChange}) {
  return (
    <div style={{marginBottom:16,border:"1.5px solid #BFDBFE",borderRadius:10,overflow:"hidden"}}>
      <div style={{background:NAVY,padding:"8px 14px",display:"flex",alignItems:"center",
        justifyContent:"space-between"}}>
        <div>
          <span style={{fontFamily:"'DM Mono',monospace",fontWeight:700,fontSize:13,color:"#93C5FD"}}>
            Week {weekNum}
          </span>
          <span style={{fontSize:12,color:"rgba(255,255,255,0.6)",marginLeft:10}}>{dateRange}</span>
          {note && <span style={{fontSize:11,color:"#FCD34D",marginLeft:8}}>⚠ {note}</span>}
        </div>
        <div style={{display:"flex",alignItems:"center",gap:8}}>
          <span style={{fontSize:11,color:"rgba(255,255,255,0.6)"}}>Lessons this week:</span>
          <select value={lessonsPerWeek} onChange={e=>onLessonsPerWeekChange(parseInt(e.target.value))}
            style={{...sel,width:60,padding:"4px 6px",fontSize:12}}>
            {[1,2,3,4,5].map(n=><option key={n}>{n}</option>)}
          </select>
        </div>
      </div>
      <div style={{padding:"12px 12px 8px",background:"#FAFBFC"}}>
        {lessons.map((lesson,i)=>(
          <LessonRow key={i} idx={i} lesson={lesson}
            onChange={(field,val)=>onLessonChange(i,field,val)}/>
        ))}
      </div>
    </>
    }
    </div>
  );
}

// ── Generated lesson card (result view) ───────────────────────────────────────
function LessonCard({lesson, weekNum, weekDate}) {
  const [open,setOpen]=useState(true);
  const sectionStyle=(bg)=>({borderTop:"1px solid #E2E8F0"});
  const secLabel=(txt,bg,tc=NAVY)=>(
    <div style={{background:bg,padding:"6px 13px",borderBottom:"1px solid #E2E8F0"}}>
      <span style={{fontWeight:700,fontSize:12,color:tc,fontFamily:"'DM Sans',sans-serif"}}>{txt}</span>
    </div>
  );
  const secBody=(txt)=>(
    <div style={{padding:"9px 13px",background:"#fff",fontSize:13,lineHeight:1.8,
      color:"#334155",whiteSpace:"pre-wrap",fontFamily:"'DM Sans',sans-serif"}}>{txt}</div>
  );
  return (
    <div style={{marginBottom:14,border:"1.5px solid #93C5FD",borderRadius:9,overflow:"hidden"}}>
      <div style={{background:NAVY,padding:"6px 14px",display:"flex",alignItems:"center",gap:10}}>
        <span style={{fontFamily:"'DM Mono',monospace",fontSize:12,fontWeight:700,color:"#93C5FD"}}>
          Week {weekNum}
        </span>
        <span style={{fontSize:11,color:"rgba(255,255,255,0.5)"}}>{weekDate}</span>
      </div>
      <div style={{background:LBLUE,padding:"8px 14px",display:"flex",justifyContent:"space-between",
        alignItems:"center",borderBottom:"1px solid #BFDBFE",cursor:"pointer"}}
        onClick={()=>setOpen(o=>!o)}>
        <span style={{fontWeight:700,fontSize:13,color:NAVY,fontFamily:"'DM Sans',sans-serif"}}>
          {lesson.lessonTitle}
        </span>
        <span style={{color:BLUE,fontSize:14}}>{open?"▾":"▸"}</span>
      </div>
      {open && <>
        <div style={sectionStyle()}>
          {secLabel("Learning Objective","#F0F9FF","#0C4A6E")}
          {secBody(lesson.learningObjective)}
        </div>
        <div style={sectionStyle()}>
          {secLabel("Materials","#F8FAFC")}
          {secBody(lesson.materials)}
        </div>
        <div style={sectionStyle()}>
          {secLabel("Preparation","#F8FAFC")}
          {secBody(lesson.preparation)}
        </div>
        <div style={sectionStyle()}>
          {secLabel("Procedures","#F0FDF4","#14532D")}
          {secBody(lesson.procedures)}
        </div>
        <div style={sectionStyle()}>
          {secLabel("Assessment","#FFF7ED","#7C2D12")}
          {secBody(lesson.assessment)}
        </div>
        {lesson.closure && <div style={sectionStyle()}>
          {secLabel("Closure","#FDF4FF","#581C87")}
          {secBody(lesson.closure)}
        </div>}
      </>}
    </>
    }
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// MAIN APP
// ══════════════════════════════════════════════════════════════════════════════
export default function App() {
  // Pipeline step: "setup" | "units" | "generate"
  const [apiKey, setApiKey] = useState(()=>localStorage.getItem("ai_planner_key")||"");
  const [keySet, setKeySet] = useState(()=>!!localStorage.getItem("ai_planner_key"));
  const [step, setStep] = useState("setup");

  // ── Step 1: global setup ───────────────────────────────────────────────────
  const [school, setSchool] = useState({
    subject:"Science", grade:"Grade 5", facilitator:"",
    mypGrade:"N/A", year:"2025-2026"
  });
  const setS = k => e => setSchool(s=>({...s,[k]:e.target.value}));

  // 6 units (3 per semester), each with title + week data
  const makeUnit = (num, sem, unitInSem) => {
    const weekNums = UNIT_WEEK_RANGES[`sem${sem}`][unitInSem];
    const allWeeks = sem===1 ? SEM1_WEEKS : SEM2_WEEKS;
    const weeks = weekNums.map(wn=>{
      const wd = allWeeks.find(w=>w.w===wn)||{dates:"",note:""};
      return { weekNum:wn, dateRange:wd.dates, note:wd.note||"",
        lessonsPerWeek:4,
        lessons: Array.from({length:4},()=>({title:"",type:"Introduction / Launch",pages:"",vocab:""}))
      };
    });
    return { num, sem, unitInSem, title:"", mypGrade:"N/A",
      unitQuestion:"", keyConcat:"", relatedConcept:"", globalContext:"",
      weeks, generated:null, lessonsGenerated:null };
  };

  const [units, setUnits] = useState([
    makeUnit(1,1,0), makeUnit(2,1,1), makeUnit(3,1,2),
    makeUnit(4,2,0), makeUnit(5,2,1), makeUnit(6,2,2),
  ]);

  const [activeUnit, setActiveUnit] = useState(0);
  const [loadingUnit,  setLoadingUnit]  = useState(null); // unit idx
  const [loadingLesson,setLoadingLesson]= useState(null);
  const [error, setError] = useState("");

  async function callAI(prompt, maxTokens=8000) {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method:"POST",
      headers:{
        "Content-Type":"application/json",
        "X-Api-Key":apiKey,
        "anthropic-version":"2023-06-01",
        "anthropic-dangerous-direct-browser-access":"true"
      },
      body:JSON.stringify({model:"claude-sonnet-4-20250514",max_tokens:maxTokens,
        messages:[{role:"user",content:prompt}]})
    });
    const data = await res.json();
    if(data.error) throw new Error(data.error.message);
    const text = data.content.map(b=>b.text||"").join("");
    return JSON.parse(text.replace(/```json|```/g,"").trim());
  }

  // ── Update helpers ─────────────────────────────────────────────────────────
  const updateUnit = (idx, patch) =>
    setUnits(us=>us.map((u,i)=>i===idx?{...u,...patch}:u));

  const updateWeek = (uIdx, wIdx, patch) =>
    setUnits(us=>us.map((u,i)=>{
      if(i!==uIdx) return u;
      const weeks=[...u.weeks];
      weeks[wIdx]={...weeks[wIdx],...patch};
      return {...u,weeks};
    }));

  const updateLesson = (uIdx, wIdx, lIdx, field, val) =>
    setUnits(us=>us.map((u,i)=>{
      if(i!==uIdx) return u;
      const weeks=[...u.weeks];
      const lessons=[...weeks[wIdx].lessons];
      lessons[lIdx]={...lessons[lIdx],[field]:val};
      weeks[wIdx]={...weeks[wIdx],lessons};
      return {...u,weeks};
    }));

  const setLessonsPerWeek = (uIdx, wIdx, n) =>
    setUnits(us=>us.map((u,i)=>{
      if(i!==uIdx) return u;
      const weeks=[...u.weeks];
      const cur=weeks[wIdx].lessons;
      const lessons = n>cur.length
        ? [...cur,...Array.from({length:n-cur.length},()=>({title:"",type:"Introduction / Launch",pages:"",vocab:""}))]
        : cur.slice(0,n);
      weeks[wIdx]={...weeks[wIdx],lessonsPerWeek:n,lessons};
      return {...u,weeks};
    }));

  // ── Generate Unit Plan ─────────────────────────────────────────────────────
  async function generateUnitPlan(uIdx) {
    const u = units[uIdx];
    if (!u.title) { setError(`Please enter a title for Unit ${u.num}`); return; }
    setError(""); setLoadingUnit(uIdx);
    const lessonSummary = u.weeks.map(w=>{
      const ls = w.lessons.map((l,i)=>`Period ${i+1}: ${l.title||"(untitled)"} [${l.type}] ${l.pages?`pp.${l.pages}`""} ${l.vocab?`vocab:${l.vocab}`:""}`).join("; ");
      return `Week ${w.weekNum} (${w.dateRange}): ${ls}`;
    }).join("\n");

    try {
      const data = await callAI(`You are a curriculum designer for an international school.
Generate a complete IB/UBD Unit Plan in JSON.

UNIT DETAILS:
- Subject: ${school.subject}
- Grade: ${school.grade}
- MYP Grade: ${u.mypGrade||school.mypGrade||"N/A"}
- Unit ${u.num}: ${u.title}
- Essential Question: ${u.unitQuestion||"generate appropriate"}
- Key Concept: ${u.keyConcat||"generate appropriate"}
- Related Concept: ${u.relatedConcept||"generate appropriate"}
- Global Context: ${u.globalContext||"generate appropriate"}
- Facilitator: ${school.facilitator||"[Teacher]"}
- Weeks: ${u.weeks.length}
- Semester: ${u.sem}

LESSON SCHEDULE (use these exactly for weeklyTopics):
${lessonSummary}

RESPOND ONLY with valid JSON (no markdown):
{
  "statementOfInquiry":"...",
  "keyConcept":"...",
  "relatedConcept":"...",
  "globalContext":"...",
  "standards":"...",
  "learningObjectives":"...",
  "inquiryFactual":["q1","q2","q3"],
  "inquiryConceptual":["q1","q2"],
  "inquiryDebatable":["q1","q2"],
  "eslrs":{"academicAchievers":"","sociallyBalanced":"","effectiveCommunicators":"...","artisticallyAware":"","physicallyFit":""},
  "atl":[{"skill":"Communication; Oral, Reading, Writing, Presenting","detail":"..."},{"skill":"Social; Collaboration","detail":""},{"skill":"Self-Management; Organization, Reflection","detail":""},{"skill":"Research","detail":""},{"skill":"Thinking; Critical thinking, Innovation","detail":"..."}],
  "differentiation":{"approaching":"...","onLevel":"...","beyond":"..."},
  "weeklyTopics":[{"week":1,"topic":"..."}],
  "formativeAssessment":"...",
  "summativeAssessment":"...",
  "facilitatorReflectionPrior":"..."
}`);
      updateUnit(uIdx, {generated:data});
    } catch(e) { setError("Unit plan generation failed — "+e.message); }
    finally { setLoadingUnit(null); }
  }

  // ── Generate Lesson Plans ──────────────────────────────────────────────────
  async function generateLessonPlans(uIdx) {
    const u = units[uIdx];
    if (!u.generated) { setError("Generate the unit plan first."); return; }
    setError(""); setLoadingLesson(uIdx);

    const weekDetails = u.weeks.map(w=>{
      const ls = w.lessons.map((l,i)=>
        `{"period":${i+1},"title":"${l.title||`Period ${i+1}`}","type":"${l.type}","pages":"${l.pages}","vocab":"${l.vocab}"}`
      ).join(",");
      return `{"weekNum":${w.weekNum},"dateRange":"${w.dateRange}","lessons":[${ls}]}`;
    }).join(",");

    try {
      const data = await callAI(`You are an expert teacher. Generate a complete set of 45-minute lesson plans for a full unit.

UNIT: ${school.subject} | ${school.grade} | Unit ${u.num}: ${u.title}
FACILITATOR: ${school.facilitator||"[Teacher]"}
UNIT QUESTION: ${u.generated.statementOfInquiry}
KEY CONCEPT: ${u.generated.keyConcept}

WEEK SCHEDULE:
${u.weeks.map(w=>`Week ${w.weekNum} (${w.dateRange}): `+w.lessons.map((l,i)=>`P${i+1}=${l.title||"lesson"}[${l.type}]${l.pages?` pp.${l.pages}`:""}${l.vocab?` vocab:${l.vocab}`:""}`).join(", ")).join("\n")}

RULES FOR EVERY LESSON (45 min):
1. Procedures MUST include GROUP WORK (exactly 20 min) and INDIVIDUAL WORK (10 min)
2. Time all segments to sum to exactly 45 min
3. Use the lesson title, type, pages, and vocab provided above
4. Assessment includes a Closure note for the last lesson of each week

RESPOND ONLY with valid JSON:
{
  "unitSummary":"2-sentence overview",
  "weeks":[
    {
      "weekNumber":1,
      "dateRange":"...",
      "lessons":[
        {
          "lessonTitle":"Lesson 1: Week 1, Period 1 – [title from schedule]",
          "learningObjective":"• Students will...\\n• Students will...",
          "materials":"• item\\n• item",
          "preparation":"• step\\n• step",
          "procedures":"Introduction (5 mins)\\n...\\n\\nGroup Work (20 mins)\\n...\\n\\nIndividual Work (10 mins)\\n...\\n\\nClass Discussion (5 mins)\\n...\\n\\nClosure (5 mins)\\n...",
          "assessment":"...",
          "closure":""
        }
      ]
    }
  ]
}
Generate ALL weeks and ALL lessons exactly as scheduled. Be detailed and practical.`, 12000);
      updateUnit(uIdx, {lessonsGenerated:data});
    } catch(e) { setError("Lesson plan generation failed — "+e.message); }
    finally { setLoadingLesson(null); }
  }

  // ── Semester progress bar ──────────────────────────────────────────────────
  const doneUnits    = units.filter(u=>u.generated).length;
  const doneLessons  = units.filter(u=>u.lessonsGenerated).length;

  // ══════════════════════════════════════════════════════════════════════════
  // RENDER
  // ══════════════════════════════════════════════════════════════════════════
  return (
    <div style={{minHeight:"100vh",background:"#F1F5F9",fontFamily:"'DM Sans',sans-serif"}}>
      {!keySet && (
        <div style={{minHeight:"100vh",background:"linear-gradient(160deg,#0F2044,#1E3A5F)",
          display:"flex",alignItems:"center",justifyContent:"center",padding:24}}>
          <div style={{background:"#fff",borderRadius:16,padding:"36px 32px",maxWidth:460,width:"100%",
            boxShadow:"0 8px 40px rgba(0,0,0,0.3)"}}>
            <div style={{textAlign:"center",marginBottom:24}}>
              <div style={{fontSize:40,marginBottom:10}}>📋</div>
              <h1 style={{fontSize:22,fontWeight:700,color:"#1E3A5F",marginBottom:8,fontFamily:"'DM Sans',sans-serif"}}>AI Academic Planner</h1>
              <p style={{fontSize:13,color:"#64748B",lineHeight:1.7,fontFamily:"'DM Sans',sans-serif"}}>
                Enter your Anthropic API key to get started.<br/>
                Get one at <a href="https://console.anthropic.com" target="_blank" rel="noreferrer" style={{color:"#2563EB",fontWeight:600}}>console.anthropic.com</a>
              </p>
            </div>
            <div style={{fontSize:11,fontWeight:700,letterSpacing:"0.08em",textTransform:"uppercase",color:"#475569",marginBottom:6,fontFamily:"'DM Sans',sans-serif"}}>Anthropic API Key</div>
            <input type="password" value={apiKey} onChange={e=>setApiKey(e.target.value)}
              onKeyDown={e=>{if(e.key==="Enter")saveKey();}}
              placeholder="sk-ant-..."
              style={{width:"100%",padding:"10px 13px",border:"1.5px solid #E2E8F0",borderRadius:8,
                fontFamily:"monospace",fontSize:13,color:"#1E293B",outline:"none",boxSizing:"border-box",marginBottom:14}}/>
            <button onClick={()=>{
              if(!apiKey.startsWith("sk-ant-")){alert("Please enter a valid key starting with sk-ant-");return;}
              localStorage.setItem("ai_planner_key",apiKey);setKeySet(true);
            }} style={{width:"100%",padding:"12px",border:"none",borderRadius:9,
              background:"linear-gradient(135deg,#1E3A5F,#2563EB)",color:"#fff",
              fontFamily:"'DM Sans',sans-serif",fontSize:14,fontWeight:700,cursor:"pointer"}}>
              Enter App →
            </button>
            <p style={{fontSize:11,color:"#94A3B8",textAlign:"center",marginTop:12,fontFamily:"'DM Sans',sans-serif"}}>
              Key stored only in your browser. ~$0.10–0.30 per unit.
            </p>
          </div>
        </div>
      )}
      {keySet && <>
      <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=DM+Mono:wght@400;600&display=swap" rel="stylesheet"/>

      {/* Top bar */}
      <div style={{background:NAVY,padding:"14px 24px",position:"sticky",top:0,zIndex:100,
        boxShadow:"0 2px 12px rgba(0,0,0,0.25)"}}>
        <div style={{maxWidth:1100,margin:"0 auto",display:"flex",alignItems:"center",
          justifyContent:"space-between"}}>
          <div>
            <div style={{fontFamily:"'DM Mono',monospace",fontSize:10,color:"#93C5FD",letterSpacing:"0.1em"}}>
              AI EDUCATION DEPARTMENT
            </div>
            <div style={{color:"#fff",fontWeight:700,fontSize:16,marginTop:2}}>
              Academic Plan Generator — {school.year}
            </div>
          </div>
          {/* Progress */}
          <div style={{display:"flex",gap:16,alignItems:"center"}}>
            {[
              {label:"Setup",done:school.subject&&school.facilitator,active:step==="setup"},
              {label:"Units",done:doneUnits===6,active:step==="units"},
              {label:"Lessons",done:doneLessons===6,active:step==="generate"},
            ].map((s,i)=>(
              <div key={i} style={{display:"flex",alignItems:"center",gap:6}}>
                <div style={{width:22,height:22,borderRadius:"50%",
                  background:s.done?"#22C55E":s.active?"#3B82F6":"rgba(255,255,255,0.15)",
                  display:"flex",alignItems:"center",justifyContent:"center",
                  fontSize:11,fontWeight:700,color:"#fff"}}>
                  {s.done?"✓":(i+1)}
                </div>
                <span style={{fontSize:12,color:s.active?"#fff":"rgba(255,255,255,0.5)",fontWeight:s.active?700:400}}>
                  {s.label}
                </span>
                {i<2 && <span style={{color:"rgba(255,255,255,0.2)"}}>→</span>}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div style={{maxWidth:1100,margin:"0 auto",padding:"24px 16px 60px"}}>

        {/* ── STEP 1: SETUP ─────────────────────────────────────────────── */}
        {step==="setup" && (
          <>
            <Card>
              <div style={{fontWeight:700,fontSize:17,color:NAVY,marginBottom:16,
                fontFamily:"'DM Sans',sans-serif"}}>
                📋 Step 1 — School & Subject Setup
              </div>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:14}}>
                <div>
                  <Label>Subject</Label>
                  <select style={sel} value={school.subject} onChange={setS("subject")}>
                    {SUBJECTS.map(s=><option key={s}>{s}</option>)}
                  </select>
                </div>
                <div>
                  <Label>Grade Level</Label>
                  <select style={sel} value={school.grade} onChange={setS("grade")}>
                    {GRADES.map(g=><option key={g}>{g}</option>)}
                  </select>
                </div>
                <div>
                  <Label>Facilitator Name</Label>
                  <input style={inp} value={school.facilitator} onChange={setS("facilitator")}
                    placeholder="Your full name"/>
                </div>
                <div>
                  <Label>MYP Grade (if applicable)</Label>
                  <select style={sel} value={school.mypGrade} onChange={setS("mypGrade")}>
                    {MYP_GRADES.map(g=><option key={g}>{g}</option>)}
                  </select>
                </div>
              </div>
            </Card>

            {/* Quick unit titles */}
            <Card>
              <div style={{fontWeight:700,fontSize:15,color:NAVY,marginBottom:4}}>
                🗂 6 Unit Titles — Full Academic Year
              </div>
              <div style={{fontSize:12,color:"#64748B",marginBottom:14}}>
                Enter the title for each unit. You'll add lesson details in the next step.
              </div>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
                {units.map((u,i)=>(
                  <div key={i} style={{background:u.sem===1?"#EFF6FF":"#F0FDF4",
                    border:`1.5px solid ${u.sem===1?"#BFDBFE":"#86EFAC"}`,
                    borderRadius:9,padding:"12px 14px"}}>
                    <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:8}}>
                      <Tag color={u.sem===1?"#DBEAFE":"#DCFCE7"} text={u.sem===1?"#1E40AF":"#14532D"}>
                        Sem {u.sem}
                      </Tag>
                      <span style={{fontWeight:700,fontSize:13,color:NAVY}}>Unit {u.num}</span>
                      <span style={{fontSize:11,color:"#94A3B8"}}>
                        Weeks {UNIT_WEEK_RANGES[`sem${u.sem}`][u.unitInSem].join(",")}
                      </span>
                    </div>
                    <input style={inp} value={u.title}
                      onChange={e=>updateUnit(i,{title:e.target.value})}
                      placeholder={`e.g. ${["Investigate Matter","Mixtures & Solutions","Changes in Matter","Forces & Motion","Energy Transfer","Ecosystems"][i]}`}/>
                  </div>
                ))}
              </div>
            </Card>

            {error && <div style={{background:"#FEF2F2",border:"1px solid #FCA5A5",borderRadius:8,
              padding:"10px 14px",color:"#B91C1C",fontSize:13,marginBottom:12}}>{error}</div>}

            <div style={{display:"flex",justifyContent:"flex-end"}}>
              <Btn onClick={()=>{
                if(!school.facilitator){setError("Please enter your facilitator name.");return;}
                if(units.some(u=>!u.title)){setError("Please enter a title for all 6 units.");return;}
                setError("");setStep("units");
              }} color={BLUE}>
                Next: Add Lesson Details →
              </Btn>
            </div>
          </>
        )}

        {/* ── STEP 2: UNIT SETUP + GENERATION ──────────────────────────── */}
        {step==="units" && (
          <>
            {/* Unit tabs */}
            <div style={{display:"flex",gap:6,marginBottom:16,flexWrap:"wrap"}}>
              {units.map((u,i)=>(
                <button key={i} onClick={()=>setActiveUnit(i)} style={{
                  padding:"7px 14px",borderRadius:8,border:"none",cursor:"pointer",
                  fontFamily:"'DM Sans',sans-serif",fontSize:12,fontWeight:700,
                  background:activeUnit===i?NAVY:"#fff",
                  color:activeUnit===i?"#fff":"#334155",
                  boxShadow:"0 1px 4px rgba(0,0,0,0.08)",
                  outline: u.generated?"2px solid #22C55E":"none",
                  outlineOffset:2
                }}>
                  {u.generated?"✓ ":""}{u.lessonsGenerated?"📖 ":""}Unit {u.num}
                  <span style={{fontWeight:400,marginLeft:4,fontSize:11,
                    color:activeUnit===i?"rgba(255,255,255,0.6)":"#94A3B8"}}>
                    Sem {u.sem}
                  </span>
                </button>
              ))}
              <div style={{flex:1,display:"flex",justifyContent:"flex-end",alignItems:"center",gap:10}}>
                <span style={{fontSize:12,color:"#64748B"}}>
                  {doneUnits}/6 unit plans · {doneLessons}/6 lesson sets
                </span>
                <Btn small onClick={()=>setStep("setup")} color="#64748B">← Back</Btn>
              </div>
            </div>

            {/* Active unit */}
            {(() => {
              const u = units[activeUnit];
              return (
                <>
                  {/* Unit metadata */}
                  <Card>
                    <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:14}}>
                      <div>
                        <span style={{fontWeight:700,fontSize:16,color:NAVY}}>Unit {u.num}: {u.title}</span>
                        <Tag color="#DBEAFE" text="#1E40AF" style={{marginLeft:8}}>Semester {u.sem}</Tag>
                      </div>
                      <div style={{display:"flex",gap:8}}>
                        {activeUnit>0 && <Btn small onClick={()=>setActiveUnit(activeUnit-1)} color="#64748B">← Prev</Btn>}
                        {activeUnit<5 && <Btn small onClick={()=>setActiveUnit(activeUnit+1)} color="#64748B">Next →</Btn>}
                      </div>
                    </div>
                    <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:12,marginBottom:12}}>
                      <div>
                        <Label>MYP Grade</Label>
                        <select style={sel} value={u.mypGrade||"N/A"}
                          onChange={e=>updateUnit(activeUnit,{mypGrade:e.target.value})}>
                          {MYP_GRADES.map(g=><option key={g}>{g}</option>)}
                        </select>
                      </div>
                      <div>
                        <Label>Essential Question (optional)</Label>
                        <input style={inp} value={u.unitQuestion||""} placeholder="How can...?"
                          onChange={e=>updateUnit(activeUnit,{unitQuestion:e.target.value})}/>
                      </div>
                      <div>
                        <Label>Key Concept (optional)</Label>
                        <input style={inp} value={u.keyConcat||""} placeholder="e.g. Communication"
                          onChange={e=>updateUnit(activeUnit,{keyConcat:e.target.value})}/>
                      </div>
                    </div>
                  </Card>

                  {/* Week blocks */}
                  <Card style={{padding:"16px 18px"}}>
                    <div style={{fontWeight:700,fontSize:14,color:NAVY,marginBottom:12}}>
                      📅 Lesson Schedule — {u.weeks.length} Weeks
                    </div>
                    {u.weeks.map((week,wIdx)=>(
                      <WeekBlock key={wIdx}
                        weekNum={week.weekNum} dateRange={week.dateRange} note={week.note}
                        lessons={week.lessons} lessonsPerWeek={week.lessonsPerWeek}
                        onLessonChange={(lIdx,field,val)=>updateLesson(activeUnit,wIdx,lIdx,field,val)}
                        onLessonsPerWeekChange={n=>setLessonsPerWeek(activeUnit,wIdx,n)}
                      />
                    ))}
                  </Card>

                  {error && <div style={{background:"#FEF2F2",border:"1px solid #FCA5A5",borderRadius:8,
                    padding:"10px 14px",color:"#B91C1C",fontSize:13,marginBottom:12}}>{error}</div>}

                  {/* Action buttons */}
                  <div style={{display:"flex",gap:10,flexWrap:"wrap",marginBottom:24}}>
                    <Btn onClick={()=>generateUnitPlan(activeUnit)}
                      disabled={loadingUnit!==null||loadingLesson!==null} color={NAVY}>
                      {loadingUnit===activeUnit
                        ? <Spinner text="Generating unit plan..."/>
                        : u.generated ? "↻ Regenerate Unit Plan" : "✨ Generate Unit Plan"}
                    </Btn>

                    {u.generated && (
                      <>
                        <Btn onClick={()=>generateLessonPlans(activeUnit)}
                          disabled={loadingUnit!==null||loadingLesson!==null} color="#059669">
                          {loadingLesson===activeUnit
                            ? <Spinner text="Generating lessons..."/>
                            : u.lessonsGenerated ? "↻ Regenerate Lesson Plans" : "📖 Generate Lesson Plans"}
                        </Btn>
                        <Btn small onClick={()=>downloadDocx("unit",u.generated,{
                          subject:school.subject,grade:school.grade,
                          facilitator:school.facilitator,unit:u.num,
                          unitTitle:u.title,weeks:u.weeks.length
                        })} color="#7C3AED">
                          ⬇ Download Unit Plan
                        </Btn>
                      </>
                    )}
                    {u.lessonsGenerated && (
                      <Btn small onClick={()=>downloadDocx("lesson",u.lessonsGenerated,{
                        subject:school.subject,grade:school.grade,
                        facilitator:school.facilitator,unit:u.num,unitTitle:u.title
                      })} color="#0369A1">
                        ⬇ Download Lesson Plans
                      </Btn>
                    )}
                  </div>

                  {/* Unit plan preview */}
                  {u.generated && (
                    <Card style={{background:LBLUE,border:"1.5px solid #BFDBFE"}}>
                      <div style={{fontWeight:700,fontSize:14,color:NAVY,marginBottom:10}}>
                        🗂 Unit Plan Preview — Unit {u.num}
                      </div>
                      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:8,marginBottom:10}}>
                        {[
                          ["Key Concept",u.generated.keyConcept],
                          ["Related Concept",u.generated.relatedConcept],
                          ["Global Context",u.generated.globalContext],
                        ].map(([k,v])=>(
                          <div key={k} style={{background:"#fff",borderRadius:7,padding:"8px 11px",
                            border:"1px solid #BFDBFE"}}>
                            <div style={{fontSize:10,fontWeight:700,color:"#64748B",textTransform:"uppercase",
                              letterSpacing:"0.07em",marginBottom:3}}>{k}</div>
                            <div style={{fontSize:13,color:NAVY,fontWeight:600}}>{v}</div>
                          </div>
                        ))}
                      </div>
                      <div style={{background:"#fff",borderRadius:7,padding:"10px 12px",
                        border:"1px solid #BFDBFE",fontSize:13,color:"#334155",fontStyle:"italic"}}>
                        <strong style={{color:NAVY}}>Statement of Inquiry:</strong> {u.generated.statementOfInquiry}
                      </div>
                      <div style={{marginTop:10,display:"grid",gridTemplateColumns:"80px 1fr",
                        border:"1px solid #BFDBFE",borderRadius:7,overflow:"hidden"}}>
                        {(u.generated.weeklyTopics||[]).map((wt,i)=>(
                          <>
                            <div key={`w${i}`} style={{background:i%2===0?"#DBEAFE":"#EFF6FF",
                              padding:"6px 10px",fontFamily:"'DM Mono',monospace",
                              fontSize:12,fontWeight:700,color:NAVY,
                              borderBottom:"1px solid #BFDBFE"}}>
                              Week {wt.week}
                            </div>
                            <div key={`t${i}`} style={{background:i%2===0?"#F0F9FF":"#fff",
                              padding:"6px 10px",fontSize:13,color:"#334155",
                              borderBottom:"1px solid #BFDBFE"}}>
                              {wt.topic}
                            </div>
                          </>
                        ))}
                      </div>
                    </Card>
                  )}

                  {/* Lesson plans preview */}
                  {u.lessonsGenerated && (
                    <div style={{marginTop:4}}>
                      <div style={{fontWeight:700,fontSize:14,color:NAVY,marginBottom:10}}>
                        📖 Lesson Plans — Unit {u.num}
                      </div>
                      {u.lessonsGenerated.weeks?.map((week,wi)=>
                        week.lessons?.map((lesson,li)=>(
                          <LessonCard key={`${wi}-${li}`} lesson={lesson}
                            weekNum={week.weekNumber||wi+1} weekDate={week.dateRange||""}/>
                        ))
                      )}
                    </div>
                  )}
                </>
              );
            })()}
          </>
        )}

      </div>
    </>
    }
    </div>
  );
}

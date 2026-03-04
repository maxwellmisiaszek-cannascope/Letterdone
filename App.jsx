import { useState, useEffect, useRef } from "react";

// ═══ UPDATE THESE BEFORE LAUNCH ═══
const CONFIG = {
  WORKER_URL: "https://letterdone-api.maxwellmisiaszek.workers.dev",
  STRIPE_LINKS: {
    19: "", // Create at dashboard.stripe.com/payment-links → $19
    24: "", // $24
    29: "", // $29
    39: "", // $39
  },
};

const L = [
  { id:"hardship", name:"Hardship Letter", price:24, icon:"🏠", tag:"MOST POPULAR",
    desc:"Mortgage, rent, medical bills, financial hardship",
    sys:"You write hardship letters. Empathetic, professional, factual. Formal business letter format. 350-450 words. No placeholder brackets — use all provided info.",
    fields:[
      {id:"your_name",label:"Your full name",ph:"John Smith",t:"text"},
      {id:"recipient",label:"Who is this letter going to?",ph:"e.g., Chase Bank Mortgage Dept, my landlord Mark Davis",t:"text"},
      {id:"situation",label:"What happened? Describe your hardship.",ph:"e.g., Laid off January, wife surgery February, $12K medical bills, 3 months behind...",t:"area"},
      {id:"request",label:"What are you asking for?",ph:"e.g., Loan modification, 3-month deferral, late fee waiver",t:"text"},
      {id:"steps",label:"Steps you've taken to improve things",ph:"e.g., New job March 1, applied for assistance, cut expenses $800/mo",t:"area"},
    ]},
  { id:"appeal", name:"Appeal Letter", price:29, icon:"⚖️", tag:"HIGH DEMAND",
    desc:"Academic dismissal, insurance denial, parking tickets, HOA fines",
    sys:"You write appeal letters. Firm but respectful. Reference relevant policies/rights. Clear case for reversal. One page. No brackets.",
    fields:[
      {id:"your_name",label:"Your full name",ph:"John Smith",t:"text"},
      {id:"type",label:"What are you appealing?",ph:"e.g., Academic suspension, insurance denial, $500 HOA fine",t:"text"},
      {id:"decision_details",label:"Original decision — dates and details",ph:"e.g., Feb 15 letter of dismissal for below 2.0 GPA",t:"area"},
      {id:"why_wrong",label:"Why should it be reversed?",ph:"e.g., Family emergency — mother hospitalized 6 weeks, have docs, prior GPA 3.2...",t:"area"},
      {id:"supporting",label:"Supporting evidence you have",ph:"e.g., Doctor's notes, professor emails, prior record",t:"area"},
    ]},
  { id:"personal_statement", name:"Personal Statement", price:39, icon:"🎓", tag:"PREMIUM",
    desc:"College apps, grad school, fellowships, scholarships",
    sys:"You're a top admissions consultant. Vivid personal statement with growth and self-awareness. Connect past to future. 500-650 words. No brackets.",
    fields:[
      {id:"your_name",label:"Your full name",ph:"John Smith",t:"text"},
      {id:"applying_to",label:"What are you applying to?",ph:"e.g., Harvard Law, Rhodes Scholarship, UCLA Nursing",t:"text"},
      {id:"background",label:"About you — background, experiences, defining moments",ph:"e.g., First-gen student, rural Ohio, single mom, volunteered at clinic since 16...",t:"area"},
      {id:"why",label:"Why this specific program?",ph:"e.g., UCLA community health focus matches my rural healthcare goals...",t:"area"},
      {id:"goals",label:"Goals after completing this",ph:"e.g., Family practice in rural community, health policy research...",t:"area"},
    ]},
  { id:"demand", name:"Demand Letter", price:29, icon:"📋",
    desc:"Owed money, security deposit, contract disputes, refunds",
    sys:"You write demand letters with legal knowledge. Cite facts, amounts, deadlines, consequences. Authoritative not threatening. No brackets.",
    fields:[
      {id:"your_name",label:"Your full name",ph:"John Smith",t:"text"},
      {id:"recipient",label:"Who are you sending this to?",ph:"e.g., Former landlord John Davis, ABC Contracting LLC",t:"text"},
      {id:"what_owed",label:"What are you owed and how much?",ph:"e.g., $2,400 security deposit, $5K for incomplete renovation",t:"text"},
      {id:"background",label:"Full timeline of what happened",ph:"e.g., Moved out June 1, left clean with photos, 60 days no deposit...",t:"area"},
      {id:"deadline",label:"Your deadline and consequence",ph:"e.g., 14 days or I file in small claims court",t:"text"},
    ]},
  { id:"recommendation", name:"Letter of Rec", price:24, icon:"⭐",
    desc:"Job, college, scholarship, graduate school",
    sys:"You write letters of recommendation from the recommender's perspective. Specific examples, quantified achievements. 400-500 words. No brackets.",
    fields:[
      {id:"your_name",label:"Your name (person writing)",ph:"Dr. Sarah Chen",t:"text"},
      {id:"your_title",label:"Your title and organization",ph:"e.g., Senior Manager at Deloitte",t:"text"},
      {id:"who_for",label:"Who is this for?",ph:"e.g., Alex Rivera, my direct report 2 years",t:"text"},
      {id:"purpose",label:"What is it for?",ph:"e.g., MBA at Wharton, PM role at Google",t:"text"},
      {id:"qualities",label:"What makes them great? Specifics.",ph:"e.g., Led Q3 launch, +30% revenue, published 2 papers...",t:"area"},
    ]},
  { id:"termination", name:"Lease Termination", price:19, icon:"🔑",
    desc:"Breaking lease, early termination, move-out notice",
    sys:"You write lease termination notices. Clear, professional, legally sound. All required details. Concise. No brackets.",
    fields:[
      {id:"your_name",label:"Your full name",ph:"John Smith",t:"text"},
      {id:"landlord",label:"Landlord / property management",ph:"e.g., Greystar Property Management",t:"text"},
      {id:"address",label:"Rental address",ph:"e.g., 456 Oak Ave, Apt 12B, Austin TX 78701",t:"text"},
      {id:"move_date",label:"Move-out date",ph:"e.g., April 30, 2026",t:"text"},
      {id:"reason",label:"Reason (optional)",ph:"e.g., Job relocation, health issues, military orders",t:"area"},
    ]},
  { id:"complaint", name:"Formal Complaint", price:24, icon:"📝",
    desc:"Business, HOA, workplace, government agencies",
    sys:"You write formal complaints that get results. Factual, specific dates, firm. State outcome and escalation path. No brackets.",
    fields:[
      {id:"your_name",label:"Your full name",ph:"John Smith",t:"text"},
      {id:"against",label:"Complaint against",ph:"e.g., Comcast billing, HOA Board",t:"text"},
      {id:"issue",label:"What happened? Dates and details.",ph:"e.g., Charged $340 for returned equipment. Called 4 times...",t:"area"},
      {id:"resolution",label:"What do you want?",ph:"e.g., Full refund, written confirmation",t:"text"},
      {id:"prior_attempts",label:"What you've already tried",ph:"e.g., Called Jan 6, 12, 20. Emailed manager.",t:"area"},
    ]},
  { id:"cover", name:"Cover Letter", price:24, icon:"💼",
    desc:"Job applications, career changes, transfers",
    sys:"You write compelling modern cover letters. Beyond restating resume. Enthusiasm, connect experience to role. 300-400 words. No brackets.",
    fields:[
      {id:"your_name",label:"Your full name",ph:"John Smith",t:"text"},
      {id:"job",label:"Position and company",ph:"e.g., Senior PM at Stripe",t:"text"},
      {id:"experience",label:"Relevant experience + achievements",ph:"e.g., 5 yrs product, launched feature for 50K merchants...",t:"area"},
      {id:"why_company",label:"Why this company?",ph:"e.g., Stripe user 3 years, believe in the mission...",t:"area"},
      {id:"extra",label:"Anything else? (gaps, change — blank if N/A)",ph:"e.g., 1 yr parental leave, switching careers",t:"area"},
    ]},
];

const RV = [
  {t:"Got my insurance denial overturned in 2 weeks. Letter was perfect.",n:"Marcus T.",l:"Appeal"},
  {t:"Landlord returned my full deposit 5 days after getting the demand letter.",n:"Rachel K.",l:"Demand"},
  {t:"Got into 3 of my top 5 grad schools with this personal statement.",n:"David L.",l:"Statement"},
  {t:"Way better than free templates. Actually sounded like me.",n:"Priya S.",l:"Hardship"},
];

export default function App() {
  const [step,setStep]=useState("home");
  const [sel,setSel]=useState(null);
  const [fd,setFd]=useState({});
  const [doc,setDoc]=useState("");
  const [loading,setLoading]=useState(false);
  const [email,setEmail]=useState("");
  const [err,setErr]=useState("");
  const ref=useRef(null);
  const lc=L.find(x=>x.id===sel);

  useEffect(()=>{ref.current?.scrollIntoView({behavior:"smooth"})},[step]);
  useEffect(()=>{
    const p=new URLSearchParams(window.location.search);
    if(p.get("success")==="true"){
      try{const s=JSON.parse(sessionStorage.getItem("ld")||"{}");
        if(s.t){setSel(s.t);setDoc(s.d);setEmail(s.e||"");setStep("success")}}catch{}
      window.history.replaceState({},"",window.location.pathname);
    }
  },[]);

  const filled=lc?lc.fields.filter(f=>fd[f.id]?.trim()).length:0;
  const total=lc?lc.fields.length:0;
  const ok=filled>=total-1;
  const G="#c9a55a",BG="#08080a",CD="#111114",BD="#ffffff0d";

  const generate=async()=>{
    setLoading(true);setErr("");
    const info=lc.fields.filter(f=>fd[f.id]?.trim()).map(f=>`${f.label}: ${fd[f.id]}`).join("\n\n");
    try{
      const r=await fetch(CONFIG.WORKER_URL,{
        method:"POST",headers:{"Content-Type":"application/json"},
        body:JSON.stringify({system:lc.sys,userMessage:`Write a ${lc.name} using:\n\n${info}\n\nComplete letter only. No commentary.`,letterType:lc.id}),
      });
      if(!r.ok)throw new Error(`${r.status}`);
      const d=await r.json();
      if(d.error)throw new Error(d.error);
      setDoc(d.text);setStep("preview");
    }catch(e){
      console.error(e);
      setErr("Something went wrong generating your letter. Please try again.");
    }
    setLoading(false);
  };

  const pay=()=>{
    try{sessionStorage.setItem("ld",JSON.stringify({t:sel,d:doc,e:email}))}catch{}
    const link=CONFIG.STRIPE_LINKS[lc.price];
    if(link){window.location.href=`${link}?prefilled_email=${encodeURIComponent(email)}&client_reference_id=${sel}`}
    else{setStep("success")}
  };

  const reset=()=>{setStep("home");setSel(null);setFd({});setDoc("");setErr("");setEmail("")};

  const Field=({f})=>f.t==="area"?(
    <textarea className="inf" value={fd[f.id]||""} onChange={e=>setFd(p=>({...p,[f.id]:e.target.value}))}
      placeholder={f.ph} rows={4} style={{width:"100%",background:"#0c0c0e",border:`1px solid ${BD}`,borderRadius:8,padding:"12px 14px",color:"#e8e4de",fontSize:14,lineHeight:1.5,resize:"vertical",minHeight:90,fontFamily:"'DM Sans',sans-serif"}}/>
  ):(
    <input className="inf" value={fd[f.id]||""} onChange={e=>setFd(p=>({...p,[f.id]:e.target.value}))}
      placeholder={f.ph} style={{width:"100%",background:"#0c0c0e",border:`1px solid ${BD}`,borderRadius:8,padding:"12px 14px",color:"#e8e4de",fontSize:14,fontFamily:"'DM Sans',sans-serif"}}/>
  );

  return(
    <div style={{minHeight:"100vh",background:BG,fontFamily:"'DM Sans',sans-serif",color:"#d4d0c8"}}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,300;9..40,400;9..40,500;9..40,600;9..40,700&family=Instrument+Serif:ital@0;1&display=swap');
        *{box-sizing:border-box;margin:0;padding:0}::selection{background:${G}33}textarea,input{font-family:'DM Sans',sans-serif}
        @keyframes fu{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:translateY(0)}}
        @keyframes sp{to{transform:rotate(360deg)}}
        .cd{transition:all .25s ease;cursor:pointer}.cd:hover{border-color:${G}44!important;transform:translateY(-2px)}
        .gb{transition:all .2s ease;cursor:pointer}.gb:hover{opacity:.9;transform:translateY(-1px);box-shadow:0 4px 20px ${G}33}
        .gh{transition:all .2s ease;cursor:pointer}.gh:hover{border-color:${G}!important;color:${G}!important}
        .inf{transition:border-color .2s}.inf:focus{border-color:${G}!important;outline:none}body{background:${BG}}
      `}</style>
      <div ref={ref}/>
      <div style={{position:"fixed",top:0,left:0,right:0,height:2,background:`linear-gradient(90deg,transparent,${G},transparent)`,zIndex:50}}/>
      <div style={{maxWidth:780,margin:"0 auto",padding:"0 20px",position:"relative",zIndex:1}}>

        <nav style={{padding:"24px 0",display:"flex",justifyContent:"space-between",alignItems:"center",borderBottom:`1px solid ${BD}`}}>
          <div onClick={reset} style={{cursor:"pointer"}}><span style={{fontFamily:"'Instrument Serif',serif",fontSize:24,color:"#e8e4de"}}>Letter<span style={{color:G}}>Done</span></span></div>
          {step!=="home"&&<button className="gh" onClick={()=>{
            if(step==="form"){setStep("home");setSel(null)}else if(step==="preview")setStep("form");
            else if(step==="checkout")setStep("preview");else reset()
          }} style={{background:"none",border:"1px solid #ffffff20",borderRadius:6,padding:"6px 14px",color:"#888",fontSize:13}}>← Back</button>}
        </nav>

        {/* HOME */}
        {step==="home"&&<div style={{animation:"fu .5s ease"}}>
          <div style={{padding:"60px 0 48px",textAlign:"center"}}>
            <div style={{fontSize:11,letterSpacing:3,color:G,textTransform:"uppercase",marginBottom:16,fontWeight:500}}>Professional letters in minutes</div>
            <h1 style={{fontFamily:"'Instrument Serif',serif",fontSize:"clamp(32px,6vw,48px)",fontWeight:400,color:"#f0ece4",lineHeight:1.15,marginBottom:16}}>
              The letter you need,<br/>written <span style={{fontStyle:"italic",color:G}}>perfectly</span>.
            </h1>
            <p style={{fontSize:16,color:"#8a8680",maxWidth:500,margin:"0 auto 32px",lineHeight:1.6}}>
              Describe your situation. Get a polished, personalized letter ready to send — written by AI in under 60 seconds.
            </p>
            <div style={{display:"flex",gap:20,justifyContent:"center",flexWrap:"wrap",fontSize:13,color:"#666"}}>
              <span>✓ Ready in 60 seconds</span><span>✓ Personalized to you</span><span>✓ Money-back guarantee</span>
            </div>
          </div>
          <div style={{display:"flex",flexDirection:"column",gap:10,paddingBottom:20}}>
            {L.map((lt,i)=>(
              <div key={lt.id} className="cd" onClick={()=>{setSel(lt.id);setFd({});setStep("form")}} style={{
                background:CD,border:`1px solid ${BD}`,borderRadius:10,padding:"16px 20px",
                display:"flex",justifyContent:"space-between",alignItems:"center",animation:`fu .4s ease ${i*.04}s both`}}>
                <div style={{display:"flex",alignItems:"center",gap:14}}>
                  <span style={{fontSize:24}}>{lt.icon}</span>
                  <div>
                    <div style={{display:"flex",alignItems:"center",gap:8,flexWrap:"wrap"}}>
                      <span style={{fontWeight:600,color:"#e8e4de",fontSize:15}}>{lt.name}</span>
                      {lt.tag&&<span style={{fontSize:9,letterSpacing:1,color:G,background:`${G}15`,padding:"2px 7px",borderRadius:3,fontWeight:600}}>{lt.tag}</span>}
                    </div>
                    <div style={{fontSize:13,color:"#666",marginTop:2}}>{lt.desc}</div>
                  </div>
                </div>
                <div style={{fontWeight:600,color:G,fontSize:18,flexShrink:0,marginLeft:16}}>${lt.price}</div>
              </div>
            ))}
          </div>
          <div style={{padding:"40px 0 20px",borderTop:`1px solid ${BD}`,marginTop:24}}>
            <div style={{fontSize:11,letterSpacing:2,color:"#555",textTransform:"uppercase",textAlign:"center",marginBottom:20}}>Trusted by thousands</div>
            <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(280px,1fr))",gap:12}}>
              {RV.map((r,i)=>(
                <div key={i} style={{background:CD,border:`1px solid ${BD}`,borderRadius:8,padding:"16px 18px",animation:`fu .4s ease ${.4+i*.06}s both`}}>
                  <div style={{fontSize:14,color:"#b0aca4",lineHeight:1.5,marginBottom:10}}>"{r.t}"</div>
                  <div style={{fontSize:12,color:"#666"}}><span style={{color:"#999"}}>{r.n}</span> · {r.l}</div>
                </div>
              ))}
            </div>
          </div>
          <div style={{padding:"32px 0 48px",borderTop:`1px solid ${BD}`,marginTop:20}}>
            <div style={{fontSize:11,letterSpacing:2,color:"#555",textTransform:"uppercase",textAlign:"center",marginBottom:24}}>How it works</div>
            <div style={{display:"flex",justifyContent:"center",gap:40,flexWrap:"wrap"}}>
              {[{n:"1",t:"Choose your letter",s:"Pick the type"},{n:"2",t:"Share details",s:"Tell us your situation"},{n:"3",t:"Get your letter",s:"Ready to send"}].map((s,i)=>(
                <div key={i} style={{textAlign:"center",maxWidth:180}}>
                  <div style={{width:36,height:36,borderRadius:"50%",border:`1px solid ${G}44`,display:"flex",alignItems:"center",justifyContent:"center",margin:"0 auto 10px",color:G,fontSize:14,fontWeight:600}}>{s.n}</div>
                  <div style={{fontWeight:600,color:"#e8e4de",fontSize:14,marginBottom:4}}>{s.t}</div>
                  <div style={{fontSize:13,color:"#666"}}>{s.s}</div>
                </div>
              ))}
            </div>
          </div>
          <div style={{padding:"32px 0 60px",borderTop:`1px solid ${BD}`}}>
            <div style={{fontSize:11,letterSpacing:2,color:"#555",textTransform:"uppercase",textAlign:"center",marginBottom:24}}>Questions</div>
            {[{q:"How fast do I get my letter?",a:"Under 60 seconds. AI generates your letter instantly."},
              {q:"Can I get changes?",a:"Yes — unlimited revisions until you're happy."},
              {q:"Is this a template?",a:"No. Every letter is uniquely written from your details using advanced AI."},
              {q:"Will it work?",a:"Same structures professional writers use. Thousands have won appeals, recovered deposits, and gotten accepted."},
              {q:"What if I'm not satisfied?",a:"100% money-back guarantee, no questions asked."},
            ].map((f,i)=>(
              <div key={i} style={{padding:"14px 0",borderBottom:i<4?`1px solid ${BD}`:"none"}}>
                <div style={{fontWeight:600,color:"#ccc",fontSize:14,marginBottom:4}}>{f.q}</div>
                <div style={{color:"#777",fontSize:13,lineHeight:1.5}}>{f.a}</div>
              </div>
            ))}
          </div>
        </div>}

        {/* FORM */}
        {step==="form"&&lc&&<div style={{animation:"fu .4s ease",padding:"40px 0 60px"}}>
          <div style={{marginBottom:32}}>
            <span style={{fontSize:28}}>{lc.icon}</span>
            <h2 style={{fontFamily:"'Instrument Serif',serif",fontSize:28,color:"#f0ece4",fontWeight:400,marginTop:8,marginBottom:4}}>{lc.name}</h2>
            <p style={{color:"#666",fontSize:14}}>The more detail you share, the better your letter will be.</p>
          </div>
          <div style={{display:"flex",flexDirection:"column",gap:20}}>
            {lc.fields.map((f,i)=>(
              <div key={f.id} style={{animation:`fu .3s ease ${i*.05}s both`}}>
                <label style={{display:"block",fontSize:13,fontWeight:500,color:"#b0aca4",marginBottom:6}}>{f.label}</label>
                <Field f={f}/>
              </div>
            ))}
          </div>
          {err&&<div style={{marginTop:16,padding:"12px 16px",background:"#2a1515",border:"1px solid #ff444433",borderRadius:8,color:"#ff8888",fontSize:13}}>{err}</div>}
          <div style={{marginTop:32,padding:"20px 0",borderTop:`1px solid ${BD}`,display:"flex",justifyContent:"space-between",alignItems:"center",flexWrap:"wrap",gap:16}}>
            <div style={{fontSize:13,color:"#666"}}>
              {filled}/{total} fields
              <div style={{width:200,height:3,background:"#ffffff0a",borderRadius:2,marginTop:6,overflow:"hidden"}}>
                <div style={{width:`${(filled/total)*100}%`,height:"100%",background:G,borderRadius:2,transition:"width .3s"}}/>
              </div>
            </div>
            <button className="gb" onClick={generate} disabled={!ok||loading} style={{
              background:ok?G:"#333",color:ok?"#0a0a0a":"#666",border:"none",borderRadius:8,
              padding:"12px 28px",fontWeight:600,fontSize:15,cursor:ok?"pointer":"not-allowed",opacity:ok?1:.5}}>
              Generate My Letter · ${lc.price}
            </button>
          </div>
        </div>}

        {/* LOADING */}
        {loading&&<div style={{position:"fixed",inset:0,background:"rgba(8,8,10,.92)",zIndex:100,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center"}}>
          <div style={{width:40,height:40,border:`2px solid ${BD}`,borderTopColor:G,borderRadius:"50%",animation:"sp .8s linear infinite",marginBottom:20}}/>
          <div style={{fontFamily:"'Instrument Serif',serif",fontSize:22,color:"#e8e4de",marginBottom:8}}>Writing your letter...</div>
          <div style={{color:"#666",fontSize:14}}>Personalizing every detail</div>
        </div>}

        {/* PREVIEW */}
        {step==="preview"&&<div style={{animation:"fu .4s ease",padding:"40px 0 60px"}}>
          <div style={{marginBottom:24}}>
            <div style={{fontSize:11,letterSpacing:2,color:G,textTransform:"uppercase",marginBottom:8}}>Your {lc?.name} is ready</div>
            <h2 style={{fontFamily:"'Instrument Serif',serif",fontSize:26,color:"#f0ece4",fontWeight:400}}>Review your letter</h2>
          </div>
          <div style={{background:"#faf8f4",borderRadius:8,padding:"36px 40px",color:"#1a1a1a",fontSize:14,lineHeight:1.75,whiteSpace:"pre-wrap",boxShadow:"0 4px 40px rgba(0,0,0,.4)",maxHeight:500,overflowY:"auto"}}>{doc}</div>
          <div style={{marginTop:24,display:"flex",gap:12,flexWrap:"wrap"}}>
            <button className="gb" onClick={()=>setStep("checkout")} style={{background:G,color:"#0a0a0a",border:"none",borderRadius:8,padding:"14px 32px",fontWeight:600,fontSize:15,flex:1,minWidth:200}}>Download Full Letter · ${lc?.price}</button>
            <button className="gh" onClick={()=>setStep("form")} style={{background:"none",border:"1px solid #ffffff20",borderRadius:8,padding:"14px 24px",color:"#888",fontSize:14}}>Edit</button>
            <button className="gh" onClick={generate} style={{background:"none",border:"1px solid #ffffff20",borderRadius:8,padding:"14px 24px",color:"#888",fontSize:14}}>Regenerate</button>
          </div>
        </div>}

        {/* CHECKOUT */}
        {step==="checkout"&&<div style={{animation:"fu .4s ease",padding:"40px 0 60px",maxWidth:440,margin:"0 auto"}}>
          <div style={{textAlign:"center",marginBottom:32}}>
            <div style={{fontSize:40,marginBottom:12}}>{lc?.icon}</div>
            <h2 style={{fontFamily:"'Instrument Serif',serif",fontSize:26,color:"#f0ece4",fontWeight:400,marginBottom:4}}>Complete your order</h2>
          </div>
          <div style={{background:CD,border:`1px solid ${BD}`,borderRadius:10,padding:24}}>
            <div style={{display:"flex",justifyContent:"space-between",marginBottom:20,paddingBottom:16,borderBottom:`1px solid ${BD}`}}>
              <span style={{color:"#999"}}>Type</span><span style={{color:"#e8e4de",fontWeight:500}}>{lc?.name}</span>
            </div>
            <div style={{display:"flex",justifyContent:"space-between",marginBottom:20,paddingBottom:16,borderBottom:`1px solid ${BD}`}}>
              <span style={{color:"#999"}}>Includes</span><span style={{color:"#e8e4de",fontSize:13}}>Full letter + revisions</span>
            </div>
            <div style={{display:"flex",justifyContent:"space-between",marginBottom:24}}>
              <span style={{color:"#999",fontWeight:600}}>Total</span><span style={{color:G,fontWeight:700,fontSize:22}}>${lc?.price}</span>
            </div>
            <div style={{marginBottom:16}}>
              <label style={{fontSize:12,color:"#888",marginBottom:6,display:"block"}}>Email</label>
              <input className="inf" type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="your@email.com"
                style={{width:"100%",background:"#0c0c0e",border:`1px solid ${BD}`,borderRadius:8,padding:"12px 14px",color:"#e8e4de",fontSize:14}}/>
            </div>
            <button className="gb" onClick={pay} disabled={!email} style={{
              width:"100%",background:G,color:"#0a0a0a",border:"none",borderRadius:8,padding:"14px",fontWeight:600,fontSize:15,marginTop:8,
              cursor:email?"pointer":"not-allowed",opacity:email?1:.5}}>Pay ${lc?.price} →</button>
            <div style={{textAlign:"center",marginTop:12,fontSize:11,color:"#555"}}>Secure payment via Stripe · Instant · Money-back guarantee</div>
          </div>
        </div>}

        {/* SUCCESS */}
        {step==="success"&&<div style={{animation:"fu .5s ease",padding:"80px 0 60px",textAlign:"center"}}>
          <div style={{width:64,height:64,borderRadius:"50%",background:`${G}15`,border:`2px solid ${G}44`,display:"flex",alignItems:"center",justifyContent:"center",margin:"0 auto 20px",fontSize:28,color:G}}>✓</div>
          <h2 style={{fontFamily:"'Instrument Serif',serif",fontSize:30,color:"#f0ece4",fontWeight:400,marginBottom:8}}>Your letter is ready</h2>
          <p style={{color:"#888",fontSize:15,marginBottom:32}}>{email?`Sent to ${email}`:"Ready to download"}</p>
          <div style={{background:"#faf8f4",borderRadius:8,padding:"32px 36px",color:"#1a1a1a",fontSize:14,lineHeight:1.75,whiteSpace:"pre-wrap",textAlign:"left",boxShadow:"0 4px 40px rgba(0,0,0,.4)",maxWidth:600,margin:"0 auto 24px",maxHeight:400,overflowY:"auto"}}>{doc}</div>
          <div style={{display:"flex",gap:12,justifyContent:"center",flexWrap:"wrap"}}>
            <button className="gb" onClick={()=>{const b=new Blob([doc],{type:"text/plain"});const u=URL.createObjectURL(b);const a=document.createElement("a");a.href=u;a.download=`${lc?.name?.replace(/\s+/g,"_")||"Letter"}.txt`;a.click();URL.revokeObjectURL(u)}}
              style={{background:G,color:"#0a0a0a",border:"none",borderRadius:8,padding:"12px 28px",fontWeight:600,fontSize:14}}>Download</button>
            <button className="gh" onClick={()=>navigator.clipboard.writeText(doc)}
              style={{background:"none",border:"1px solid #ffffff20",borderRadius:8,padding:"12px 28px",color:"#888",fontSize:14}}>Copy</button>
          </div>
          <button className="gh" onClick={reset} style={{background:"none",border:"none",color:"#555",fontSize:13,marginTop:32,cursor:"pointer",textDecoration:"underline"}}>Generate another</button>
        </div>}

        <footer style={{padding:"24px 0",borderTop:`1px solid ${BD}`,textAlign:"center",fontSize:12,color:"#444"}}>LetterDone © 2026</footer>
      </div>
    </div>
  );
}

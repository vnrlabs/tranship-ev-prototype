(function workspace(){
'use strict';
const app=document.getElementById('app'), menu=document.getElementById('menu');
const groups=[
 ['Workspace',[['dashboard','▦','Overview'],['bookings','▤','All bookings'],['register','＋','Customer / vehicle check-in']]],
 ['Service journeys',[['inHub','▱','Customer drop-off'],['rsa','ϟ','RSA assessment'],['onRoad','⚒','On-road repair'],['transport','⇄','Pickup & drop-off'],['pickup','↑','Pickup dispatch'],['drop','↓','Drop-off dispatch']]],
 ['Service operations',[['poc','◎','POC assignment'],['inspection','⌕','Vehicle inspection'],['estimate','▧','Estimate management'],['technician','⚒','Technician assignment'],['jobcard','▣','Job cards'],['progress','↻','Repair & quality check']]],
 ['Payments & delivery',[['rsaCharge','₹','RSA service charge'],['invoice','▤','Invoices'],['payments','₹','Payment links'],['challan','▧','Delivery challans'],['history','◷','Vehicle history']]]];
const meta={
 dashboard:['Overview','Monitor today’s bookings, requests and pending activities.','SHF001'],
 bookings:['All bookings','Search and manage the complete booking lifecycle.','SHF001'],
 register:['Customer / vehicle check-in','Register a new or returning customer and check in their vehicle.','SHF002'],
 rsa:['RSA assessment','Contact the customer, record the assessment and determine the service path.','SHF001 / SHF011'],
 poc:['POC assignment','Assign or reassign a point of contact for in-hub service.','SHF004'],
 inHub:['Customer drop-off','Manage walk-in and in-hub servicing from check-in to handover.','Workflow 1'],
 onRoad:['On-road repair','Manage roadside charges, technician arrival, repair and payment.','Workflow 2'],
 pickup:['Pickup dispatch','Assign a pickup team, record ETA and track collection to the hub.','SHF012'],
 drop:['Drop-off dispatch','Assign the delivery team and track vehicle return after service.','SHF012'],
 inspection:['Vehicle inspection','Record vehicle inspection findings and estimated service amount.','SHF003 / EVA007'],
 estimate:['Estimate management','Stage, preview and publish estimates for customer approval.','SHF005'],
 technician:['Technician assignment','Assign or reassign the technician responsible for repair.','SHF006'],
 jobcard:['Job cards','Upload, view, remove or replace manually prepared job cards.','SHF007'],
 progress:['Repair & quality check','Manage service milestones and view the status history.','SHF003'],
 rsaCharge:['RSA service charge','Generate and share the roadside assistance payment link; verify payment status.','SHF011'],
 invoice:['Invoices','Upload or replace invoices, publish to customers and set the next service date.','SHF008'],
 payments:['Payment links','Generate and share service payment links and monitor payment status.','SHF009'],
 transport:['Pickup & drop-off','Assign transport teams, update ETA and coordinate collection and delivery.','SHF012'],
 challan:['Delivery challans','Upload and make delivery documents available to the customer.','SHF010'],
 history:['Vehicle history','Review previous bookings and documents associated with a vehicle.','SHF013'],
 login:['Service Hub sign-in','Authorized staff access · simulated authentication','CFG005']};
const people={poc:['Meera S.','Sanjay P.'],tech:['Ravi K.','Asha M.','Kiran R.'],team:['Team A','Team B'],dropTeam:['Team A','Team B']};
const teams={'Team A':'Arun & Deepak · KA 03 TR 2150','Team B':'Nikhil & Farhan · KA 05 TR 4820'};
const docLabels={estimate:'Estimate', 'job card':'Job card',invoice:'Invoice',challan:'Delivery challan',receipt:'Payment receipt'};
const st=b=>status(b), all=()=>data.bookings, get=id=>all().find(b=>b.id===id), active=b=>st(b)!=='Completed';
const inhub=b=>['hub','pickup'].includes(b.flow);
const done=(b,s)=>b.history.includes(s)||st(b)===s;
const next=b=>flows[b.flow][b.step+1];
const waiting=b=>['Estimate awaiting approval','Invoice ready','Service charge pending'].includes(st(b));
const needStage=(b,s)=>st(b)===s||next(b)===s;
let page='dashboard',id='',tab='overview',origin='bookings',query='',modeFilter='All',queueFilter='all';
const sectionTabs=b=>[['overview','Overview'],...(b.flow!=='hub'?[['rsa','Assessment']]:[]),...(b.flow==='road'?[['rsaCharge','RSA charge']]:[]),...(b.flow==='pickup'?[['pickup','Pickup dispatch'],['transport','Transport'],['drop','Drop-off dispatch']]:[]),...(inhub(b)?[['poc','POC']]:[]),...(b.flow!=='pending'?[['inspection','Inspection'],['estimate','Estimate'],['technician','Technician'],...(inhub(b)?[['jobcard','Job card']]:[]),['progress','Service status'],['invoice','Invoice'],['payments','Payments'],...(inhub(b)?[['challan','Challan']]:[])]:[]),['history','Vehicle history']];
const pill=b=>'<span class="pill '+(st(b)==='Completed'?'':waiting(b)||b.flow==='pending'?'amber':'blue')+'">'+esc(st(b))+'</span>';
const a=(label,action,attrs={},kind='')=>'<button type="button" class="'+esc(kind)+'" data-action="'+esc(action)+'" '+Object.entries(attrs).map(([k,v])=>'data-'+k+'="'+esc(v)+'"').join(' ')+'>'+esc(label)+'</button>';
const goBtn=(label,p,kind='secondary',extra={})=>a(label,'go',{page:p,...extra},kind);
const open=(label,b,t='overview',kind='secondary')=>a(label,'open',{id:b.id,tab:t},kind);
const field=(label,name,value='',type='text',required=false,extra='')=>'<label>'+esc(label)+'<input name="'+esc(name)+'" type="'+type+'" value="'+esc(value??'')+'" '+(required?'required ':'')+extra+'></label>';
const textArea=(label,name,value='',required=false)=>'<label>'+esc(label)+'<textarea name="'+esc(name)+'" rows="3" '+(required?'required':'')+'>'+esc(value??'')+'</textarea></label>';
const opt=(value,label,selected)=>'<option value="'+esc(value)+'" '+(value===selected?'selected':'')+'>'+esc(label)+'</option>';
const select=(label,name,values,value='')=>'<label>'+esc(label)+'<select name="'+esc(name)+'" required>'+opt('','Select…',value)+values.map(x=>opt(x,x,value)).join('')+'</select></label>';
const form=(action,b,body,label='Save changes',attrs={})=>'<form data-form="'+action+'" '+(b?'data-id="'+esc(b.id)+'" ':'')+Object.entries(attrs).map(([k,v])=>'data-'+k+'="'+esc(v)+'"').join(' ')+'>'+body+'<button type="submit">'+esc(label)+'</button></form>';
const card=(title,body,extra='')=>'<section class="card '+extra+'"><h2>'+esc(title)+'</h2>'+body+'</section>';
const fact=(label,value)=>'<div class="fact"><small>'+esc(label)+'</small><b>'+esc(value||'—')+'</b></div>';
const note=t=>'<div class="sectionnote">'+esc(t)+'</div>';
const notice=t=>'<div class="notice">'+esc(t)+'</div>';
const heading=(title,subtitle,action='',code='')=>'<div class="heading"><div><div class="eyebrow">'+esc(code?code+' · Operations workspace':'Operations workspace')+'</div><h1>'+esc(title)+'</h1><p>'+esc(subtitle)+'</p></div>'+action+'</div>';
const empty=t=>'<div class="empty">'+esc(t)+'</div>';
function route(p,bid='',t='overview',from='bookings',push=true){
 page=p;id=bid;tab=t;origin=from;query='';modeFilter='All';queueFilter='all';
 if(push){const hash=p==='detail'?['detail',bid,t,from].map(encodeURIComponent).join('/'):encodeURIComponent(p);if(location.hash.slice(1)!==hash)history.pushState(null,'','#'+hash)}
 render();window.scrollTo(0,0);document.querySelector('.sidebar').classList.remove('open');
}
function readRoute(){let parts;try{parts=location.hash.slice(1).split('/').map(decodeURIComponent)}catch{parts=['dashboard']}const p=parts[0];if(p==='detail'&&get(parts[1]))route('detail',parts[1],parts[2]||'overview',meta[parts[3]]?parts[3]:'bookings',false);else route(meta[p]?p:'dashboard','','overview','bookings',false)}
function navigateBooking(bid,t){route('detail',bid,t,page==='detail'?origin:page==='dashboard'?'bookings':page)}
function relevant(p,b){
 switch(p){
 case'rsa':return b.flow!=='hub';
 case'inHub':return b.flow==='hub'||(b.flow==='pickup'&&done(b,'Checked in'));
 case'onRoad':return b.flow==='road';
 case'pickup':case'drop':return b.flow==='pickup';
 case'poc':return inhub(b);
 case'inspection':case'estimate':case'technician':case'progress':case'invoice':case'payments':return b.flow!=='pending';
 case'jobcard':case'challan':return inhub(b);
 case'rsaCharge':return b.flow==='road';
 case'transport':return b.flow==='pickup';
 default:return true;
 }}
function pending(p,b){
 if(!active(b))return false;
 switch(p){
 case'rsa':return b.flow==='pending';
 case'poc':return needStage(b,'POC assigned')&&!b.poc;
 case'inspection':return needStage(b,'Inspection in progress')||needStage(b,'Technician arrived')||(!b.findings&&next(b)==='Estimate awaiting approval');
 case'estimate':return needStage(b,'Estimate awaiting approval')||!!b.change;
 case'technician':return needStage(b,'Technician assigned')&&!b.tech;
 case'jobcard':return needStage(b,'Repair in progress')&&!b.docs['job card'];
 case'progress':return !waiting(b)&&b.flow!=='pending'&&['Inspection in progress','Repair in progress','Repair completed','Quality check','Technician arrived'].some(s=>needStage(b,s));
 case'rsaCharge':return needStage(b,'Service charge pending')||st(b)==='Service charge pending';
 case'invoice':return needStage(b,'Invoice ready')||st(b)==='Invoice ready';
 case'payments':return st(b)==='Invoice ready'||(!!b.docs.invoice&&!done(b,'Payment successful'));
 case'pickup':return !done(b,'Checked in');
 case'drop':return done(b,'Payment successful')&&!done(b,'Vehicle delivered');
 case'transport':return ['Pickup team assigned','Vehicle collected','Checked in','Drop-off team assigned','Vehicle delivered'].some(s=>needStage(b,s))&&!done(b,'Vehicle delivered');
 case'challan':return done(b,'Payment successful')&&!b.docs.challan;
 default:return true;
 }}
function stageTab(b){
 if(b.flow==='pending')return'rsa';
 const n=next(b),s=st(b);
 if(s==='Service charge pending'||n==='Service charge pending')return'rsaCharge';
 if(s==='Invoice ready')return'payments';
 if(s==='Estimate awaiting approval'||n==='Estimate awaiting approval')return'estimate';
 if(n==='Inspection in progress')return'inspection';
 if(n==='POC assigned')return'poc';
 if(n==='Technician assigned')return'technician';
 if(n==='Repair in progress'&&inhub(b)&&!b.docs['job card'])return'jobcard';
 if(n==='Invoice ready')return'invoice';
 if(n==='Ready for delivery'||(b.flow==='pickup'&&n==='Vehicle delivered'&&!b.docs.challan))return'challan';
 if(b.flow==='pickup'&&['Pickup team assigned','Vehicle collected','Checked in'].includes(n))return'pickup';
 if(b.flow==='pickup'&&['Drop-off team assigned','Vehicle delivered'].includes(n))return'drop';
 return'progress';
}
function rowAction(p,b){return ['bookings','dashboard','inHub','onRoad'].includes(p)?'overview':p==='history'?'history':p}
function table(bs,p){
 if(!bs.length)return empty('No bookings match this view.');
 return '<div class="tablewrap"><table><thead><tr><th>Booking / date</th><th>Customer & vehicle</th><th>Service mode</th><th>Current status</th><th>Assigned to</th><th>Action</th></tr></thead><tbody>'+bs.map(b=>'<tr><td><b>'+esc(b.id)+'</b><div class="sub">'+esc(b.date)+'</div></td><td><b>'+esc(b.name)+'</b><div class="sub">'+esc(b.vehicle)+' · '+esc(b.reg)+'</div></td><td>'+esc(mode(b))+'</td><td>'+pill(b)+(b.change?'<div class="sub warning">Estimate changes requested</div>':'')+'</td><td>'+esc(b.tech||b.poc||b.team||'Unassigned')+'</td><td>'+open('Open →',b,rowAction(p,b),'secondary tiny')+'</td></tr>').join('')+'</tbody></table></div><div class="tablefoot">'+bs.length+' booking'+(bs.length===1?'':'s')+' · Demo data</div>';
}
function renderMenu(){menu.innerHTML=groups.map(([g,items])=>'<div class="navgroup">'+g+'</div>'+items.map(([p,i,t])=>'<button data-action="go" data-page="'+p+'" class="'+((page===p||(page==='detail'&&(origin===p||tab===p)))?'active':'')+'"><span class="navicon">'+i+'</span>'+esc(t)+'</button>').join('')).join('');document.getElementById('crumb').textContent=page==='detail'?id+' / '+(meta[tab]?.[0]||'Booking overview'):meta[page]?.[0]||'Overview'}
function dashboard(){
 const bs=all(),aBs=bs.filter(active),unassessed=bs.filter(b=>b.flow==='pending').length;
 const metrics=[['Active bookings',aBs.length,'bookings'],['RSA requests',aBs.filter(b=>b.flow!=='hub').length,'rsa'],['Awaiting approval',aBs.filter(b=>st(b)==='Estimate awaiting approval').length,'inspection'],['Pickup & drop-off',aBs.filter(b=>b.flow==='pickup').length,'transport']];
 const qkeys=['poc','inspection','estimate','technician','jobcard','progress','rsaCharge','invoice','payments','transport','challan'];
 return heading('Operations overview','Good evening, Meera. Manage your Service Hub from one workspace.',goBtn('+ New check-in','register',''),'SHF001')+
 '<div class="statgrid">'+metrics.map(([t,n,p])=>'<button class="metric" data-action="go" data-page="'+p+'"><span>'+t+'</span><strong>'+n+'</strong><small>Open queue →</small></button>').join('')+'</div>'+
 '<section class="card hero"><div><div class="eyebrow">Roadside assistance · Priority queue</div><h2>'+unassessed+' request'+(unassessed===1?'':'s')+' awaiting assessment</h2><p class="muted">Contact the customer and choose the appropriate service path.</p></div>'+goBtn('Review RSA requests →','rsa','')+'</section>'+
 card('Service journeys','<div class="queues">'+[['inHub','01','Customer drop-off'],['rsa','02','RSA assessment'],['onRoad','03','On-road repair'],['transport','04','Pickup & drop-off']].map(([p,n,label])=>'<button class="queue" data-action="go" data-page="'+p+'"><span class="qicon">'+n+'</span><span>'+label+'<small>'+esc(meta[p][1])+'</small></span></button>').join('')+'</div>')+
 card('Operational work queues','<p class="muted">Open a dedicated screen for each activity. Counts show actionable or pending bookings.</p><div class="queues">'+qkeys.map(p=>'<button class="queue" data-action="go" data-page="'+p+'"><span class="qicon">'+(groups.flatMap(g=>g[1]).find(x=>x[0]===p)?.[1]||'›')+'</span><span>'+esc(meta[p][0])+'<small>'+meta[p][2]+'</small></span><b class="qnum">'+bs.filter(b=>relevant(p,b)&&pending(p,b)).length+'</b></button>').join('')+'</div>')+
 card('Active service bookings',table(aBs,'dashboard')+goBtn('View all bookings →','bookings','plain'));
}
function queuePage(p){
 let [title,desc,code]=meta[p];let bs=all().filter(b=>relevant(p,b));
 return heading(title,desc,p==='bookings'?goBtn('+ New check-in','register',''):'',code)+
 '<div class="statgrid">'+[['Relevant bookings',bs.length],['Pending activity',bs.filter(b=>pending(p,b)).length],['In progress',bs.filter(active).length],['Completed',bs.filter(b=>!active(b)).length]].map(([l,n])=>'<div class="metric"><span>'+l+'</span><strong>'+n+'</strong></div>').join('')+'</div>'+
 card('Booking worklist','<div class="filters"><input id="search" aria-label="Search bookings" placeholder="Search booking, customer or registration…" value="'+esc(query)+'"><select id="modeFilter" aria-label="Service mode">'+[['All','All service modes'],['hub','Customer drop-off'],['pending','RSA awaiting assessment'],['road','RSA on-road repair'],['pickup','RSA pickup & drop-off']].map(([v,l])=>opt(v,l,modeFilter)).join('')+'</select><select id="queueFilter" aria-label="Activity filter">'+[['all','All records'],['pending','Pending activity'],['active','Active bookings'],['completed','Completed']].map(([v,l])=>opt(v,l,queueFilter)).join('')+'</select></div><div id="results"></div>');
}
function fillQueue(){const results=document.getElementById('results');if(!results)return;let bs=all().filter(b=>relevant(page,b)&&(modeFilter==='All'||b.flow===modeFilter)&&(queueFilter==='all'||queueFilter==='pending'&&pending(page,b)||queueFilter==='active'&&active(b)||queueFilter==='completed'&&!active(b))&&(!query||[b.id,b.name,b.reg,b.vehicle].join(' ').toLowerCase().includes(query.toLowerCase())));results.innerHTML=table(bs,page)}
function stageRequirements(b){
 const n=next(b);
 const checks={'POC assigned':[['POC selected',!!b.poc]],'Technician assigned':[['Technician selected',!!b.tech],...(b.flow==='road'?[['ETA entered',!!b.eta]]:[])],'Pickup team assigned':[['Pickup team selected',!!b.team],['Pickup ETA entered',!!(b.pickupEta||b.eta)]],'Drop-off team assigned':[['Drop-off team selected',!!b.dropTeam],['Drop-off ETA entered',!!b.dropEta]],'Estimate awaiting approval':[['Inspection findings recorded',!!b.findings],['Estimate published',!!b.docs.estimate],['Amount entered',Number(b.amount)>0]],'Repair in progress':inhub(b)?[['Job card uploaded',!!b.docs['job card']]]:[],'Invoice ready':[['Invoice published',!!b.docs.invoice],['Payable amount entered',Number(b.amount)>0]],'Service charge pending':[['RSA amount entered',Number(b.charge)>0],['RSA link shared',!!b.rsaLink?.shared]],'Ready for delivery':[['Delivery challan published',!!b.docs.challan]],'Vehicle delivered':[['Delivery challan published',!!b.docs.challan]],'Completed':inhub(b)?[['Service payment successful',done(b,'Payment successful')],['Delivery challan published',!!b.docs.challan]]:[['Service payment successful',done(b,'Payment successful')]]};
 return checks[n]||[];
}
function actionCard(b){
 const n=next(b),s=st(b),target=stageTab(b);
 let body='';
 if(b.flow==='pending')body='<p class="muted">Assess the common RSA request before choosing a service path.</p>'+open('Open assessment →',b,'rsa','');
 else if(!n)body='<span class="pill">Service completed</span><p class="muted" style="margin-top:10px">All service milestones are complete.</p>';
 else if(waiting(b))body=notice(s==='Estimate awaiting approval'?(b.change?'The customer requested changes. Revise and publish the estimate before asking for approval.':'Waiting for customer estimate approval in the mobile app.'): 'Waiting for the customer to complete the simulated payment in the mobile app.')+(tab!==target?open('Open '+(meta[target]?.[0]||'activity')+' →',b,target,'secondary'):'');
 else {const checks=stageRequirements(b);body='<p class="muted">Next milestone</p><h3>'+esc(n)+'</h3>'+(checks.length?'<div class="checklist">'+checks.map(([label,ok])=>'<div><span class="'+(ok?'check':'uncheck')+'">'+(ok?'✓':'○')+'</span>'+esc(label)+'</div>').join('')+'</div>':'')+'<div class="btnrow">'+(tab!==target?open('Open '+(meta[target]?.[0]||'service status')+' →',b,target,'secondary'):'')+a('Mark '+n,'advance',{id:b.id},'')+'</div>'}
 return card('Next workflow action',body,'actioncard');
}
function bookingHeader(b){
 const progress=flows[b.flow];return '<section class="card"><div class="bookinghead"><div><div class="eyebrow">'+esc(mode(b))+'</div><h2>'+esc(b.vehicle)+'</h2><p class="muted">'+esc(b.reg)+' · '+esc(b.name)+' · '+esc(b.id)+'</p></div><div>'+pill(b)+'</div></div><div class="stepstrip" aria-label="Service progress">'+progress.map((s,i)=>'<span title="'+esc(s)+'" class="'+(i<b.step?'done':i===b.step?'now':'')+'"></span>').join('')+'</div><div class="progress-note">Stage '+(b.step+1)+' of '+progress.length+'</div><div class="facts">'+fact('Check-in / request date',b.date)+fact('Service type',b.type)+fact('Contact',b.phone||(b.name===data.profile.name?data.profile.phone:'Not recorded'))+fact('Assigned owner',b.tech||b.poc||b.team||'Unassigned')+'</div></section>';
}
function activityHistory(b){return card('Status history','<p class="muted">Recorded milestones for this booking, in sequence.</p>'+b.history.map((s,i)=>'<div class="historyrow"><span><b>'+esc(s)+'</b><div class="sub">Activity '+String(i+1).padStart(2,'0')+'</div></span>'+((i===b.history.length-1)?'<span class="pill">Latest</span>':'')+'</div>').join(''))}
function overview(b){
 const links=sectionTabs(b).filter(([t])=>t!=='overview').map(([t,label])=>'<button class="queue" data-action="open" data-id="'+esc(b.id)+'" data-tab="'+t+'"><span class="qicon">›</span><span>'+esc(label)+'<small>'+esc(meta[t]?.[2]||'Service workflow')+'</small></span></button>').join('');
 return card('Booking workspaces','<div class="queues">'+links+'</div>')+card('Customer & vehicle','<div class="facts" style="border:0;margin:0;padding:0">'+fact('Customer',b.name)+fact('Mobile',b.phone||(b.name===data.profile.name?data.profile.phone:'Not recorded'))+fact('Vehicle',b.vehicle)+fact('Registration',b.reg)+fact('Request location',b.location)+fact('Next service',b.nextDate)+'</div>')+(b.rating?card('Customer feedback','<div class="amount">'+('★'.repeat(Math.min(5,b.rating)))+'</div><p>'+esc(b.feedback||'No additional comments')+'</p>'):'');
}
function assessScreen(b){
 if(b.flow!=='pending')return card('RSA assessment',note('Assessment completed. Service path: '+mode(b))+(b.assessment?'<p>'+esc(b.assessment)+'</p>':'')+open('Open booking overview',b));
 return card('Contact & assess customer','<div class="facts" style="border:0;padding:0">'+fact('Customer',b.name)+fact('Vehicle',b.vehicle)+fact('Location',b.location)+fact('Reported issue',b.type)+'</div>'+note('The customer submits a common RSA request. The Service Hub chooses on-road repair or vehicle pickup after assessment.')+form('assess',b,textArea('Assessment / diagnosis','assessment',b.assessment||'',true)+select('Recommended service path','flow',['road','pickup'].map(x=>x),'' ).replace('>road<','>On-road repair<').replace('>pickup<','>Vehicle pickup & drop-off<'),'Confirm assessment'));
}
function assignScreen(b,key,title,extra=''){
 const value=b[key]||'';
 return card(title,'<p class="muted">'+(value?'Currently assigned: '+esc(value):'No assignment yet.')+'</p>'+form('assign',b,select(title,key,people[key],value)+extra,value?'Reassign / update':'Assign',{key})+note('Assignment masters are seeded configuration data for the MVP; no administration screen is included.'));
}
function docScreen(b,key,customerFacing=true){
 const label=docLabels[key],published=b.docs[key],draft=b.drafts?.[key],locked=(key==='estimate'&&done(b,'Estimate approved'))||(key==='invoice'&&done(b,'Payment successful'))||st(b)==='Completed';
 let body='<p class="muted">Upload the externally prepared PDF. No automated document generation is included.</p>';
 if(published)body+='<div class="docbox"><div class="row wrap"><div><span class="pill">'+(customerFacing?'Available to customer':'Uploaded')+'</span><h3 style="margin:8px 0">'+esc(published)+'</h3></div>'+a('View preview','preview',{id:b.id,key},'secondary tiny')+'</div>'+(!locked?a('Remove document','remove-doc',{id:b.id,key},'danger tiny'):'')+'</div>';
 if(draft)body+='<div class="docbox"><span class="pill amber">Draft · not published</span><h3 style="margin:8px 0">'+esc(draft)+'</h3><div class="btnrow">'+a(customerFacing?'Make available to customer':'Confirm job card','publish',{id:b.id,key},'')+a('Discard draft','discard',{id:b.id,key},'secondary tiny')+'</div></div>';
 if(!locked)body+='<div class="uploadbox">'+form('upload',b,'<label>'+esc(published?'Replace '+label.toLowerCase():'Select '+label.toLowerCase())+' PDF<input type="file" name="file" accept=".pdf,application/pdf" required></label>',published?'Stage replacement':'Upload document',{key})+'<small>Demo stores the selected filename only; no file bytes are uploaded.</small><div class="btnrow">'+a('Use sample PDF (demo)','sample',{id:b.id,key},'secondary tiny')+'</div></div>';
 else body+=note('Document locked after approval, payment or completion in this demo. Confirm the actual replacement rules with the client.');
 return card(label+' management',body);
}
function paymentScreen(b,isCharge){
 const paid=done(b,isCharge?'Service charge paid':'Payment successful'),key=isCharge?'rsaLink':'invoiceLink',amount=isCharge?(b.charge||500):b.amount,link=b[key];
 return card(isCharge?'RSA service charge payment':'Invoice payment link','<span class="pill '+(paid?'':'amber')+'">'+(paid?'Payment successful':'Payment pending')+'</span><div class="amount">'+money(amount)+'</div>'+(!paid&&isCharge?form('charge',b,field('RSA service charge (₹)','charge',amount,'number',true,'min="1" step="0.01"'),'Save amount'):'')+(!isCharge&&!b.docs.invoice?notice('Publish the invoice before generating the service payment link.'):'')+(link?'<div class="paylink">'+esc(link.url)+'</div><p class="sub">'+(link.shared?'Shared with customer (simulated)':'Generated · not yet shared')+'</p>':'')+(!paid?'<div class="btnrow">'+a(link?'Regenerate demo link':'Generate payment link','generate-link',{id:b.id,charge:isCharge?'yes':'no'},'secondary')+(link?a('Share with customer','share-link',{id:b.id,charge:isCharge?'yes':'no'},''):'')+'</div>':'')+note('Payments are completed in the mobile prototype. The link is fictional; no payment gateway is contacted.')+'<a href="../mobile/" target="_blank" rel="noopener">Open customer app ↗</a>');
}
function transportScreen(b,which='all'){
 if(b.flow!=='pickup')return card('Transport',empty('This booking does not require vehicle transportation.'));
 const pickup=assignScreen(b,'team','Pickup team',field('Pickup ETA','pickupEta',b.pickupEta||(!b.dropEta?b.eta:''),'text',true,'placeholder="e.g. 25 min"')+textArea('Dispatch notes','pickupNotes',b.pickupNotes||'')+(b.team?note(teams[b.team]||''):''));
 const drop=assignScreen(b,'dropTeam','Drop-off team',field('Drop-off ETA','dropEta',b.dropEta||'','text',true,'placeholder="e.g. 40 min"')+textArea('Dispatch notes','dropNotes',b.dropNotes||'')+(b.dropTeam?note(teams[b.dropTeam]||''):''));
 return card('Transportation overview','<div class="facts" style="padding:0;border:0">'+fact('Pickup location',b.location)+fact('Pickup status',done(b,'Vehicle collected')?'Collected':done(b,'Pickup team assigned')?'Assigned':'Awaiting assignment')+fact('Pickup ETA',b.pickupEta||b.eta)+fact('Delivery status',done(b,'Vehicle delivered')?'Delivered':done(b,'Drop-off team assigned')?'Assigned':'Awaiting assignment')+'</div>'+note('Record pickup and delivery milestones using the workflow action. The mobile app receives updated status and the current ETA.'))+(which==='drop'?'':pickup)+(which==='pickup'?'':drop)+(which==='drop'?docScreen(b,'challan'):'');
}
function historyScreen(b){
 const bs=all().filter(x=>x.reg===b.reg&&x.id!==b.id);
 return card('Vehicle booking history','<p class="muted">'+esc(b.vehicle)+' · '+esc(b.reg)+'</p>'+(bs.length?bs.map(x=>'<div class="docbox"><div class="row wrap"><div><b>'+esc(x.id)+'</b><p class="sub">'+esc(x.date)+' · '+esc(mode(x))+'</p><p>'+esc(x.type)+'</p>'+pill(x)+'</div>'+open('Open booking',x,'overview')+'</div><div class="btnrow">'+Object.keys(x.docs||{}).map(k=>a(docLabels[k]||k,'preview',{id:x.id,key:k},'secondary tiny')).join('')+'</div></div>').join(''):empty('No earlier bookings for this vehicle.')));
}
function screen(b){
 switch(tab){
 case'rsa':return assessScreen(b);
 case'poc':return assignScreen(b,'poc','Point of contact');
 case'technician':return assignScreen(b,'tech','Technician',b.flow==='road'?field('Technician ETA','eta',b.eta||'','text',true,'placeholder="e.g. 20 min"'):'');
 case'inspection':return card('Inspection findings & estimate amount',form('inspection',b,textArea('Inspection findings','findings',b.findings||'',true)+field('Estimated service amount (₹)','amount',b.amount||'','number',true,'min="1" step="0.01"'),'Save findings')+open('Continue to estimate management →',b,'estimate'));
 case'estimate':return card('Estimate review',(b.change?notice('Customer requested changes: '+b.change):'')+'<p>'+esc(b.findings||'Inspection findings not recorded.')+'</p><div class="amount">'+money(b.amount)+'</div>'+open('Edit inspection findings / amount',b,'inspection')+'<p style="margin-top:12px"><a href="../mobile/" target="_blank" rel="noopener">Open customer app ↗</a></p>')+docScreen(b,'estimate');
 case'jobcard':return docScreen(b,'job card',false);
 case'progress':return card('Service status management','<p class="muted">Progress the booking through the applicable service milestones. Customer approval and payment are completed in the mobile app.</p>'+timeline(b))+(inhub(b)?card('Quality check observations',form('qc',b,textArea('Inspection / QC notes','qcNotes',b.qcNotes||''),'Save observations')):'')+activityHistory(b);
 case'invoice':return card('Invoice details',form('invoice',b,field('Payable amount (₹)','amount',b.amount||'','number',true,'min="1" step="0.01"')+field('Next service date','nextDate',b.nextDate||'','date',false),'Save invoice details'))+docScreen(b,'invoice');
 case'payments':return paymentScreen(b,false);
 case'rsaCharge':return paymentScreen(b,true);
 case'transport':return transportScreen(b);
 case'pickup':return transportScreen(b,'pickup');
 case'drop':return transportScreen(b,'drop');
 case'challan':return docScreen(b,'challan')+card('Vehicle handover',note('The delivery challan is prepared outside the system and uploaded here. Mark the appropriate delivery milestone only after the service payment is successful.')+pill(b));
 case'history':return historyScreen(b);
 default:return overview(b);
 }}
function detail(b){
 if(!sectionTabs(b).some(([t])=>t===tab))tab='overview';
 const tabs='<nav class="tabs" aria-label="Booking activities">'+sectionTabs(b).map(([t,label])=>a(label,'open',{id:b.id,tab:t},t===tab?'active':'')).join('')+'</nav>';
 return heading(b.id,mode(b)+' · '+(tab==='overview'?'Booking workspace':meta[tab]?.[0]||'Activity'),goBtn('← Back to '+(meta[origin]?.[0]||'bookings'),origin),'Booking details')+bookingHeader(b)+tabs+'<div class="detailgrid"><div>'+screen(b)+'</div><div>'+actionCard(b)+(tab==='progress'?'':card('Service progress',timeline(b)))+'</div></div>';
}
function registerPage(){return heading(...meta.register.slice(0,2),'','SHF002')+
 card('1. Customer details','<form data-form="register"><div class="grid">'+field('Mobile number','phone','','tel',true,'pattern="[0-9]{10}" placeholder="10-digit mobile number"')+'<div><label>Existing customer lookup</label>'+a('Find customer','lookup',{},'secondary')+'</div></div><div id="customerMatch"></div><div class="grid">'+field('Full name','name','', 'text',true)+field('Email address','email','','email')+'</div><div class="line"></div><h2>2. Vehicle details</h2><div class="grid">'+field('Registration number','reg','','text',true,'placeholder="KA 03 NE 4821"')+'<div><label>Vehicle lookup</label>'+a('Fetch VAHAN (demo)','vahan',{},'secondary')+'</div></div><p class="muted">Or enter vehicle details manually.</p><div class="grid">'+field('Manufacturer','make','','text',true)+field('Model','model','','text',true)+field('Variant','variant')+field('Manufacturing year','year','','number',false,'min="1990" max="2035"')+'</div><div class="line"></div><h2>3. Booking details</h2><div class="grid">'+field('Service type','type','','text',true,'placeholder="Periodic maintenance"')+field('Check-in date','date',new Date().toISOString().slice(0,10),'date',true)+'</div>'+textArea('Customer concerns / notes','concerns')+'<button type="submit">Create booking & check in</button></form>');
}
function login(){return '<div class="loginwrap">'+heading('Welcome to Service Hub','Staff access · Demo mode')+card('Sign in',form('login',null,field('Email','email','meera@example.test','email',true)+field('Password','password','demo1234','password',true),'Sign in (demo)')+note('No actual authentication. The prototype uses fictional data.'))+'</div>'}
function render(){
 renderMenu();const b=get(id);
 app.innerHTML=page==='dashboard'?dashboard():page==='register'?registerPage():page==='login'?login():page==='detail'&&b?detail(b):queuePage(meta[page]?page:'bookings');fillQueue();
}
function persist(message){save();render();if(message)toast(message)}
function touch(b,title){notify(b,title)}
function advanceBooking(b){
 if(!b||b.flow==='pending'||waiting(b)||!next(b))return toast('Complete the required customer or assessment action first.');
 const missing=stageRequirements(b).filter(x=>!x[1]).map(x=>x[0]);if(missing.length)return toast('Complete: '+missing.join(', '));
 if(b.flow==='pickup'&&next(b)==='Drop-off team assigned')b.eta=b.dropEta;
 advance(b);render();toast('Booking updated: '+st(b));
}
function filePreview(b,key){const name=b?.docs?.[key];if(!name)return toast('No document uploaded.');
 document.getElementById('previewTitle').textContent=docLabels[key]||'Document';
 document.getElementById('previewBody').innerHTML=note('Illustrative preview only. The original uploaded file is not stored.')+'<div class="paper"><div class="logo-text">TRANSHIP / EV HUB CARE</div><h2>'+esc(docLabels[key]||key)+'</h2><p>File: '+esc(name)+'</p><p>Booking: '+esc(b.id)+'</p><p>Customer: '+esc(b.name)+'</p><p>Vehicle: '+esc(b.vehicle)+' · '+esc(b.reg)+'</p>'+(['estimate','invoice'].includes(key)?'<div class="amount">'+money(b.amount)+'</div>':'')+'<p class="muted">Fictional prototype document preview</p></div>';
 document.getElementById('previewDialog').showModal();
}
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-action]');if(!el)return;const d=el.dataset,b=get(d.id);
 switch(d.action){
 case'menu':document.querySelector('.sidebar').classList.toggle('open');break;
 case'go':route(d.page);break;
 case'open':navigateBooking(d.id,d.tab);break;
 case'reset':reset();break;
 case'advance':advanceBooking(b);break;
 case'preview':filePreview(b,d.key);break;
 case'close-preview':document.getElementById('previewDialog').close();break;
 case'sample':{
 if(!b||!docLabels[d.key]||!active(b)||(d.key==='estimate'&&done(b,'Estimate approved'))||(d.key==='invoice'&&done(b,'Payment successful')))return toast('Document is locked.');
 b.drafts=b.drafts||{};b.drafts[d.key]=d.key.replace(/ /g,'_')+'_'+b.id+'.pdf';persist('Sample draft staged. Publish to confirm.');break;}
 case'publish':{
 if(!b?.drafts?.[d.key])break;
 if((d.key==='estimate'&&done(b,'Estimate approved'))||(d.key==='invoice'&&done(b,'Payment successful'))||!active(b))return toast('This document is locked.');
 b.docs[d.key]=b.drafts[d.key];delete b.drafts[d.key];if(d.key==='estimate')delete b.change;
 if(d.key!=='job card')touch(b,(docLabels[d.key]||d.key)+' available');
 persist('Document made available');break;}
 case'discard':if(b?.drafts){delete b.drafts[d.key];persist('Draft discarded')}break;
 case'remove-doc':if(b&&confirm('Remove this document reference?')){if((d.key==='estimate'&&done(b,'Estimate approved'))||(d.key==='invoice'&&done(b,'Payment successful'))||!active(b))return toast('This document is locked.');delete b.docs[d.key];persist('Document removed')}break;
 case'generate-link':{
 if(!b)break;const charge=d.charge==='yes',k=charge?'rsaLink':'invoiceLink';
 if(!charge&&(!b.docs.invoice||!(Number(b.amount)>0)))return toast('Publish an invoice with a payable amount first.');
 if(charge){if(b.flow!=='road')return toast('Only on-road RSA requires this charge.');b.charge=Number(b.charge||500)}
 if(done(b,charge?'Service charge paid':'Payment successful'))return toast('Payment already successful.');
 b[k]={url:'https://payments.example.test/demo/'+encodeURIComponent(b.id)+'/'+(charge?'rsa':'invoice'),shared:false};persist('Demo payment link generated');break;}
 case'share-link':{
 if(!b)break;const charge=d.charge==='yes',k=charge?'rsaLink':'invoiceLink';if(!b[k])return toast('Generate a payment link first.');b[k].shared=true;touch(b,(charge?'RSA service charge':'Invoice')+' payment link shared (demo)');persist('Simulated payment link shared');break;}
 case'lookup':{
 const f=el.closest('form'),phone=f.phone.value.trim(),match=phone===data.profile.phone?data.profile:all().find(x=>x.phone===phone);
 const box=document.getElementById('customerMatch');if(match){f.name.value=match.name;f.email.value=match.email||'';box.innerHTML='<div class="registered">Existing customer: <b>'+esc(match.name)+'</b></div>';const v=phone===data.profile.phone?data.vehicles.find(x=>x.primary)||data.vehicles[0]:null;if(v){f.reg.value=v.reg;f.make.value=v.make;f.model.value=v.model;f.variant.value=v.variant||''}}else{box.innerHTML='<div class="sectionnote">No matching customer in demo data. Enter new customer details.</div>'}break;}
 case'vahan':{const f=el.closest('form');if(!f.reg.value.trim())return toast('Enter a registration number first.');const v=data.vehicles.find(v=>v.reg.replace(/\s/g,'').toUpperCase()===f.reg.value.replace(/\s/g,'').toUpperCase());f.make.value=v?.make||'Tata';f.model.value=v?.model||'Nexon EV';f.variant.value=v?.variant||'LR';toast('Simulated VAHAN response');break;}
 }});
document.addEventListener('submit',e=>{
 const f=e.target.closest('form[data-form]');if(!f)return;e.preventDefault();const d=f.dataset,b=get(d.id),v=Object.fromEntries(new FormData(f));
 switch(d.form){
 case'login':route('dashboard');return;
 case'register':{
 const name=v.phone===data.profile.phone?data.profile.name:v.name;
 const reg=v.reg.trim().toUpperCase();
 const date=new Date(v.date+'T12:00:00').toLocaleDateString('en-GB',{day:'2-digit',month:'short',year:'numeric'});
 const booking={id:newId(),name,phone:v.phone,email:v.email,reg,vehicle:v.make+' '+v.model,variant:v.variant,year:v.year,flow:'hub',step:0,date,type:v.type,findings:v.concerns||'',amount:0,docs:{},history:['Checked in']};
 data.bookings.unshift(booking);if(v.phone===data.profile.phone&&!data.vehicles.some(x=>x.reg.replace(/\s/g,'').toUpperCase()===reg.replace(/\s/g,''))){data.vehicles.push({reg,make:v.make,model:v.model,variant:v.variant,primary:!data.vehicles.length})}
 touch(booking,'Vehicle checked in');save();route('detail',booking.id,'overview','bookings');toast('Booking created');return;}
 case'assess':if(!b||b.flow!=='pending'||!['road','pickup'].includes(v.flow))return;b.assessment=v.assessment;b.flow=v.flow;b.step=0;touch(b,'RSA assessed: '+mode(b));save();route('detail',b.id,v.flow==='road'?'rsaCharge':'transport',origin);toast('Assessment saved');return;
 case'assign':{
 const k=d.key;if(!b||!people[k]?.includes(v[k]))return;
 b[k]=v[k];if(k==='team'){b.pickupEta=v.pickupEta;b.pickupNotes=v.pickupNotes||'';if(!done(b,'Vehicle collected'))b.eta=v.pickupEta}
 if(k==='dropTeam'){b.dropEta=v.dropEta;b.dropNotes=v.dropNotes||'';if(done(b,'Payment successful'))b.eta=v.dropEta}
 if(k==='tech'&&v.eta)b.eta=v.eta;
 touch(b,'Assignment updated: '+v[k]);persist('Assignment saved');return;}
 case'inspection':if(!b)return;if(done(b,'Estimate approved'))return toast('Estimate already approved; modification locked in this demo.');b.findings=v.findings;b.amount=Number(v.amount);persist('Inspection and estimate details saved');return;
 case'invoice':if(!b)return;if(done(b,'Payment successful')&&Number(v.amount)!==Number(b.amount))return toast('Paid invoice amount is locked.');b.amount=Number(v.amount);b.nextDate=v.nextDate;persist('Invoice details saved');return;
 case'qc':if(!b)return;b.qcNotes=v.qcNotes||'';persist('Quality check observations saved');return;
 case'charge':if(!b||done(b,'Service charge paid'))return toast('Charge already paid.');if(Number(b.charge)!==Number(v.charge))delete b.rsaLink;b.charge=Number(v.charge);persist('Service charge saved');return;
 case'upload':{
 if(!b||!v.file?.name||!v.file.name.toLowerCase().endsWith('.pdf'))return toast('Choose a PDF file.');
 if((d.key==='estimate'&&done(b,'Estimate approved'))||(d.key==='invoice'&&done(b,'Payment successful'))||!active(b))return toast('This document is locked.');
 b.drafts=b.drafts||{};b.drafts[d.key]=v.file.name;persist('Draft filename staged. Publish to confirm.');return;}
 }});
document.addEventListener('input',e=>{if(e.target.id==='search'){query=e.target.value;fillQueue()}});
document.addEventListener('change',e=>{if(e.target.id==='modeFilter'){modeFilter=e.target.value;fillQueue()}if(e.target.id==='queueFilter'){queueFilter=e.target.value;fillQueue()}});
window.addEventListener('popstate',readRoute);window.addEventListener('hashchange',readRoute);
window.addEventListener('storage',e=>{if(e.key===KEY){try{data=JSON.parse(e.newValue)||seed()}catch{data=seed()}if(page==='detail'&&!get(id))route('bookings');else render()}});
readRoute();
})();

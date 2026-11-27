// FormPilot AI MVP content script. It fills matching fields only; it never submits forms.
const FIELD_MAP = {
  applicantName: ['applicant name','applicant full name','full name','name of applicant'],
  applicantNameBn: ['applicant name bangla','name bangla'],
  fatherName: ["father's name",'father name','fathername'],
  fatherNameBn: ["father's name bangla",'father name bangla'],
  motherName: ["mother's name",'mother name','mothername'],
  motherNameBn: ["mother's name bangla",'mother name bangla'],
  dob: ['date of birth','birth date','dob'],
  nationalId: ['national id','nid number','nid'],
  gender: ['gender','sex'],
  mobile: ['mobile number','mobile','phone','contact number'],
  email: ['email','e-mail'],
  presentCareOf: ['present care of','care of'],
  presentVillage: ['present village','village','house village'],
  presentPostOffice: ['present post office','post office'],
  presentPostCode: ['present post code','post code','postal code','postcode'],
  presentUpazila: ['present upazila','present thana','upazila','upazilla','thana'],
  presentDistrict: ['present district','district'],
  permanentCareOf: ['permanent care of'],
  permanentVillage: ['permanent village','permanent address'],
  permanentPostOffice: ['permanent post office'],
  permanentPostCode: ['permanent post code'],
  permanentUpazila: ['permanent upazila','permanent thana'],
  permanentDistrict: ['permanent district'],
  passportNo: ['passport no','passport number','passportno'],
  passportIssueDate: ['passport issue date','date of issue'],
  passportExpiryDate: ['passport expiry date','date of expiry'],
  nationality: ['nationality','citizenship'],
  religion: ['religion'],
  maritalStatus: ['marital status'],
  spouseName: ['spouse name','husband name','wife name']
};
const norm = s => (s||'').toString().toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
function fieldText(el){
  const parts=[el.name,el.id,el.getAttribute('placeholder'),el.getAttribute('aria-label')];
  if(el.labels) for(const l of el.labels) parts.push(l.innerText);
  const parent=el.closest('label'); if(parent) parts.push(parent.innerText);
  const described=el.getAttribute('aria-describedby'); if(described){const d=document.getElementById(described);if(d)parts.push(d.innerText);}
  return norm(parts.filter(Boolean).join(' '));
}
function setValue(el,value){
  if(!value || el.disabled || el.readOnly) return false;
  const tag=el.tagName.toLowerCase();
  if(tag==='select'){
    const options=[...el.options];
    const target=norm(value);
    const match=options.find(o=>norm(o.textContent)===target||norm(o.value)===target) || options.find(o=>norm(o.textContent).includes(target)||target.includes(norm(o.textContent)));
    if(!match) return false; el.value=match.value;
  } else {
    const type=(el.type||'').toLowerCase();
    if(type==='date'){
      // HTML date controls require YYYY-MM-DD; unsupported source formats are deliberately skipped.
      if(!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    }
    el.value=value;
  }
  el.dispatchEvent(new Event('input',{bubbles:true}));
  el.dispatchEvent(new Event('change',{bubbles:true}));
  return true;
}
chrome.runtime.onMessage.addListener((request,_sender,sendResponse)=>{
  if(request?.type!=='FORMPILOT_AUTOFILL') return;
  const profile=request.profile||{};
  const controls=[...document.querySelectorAll('input:not([type=hidden]),select,textarea')];
  const used=new Set(); let filled=0; const skipped=[];
  for(const el of controls){
    if(['submit','button','reset','file','checkbox','radio','password'].includes((el.type||'').toLowerCase())) continue;
    const text=fieldText(el); if(!text) continue;
    let match=null;
    for(const [key,aliases] of Object.entries(FIELD_MAP)){
      if(!profile[key] || used.has(key)) continue;
      if(aliases.some(alias=>{const a=norm(alias);return text===a || text.includes(a) || (a.length>5 && a.split(' ').every(w=>text.includes(w)));})){match=key;break;}
    }
    if(match){ if(setValue(el,profile[match])){filled++;used.add(match);} else skipped.push(match); }
  }
  sendResponse({message:`Filled ${filled} field(s). Please review all entries; unmatched fields may need manual input.`});
  return true;
});

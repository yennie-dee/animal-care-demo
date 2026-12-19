const el=id=>document.getElementById(id)
const names=['All animals','Juniper','Otis','Maple']
const species=['','Horse','Dog','Cat']
const types=['Medications','Appointments','Health records']
const paths=['M4 5h16M4 12h16M4 19h16','M4 19V8l4-5 3 5h6l3 6-3 3-6-3-2 6','M7 11V5L2 9v5l5-3v5q5 7 10 0v-5l5 3V9l-5-4v6M7 6h10M11 14h2','M4 13V4l5 4h6l5-4v9a8 8 0 1 1-16 0M8 12h1m6 0h1']
const dates=['Today','Jun 10','Jun 12','Jun 15']
let selected,section,rows
function button(text,action){
 const b=document.createElement('button')
 b.textContent=text
 b.onclick=action
 return b
}
function reset(){
 el('entry').reset()
 selected=section=0
 rows=[
 [[1,'Morning tablet','7 AM',true],[2,'Ear drops','9 AM',false],[3,'Evening capsule','6 PM',false]],
 [[3,'Annual exam','10 AM',1],[1,'Dental check','2 PM',2],[2,'Follow-up visit','11 AM',3]],
 [[2,'Back to his usual appetite.','Jun 7'],[1,'Hooves trimmed.','Jun 5'],[3,'Weight stable at checkup.','Jun 2']]]
 render()
}
function render(message=''){
 el('status').textContent=message
 el('title').textContent=names[selected]===names[0]?'Care overview':names[selected]
 for(const [id,list,current] of [['animals',names,selected],['sections',types,section]]){
  el(id).replaceChildren(...list.map((name,i)=>{
   const b=button(name,()=>{
    if(id==='animals')selected=i
    else section=i
    render()
    el(id).children[i].focus()
   })
   if(id==='animals'){
    b.insertAdjacentHTML('afterbegin',`<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true"><path d="${paths[i]}"/></svg>`)
    b.append(document.createElement('span'))
    b.lastChild.textContent=species[i]
   }
   b.setAttribute('aria-pressed',String(i===current))
   return b
  }))
 }
 const visible=rows[section].filter(r=>!selected||r[0]===selected)
 const head=document.createElement('div')
 head.className='head'
 head.innerHTML='<h2>'+['Today’s doses','Upcoming visits','Observations'][section]+'</h2>'
 if(section===0)head.append(visible.filter(r=>r[3]).length+' of '+visible.length+' given')
 if(section===2){
  const add=button('+ Add record',()=>{
   el('entry').reset()
   el('animal').value=selected||1
   el('entry').parentNode.showModal()
  })
  add.className='primary'
  head.append(add)
 }
 el('records').replaceChildren(head)
 visible.forEach(([i,text,time,value],index)=>{
  const article=document.createElement('article')
  article.innerHTML='<small></small><div><b></b><div></div></div>'
  article.firstChild.textContent=section===1?dates[value]:time
  article.querySelector('b').textContent=names[i]+(section===1?' · '+time:'')
  article.querySelector('div div').textContent=text
  if(section!==2){
   const action=button(section===1?'Change date':value?'✓ Given':'Mark given',()=>{
    const row=visible[index]
    if(section===1){
     const select=document.createElement('select')
     select.setAttribute('aria-label','Visit date for '+names[i])
     dates.slice(1).forEach((d,j)=>select.add(new Option(d,j+1,false,j+1===value)))
     select.onchange=()=>{
      row[3]=Number(select.value)
      rows[1].sort((a,b)=>a[3]-b[3])
      render('Visit moved to '+dates[row[3]])
      el('records').querySelectorAll('article button')[rows[1].filter(r=>!selected||r[0]===selected).indexOf(row)].focus()
     }
     select.onblur=()=>select.replaceWith(action)
     action.replaceWith(select)
     select.focus()
     return
    }
    row[3]=!value
    render(names[i]+' · '+text+(value?' marked pending':' marked given'))
    el('records').querySelectorAll('article button')[index].focus()
   })
   if(section===0&&!value)action.className='primary'
   action.setAttribute('aria-label',action.textContent+' for '+names[i]+(section===0&&value?', undo':''))
   article.append(action)
  }
  el('records').append(article)
 })
}
names.slice(1).forEach((n,i)=>el('animal').add(new Option(n,i+1)))
el('entry').parentNode.onclose=()=>el('entry').reset()
el('cancel').onclick=()=>el('entry').parentNode.close()
el('note').oninput=()=>el('note').setCustomValidity('')
el('entry').onreset=()=>el('note').setCustomValidity('')
el('entry').onsubmit=e=>{
 e.preventDefault()
 if(!el('note').value.trim()){
  el('note').setCustomValidity('Enter an observation before saving.')
  el('note').reportValidity()
  return
 }
 const i=Number(el('animal').value)
 rows[2].unshift([i,el('note').value.trim(),'Today'])
 if(selected)selected=i
 el('entry').parentNode.close()
 render('Record saved for '+names[i])
 el('records').querySelector('button').focus()
}
el('reset').onclick=()=>{reset();el('status').textContent='Demo reset'}
reset()

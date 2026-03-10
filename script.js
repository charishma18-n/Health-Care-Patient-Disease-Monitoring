let form=document.getElementById("patientForm")
let tableBody=document.getElementById("tableBody")

let patients=JSON.parse(localStorage.getItem("patients"))||[]

let editIndex=null
let diseaseChart=null

let diseaseMedicine={
"Diabetes Mellitus":"Metformin, Insulin",
"Hypertension":"Amlodipine, Losartan",
"Asthma":"Salbutamol, Budesonide",
"Tuberculosis":"Isoniazid, Rifampicin",
"Cancer":"Chemotherapy",
"Arthritis":"Ibuprofen",
"COPD":"Tiotropium",
"Epilepsy":"Valproate",
"Migraine":"Sumatriptan",
"Anemia":"Iron Supplements"
}

let diseaseDuration={
"Diabetes Mellitus":"Lifetime",
"Hypertension":"Lifetime",
"Asthma":"Long Term",
"Tuberculosis":"6 Months",
"Cancer":"6-12 Months",
"Arthritis":"Long Term",
"COPD":"Long Term",
"Epilepsy":"12-24 Months",
"Migraine":"Long Term",
"Anemia":"2-3 Months"
}

let cancerMedicine={
"Breast Cancer":"Tamoxifen",
"Lung Cancer":"Cisplatin",
"Leukemia":"Imatinib",
"Lymphoma":"Rituximab",
"Brain Tumor":"Temozolomide"
}

let cancerDuration={
"Breast Cancer":"6-12 Months",
"Lung Cancer":"4-8 Months",
"Leukemia":"12-24 Months",
"Lymphoma":"6-12 Months",
"Brain Tumor":"6-12 Months"
}

if(form){

document.getElementById("disease").addEventListener("change",function(){

let disease=this.value

if(disease==="Cancer"){
document.getElementById("cancerType").style.display="inline"
}else{
document.getElementById("cancerType").style.display="none"
}

document.getElementById("medicine").value=diseaseMedicine[disease]||""

document.getElementById("avgDuration").innerText=
"Predicted Treatment Duration: "+(diseaseDuration[disease]||"")

})

document.getElementById("cancerType").addEventListener("change",function(){

let type=this.value

document.getElementById("medicine").value=cancerMedicine[type]

document.getElementById("avgDuration").innerText=
"Predicted Treatment Duration: "+cancerDuration[type]

})

form.addEventListener("submit",function(e){

e.preventDefault()

let disease=document.getElementById("disease").value

if(disease==="Cancer"){
disease=document.getElementById("cancerType").value
}

let patient={
name:document.getElementById("name").value,
age:document.getElementById("age").value,
disease:disease,
medicine:document.getElementById("medicine").value,
duration:parseInt(document.getElementById("duration").value),
startDate:document.getElementById("startDate").value,
status:document.getElementById("status").value
}

patients.push(patient)

localStorage.setItem("patients",JSON.stringify(patients))

form.reset()

alert("Patient Added")

})

}

function monthsPassed(date){

let start=new Date(date)
let today=new Date()

let months=(today.getFullYear()-start.getFullYear())*12
months+=today.getMonth()-start.getMonth()

return months
}

if(tableBody){
displayPatients()
}

function displayPatients(){

tableBody.innerHTML=""

patients.forEach((p,index)=>{

let completed=monthsPassed(p.startDate)

if(completed>=p.duration){
p.status="Recovered"
completed=p.duration
}

let remaining=p.duration-completed
let percent=(completed/p.duration)*100

let row=`<tr>

<td>${p.name}</td>
<td>${p.age}</td>
<td>${p.disease}</td>
<td>${p.medicine}</td>
<td>${p.startDate}</td>
<td>${remaining} months</td>

<td>
<div class="progress">
<div class="progress-bar" style="width:${percent}%"></div>
</div>
</td>

<td>${p.status}</td>

<td>
<button onclick="deletePatient(${index})">Delete</button>
</td>

</tr>`

tableBody.innerHTML+=row

})

updateDashboard()
drawChart()

}

function deletePatient(index){

patients.splice(index,1)

localStorage.setItem("patients",JSON.stringify(patients))

displayPatients()

}

function updateDashboard(){

let total=document.getElementById("totalPatients")
let under=document.getElementById("underTreatment")
let rec=document.getElementById("recovered")

if(!total) return

total.innerText="Total Patients: "+patients.length

let u=patients.filter(p=>p.status==="Under Treatment").length
let r=patients.filter(p=>p.status==="Recovered").length

under.innerText="Under Treatment: "+u
rec.innerText="Recovered: "+r

}

function drawChart(){

let canvas=document.getElementById("diseaseChart")

if(!canvas) return

let counts={}

patients.forEach(p=>{
counts[p.disease]=(counts[p.disease]||0)+1
})

let labels=Object.keys(counts)
let data=Object.values(counts)

if(labels.length===0){
labels=["No Data"]
data=[0]
}

if(diseaseChart){
diseaseChart.destroy()
}

diseaseChart=new Chart(canvas,{
type:"bar",
data:{
labels:labels,
datasets:[{
label:"Patients",
data:data
}]
}
})

}

let search=document.getElementById("search")

if(search){

search.addEventListener("input",function(){

let value=this.value.toLowerCase()

let rows=document.querySelectorAll("#tableBody tr")

rows.forEach(row=>{
row.style.display=row.innerText.toLowerCase().includes(value)?"":"none"
})

})

}
// Run dashboard functions when page loads
window.onload = function(){

updateDashboard();
drawChart();

}
(()=>{"use strict";
const sticky=document.querySelector(".book-sticky"),bookScroll=document.querySelector(".book-scroll"),menuBtn=document.querySelector(".menu-toggle"),mobileNav=document.querySelector(".mobile-nav");
let raf=0;
function clamp(v,a,b){return Math.max(a,Math.min(b,v))}
function update(){raf=0;const r=bookScroll.getBoundingClientRect(),travel=Math.max(1,bookScroll.offsetHeight-innerHeight),p=clamp(-r.top/travel,0,1);const open=clamp((p-.12)/.58,0,1);sticky.style.setProperty("--open",open.toFixed(4));sticky.style.setProperty("--zoom",p.toFixed(4));}
function onScroll(){if(!raf)raf=requestAnimationFrame(update)}
addEventListener("scroll",onScroll,{passive:true});addEventListener("resize",onScroll);update();
menuBtn?.addEventListener("click",()=>{const open=!mobileNav.classList.contains("open");mobileNav.classList.toggle("open",open);menuBtn.setAttribute("aria-expanded",String(open));menuBtn.textContent=open?"×":"☰"});
mobileNav?.querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>{mobileNav.classList.remove("open");menuBtn.setAttribute("aria-expanded","false");menuBtn.textContent="☰"}));
const form=document.querySelector("#lead-form");form?.addEventListener("submit",e=>{e.preventDefault();if(!form.reportValidity())return;const d=new FormData(form);const message=["Здравствуйте! Хочу узнать об обучении в UPGEN.","Имя: "+d.get("name"),"Класс: "+d.get("grade"),"Направление: "+d.get("subject"),"Контакт: "+d.get("contact")].join("\n");const note=form.querySelector(".form-note");if(navigator.clipboard?.writeText){navigator.clipboard.writeText(message).then(()=>{note.textContent="Текст заявки скопирован. Откроется Telegram — отправьте сообщение преподавателю."}).catch(()=>{note.textContent="Откройте Telegram и напишите преподавателю, указав данные из формы."})}else note.textContent="Откройте Telegram и напишите преподавателю, указав данные из формы.";window.open("https://t.me/Georgg_e","_blank","noopener")});
})();
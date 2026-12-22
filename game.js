'use strict';
(()=>{const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const quiz=[
 ['Где дорожка поднимается к панораме по спирали?',['У стадиона','На смотровой «Спираль»','У сцены амфитеатра'],1,'На смотровую ведёт спиральный пандус.'],
 ['Какое дерево узнают по листьям-веерам?',['Гинкго','Тис','Парротия'],0,'Лист гинкго напоминает маленький веер.'],
 ['Что понадобится для входа в Японский сад?',['Билет на матч','Парковый абонемент','QR-код сада'],2,'Бесплатный QR-код можно получить в инфомате у входа.'],
 ['Какое дерево цветёт красным в Зеркальном лабиринте?',['Дёрен Коуза','Делоникс','Гинкго'],1,'В центре лабиринта растёт делоникс.'],
 ['Какой документ нужен на матч РПЛ?',['Карта болельщика','Пропуск из Японского сада','Только парковочный талон'],0,'Условия покупки и посещения подскажет сам клуб.'],
 ['Где ступени служат зрительскими местами?',['У Зеркального лабиринта','На Спирали','В амфитеатре'],2,'Амфитеатр устроен вокруг открытой сцены.']
];
let round=-1,lives=3,score=0,answered=false,finished=false;
const Q=$('#quiz-title'),N=$('#quiz-next'),O=$('#quiz-options'),F=$('#quiz-feedback');
function qs(){ $('#quiz-round').textContent=round<0?'6 загадок':finished?'Раунд завершён':'Загадка '+(round+1)+' из '+quiz.length; $('#quiz-lives').textContent='Ошибок: '+(3-lives)+' из 3'; }
function showQuestion(){answered=false;const [q,opts]=quiz[round];Q.textContent=q;F.textContent='Выберите один ответ.';O.innerHTML=opts.map((v,i)=>'<button data-answer="'+i+'">'+v+'</button>').join('');N.textContent='Следующая загадка';N.disabled=true;qs();Q.focus()}
function finish(){finished=true;Q.textContent=lives?'Квест пройден!':'На сегодня прогулка закончилась';F.textContent='Верных ответов: '+score+' из '+quiz.length+'. '+(lives?'Можно пройти маршрут теперь уже в парке.':'Загляните в атлас и попробуйте ещё раз.');O.replaceChildren();N.textContent='Сыграть снова';N.disabled=false;qs();Q.focus()}
N.addEventListener('click',()=>{if(round<0||finished){round=0;lives=3;score=0;finished=false;showQuestion()}else if(answered){if(!lives||round===quiz.length-1)finish();else{round++;showQuestion()}}});
O.addEventListener('click',e=>{const b=e.target.closest('[data-answer]');if(!b||answered||finished)return;answered=true;const [, ,answer,explain]=quiz[round],i=Number(b.dataset.answer);if(i===answer){score++;F.textContent='Верно. '+explain}else{lives--;b.classList.add('incorrect');F.textContent='Не совсем. '+explain}$$('[data-answer]').forEach(btn=>{btn.disabled=true;if(Number(btn.dataset.answer)===answer)btn.classList.add('correct')});N.disabled=false;N.textContent=(!lives||round===quiz.length-1)?'Посмотреть результат':'Следующая загадка';qs();N.focus()});


})();

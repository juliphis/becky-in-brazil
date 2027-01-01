(()=>{const A='/assets/memory-collections/';const image=(file,title)=>[A+file,title];
const classic=[
 image('classic/1.webp','Becky para Belly, com fundo azul'),
 image('classic/2.webp','Becky em editorial Miu Miu'),
 image('classic/3.webp','Becky em mensagem de Natal'),
 image('classic/4.webp',"Becky para Tod's"),
 image('classic/5.webp',"Becky para L’Oréal Paris"),
 image('classic/6.webp','Becky para Cielor, com óculos')];
const fashion=[
 image('agenda-tods.webp',"Tod's"),
 [A+'agenda-miumiu.webp','Miu Miu',null,null,'50% 10%'],
 [A+'classic/6.webp','CIELOR',null,null,'50% 20%'],
 [A+'fashion/ralph-lauren.webp','Vogue Thailand × Polo Ralph Lauren',null,null,'50% 10%'],
 [A+'fashion/loreal-paris.webp',"L’Oréal Paris",null,null,'50% 25%'],
 [A+'fashion/max-and-co.webp','MAX&Co. · Marie Claire Taiwan',null,null,'0% 50%']
];
window.MemoryFashionSources={
 tods:"https://www.tods.com/us-en/Brand-Ambassador-Rebecca-Patricia-Armstrong-for-Tods/",
 miumiu:"https://harpersbazaar.co.th/fashion/miu-miu-welcomes-becky-rebecca-as-its-latest-brand-ambassador/",
 cielor:"https://cielor.store/",
 ralph:"https://www.vogue.co.th/article/vogue-more-ralph-lauren-becky-rebecca",
 loreal:"https://x.com/LOrealParisTH",
 maxandco:"https://www.marieclaire.com.tw/fashion/news/97604"
};
const music=['manila','mexico-city','santiago','lima','guadalajara','sao-paulo'].map(n=>image('tour/'+n+'.webp','UNSPOKEN · '+n.replaceAll('-',' ')));
// Six distinct verified photographs from official promotional releases or the credited media coverage.
const characters=[
 [A+'characters/anin.webp','Anin · The Loyal Pin',null,null,'50% 12%',1.65],
 [A+'characters/blew.webp','Princess Blew · The Air',null,null,'50% 35%'],
 [A+'characters/namo.webp','Namo · Long Live Love!',null,null,'50% 40%'],
 [A+'characters/nanno.webp','Nanno · Girl From Nowhere: The Reset',null,null,'55% 22%'],
 [A+'characters/kath.webp','Kath · Uranus 2324',null,null,'50% 30%'],
 [A+'characters/mon.webp','Mon · GAP The Series',null,null,'50% 12%']
];
window.MemoryCharacterSources={
 anin:'IDOLFACTORY / ComingSoon: https://www.comingsoon.net/thai-drama/news/1761445-thai-drama-actors-freen-sarocha-and-rebecca-patricias-the-loyal-pin-filming-live-streaming-details-revealed/xwp_curated_content',
 blew:'iQIYI: https://www.iq.com/actor-info/becky-rebecca-patricia-armstrong-4163742103329905?lang=en_us',
 namo:'Netflix Malaysia: https://x.com/NetflixMY/status/1719987711505809794',
 nanno:'TrueID Entertainment: https://entertainment.trueid.net/detail/k9EblVzkm6N8',
 kath:'Thai Rath: https://www.thairath.co.th/newspaper/2792703',
 mon:'IDOLFACTORY / IMDb: https://www.imdb.com/title/tt23725386/mediaviewer/rm2600877313/'
};
window.MemoryCollections={classic,characters,fashion,music};window.MEMORY_DECK=classic;
window.collectionText={
 pt:{label:'Escolha sua coleção',classic:'Clássico',characters:'Personagens · fotos',fashion:'Moda',music:'Música · UNSPOKEN',hint:'Mesmo desafio e pontuação. Escolha antes de virar a primeira carta.',lock:'Coleção fixa nesta partida. Escolha novamente na próxima.',reveal:'Revelar foto surpresa',rushNumber:'JOGO 03',rushCopy:'Desvie dos obstáculos.',rushXp:'Até 120 Asas XP',play:'Jogar'},
 en:{label:'Choose your collection',classic:'Classic',characters:'Characters · photos',fashion:'Fashion',music:'Music · UNSPOKEN',hint:'Same challenge and scoring. Choose before flipping the first card.',lock:'Collection locked for this round. Choose again next round.',reveal:'Reveal surprise photo',rushNumber:'GAME 03',rushCopy:'Dodge the obstacles.',rushXp:'Up to 120 Wings XP',play:'Play'},
 es:{label:'Elige tu colección',classic:'Clásico',characters:'Personajes · fotos',fashion:'Moda',music:'Música · UNSPOKEN',hint:'Mismo desafío y puntuación. Elige antes de voltear la primera carta.',lock:'Colección fija en esta partida. Elige en la próxima.',reveal:'Revelar foto sorpresa',rushNumber:'JUEGO 03',rushCopy:'Esquiva los obstáculos.',rushXp:'Hasta 120 Alas XP',play:'Jugar'}
};
})();

"""ficha_b.py <id>: descrição com capítulos (cartões) + painel.json dos formatos em tela cheia"""
import json,sys,re
B='/home/claude/render-videos/public/ll/'; U="https://raw.githubusercontent.com/tavinpz/tavindigial/envio-videos/envio/liar-lineup/"
T="riddles, picture riddles, detective riddles, visual riddles, brain teasers, quiz, liar lineup, "
F={
"ll028-guests":(28,"A storm, an island, a hotel, and twelve guests at one table. The lights go out, and a necklace worth four million dollars is gone. Seven cases, one thief, and every case is a clue for the last one.","Case {n}: ","When did you know who it was? Write the case number, and no spoilers.",T+"murder mystery game, whodunit, mystery riddles, who is the thief","Formato novo 1: mistério encadeado, tela cheia, contador de suspeitos."),
"ll029-room":(29,"You live alone. You look at the room, the light goes out, and when it comes back, something is different. Eleven rooms, and somebody is in your house. Remember everything.","Room {n}: ","How many changes did you find? Write your number, and the room that got you.",T+"spot the difference, find the difference, memory test, what changed, observation test","Formato novo 2: ache a diferença com história, tela cheia."),
"ll030-belong":(30,"A crowd where everybody looks the same. Almost everybody. Find the one who doesn't belong before the clock runs out.","","How many did you find? Write your score, and the one that took you the longest.",T+"odd one out, find the odd one out, spot the odd one, one doesn't belong, observation test","Formato novo 3: quem não pertence, tela cheia."),
"ll031-impossible":(31,"36 riddles, from easy to impossible. Lineups, crowds, and rooms that change when you're not looking. Most people stop somewhere in the last nine.","","Where did you stop? Write the number of your last riddle.",T+"riddles easy to impossible, hard riddles, spot the difference, odd one out, test your brain","Mistura dos formatos, em quatro níveis."),
}
m=lambda t:f"{int(t)//60:02d}:{int(t)%60:02d}"
def tt(s): return ' '.join(w if w.isdigit() else w[:1].upper()+w[1:].lower() for w in s.split())
for i in sys.argv[1:]:
    n,txt,pre,com,tags,hosp=F[i]; P=json.load(open(B+i+'/plano.json')); C=json.load(open(B+i+'/capas.json'))['capas']; tit=[c['titulo'] for c in C]; cap=[]
    for b in P['bs']:
        if b.get('cartao'):
            a,c=b['cartao']; nome=tt(a)+(': '+tt(c) if c else ''); cap.append([b['t0'],nome])
        if b.get('fim'): cap.append([b['t0'],'Your Score'])
    if cap and cap[0][0]>=10: cap.insert(0,[0,{'ll028-guests':'Case 1: The Glass Case'}.get(i,'The Rules')])
    cap[0][0]=0; cap=[c for k,c in enumerate(cap) if k==0 or c[0]-cap[k-1][0]>=10]
    rk=next(b['ranks'] for b in P['bs'] if b.get('fim'))
    d=txt+"\n\n"+"\n".join(f"{m(t)} {x}" for t,x in cap)+"\n\nYour score: "+", ".join(f"{a} {tt(b)}" for a,b in rk)+".\n\nSubscribe so you don't miss the next one.\n\nMusic and sound effects: Mixkit.\n\n#riddles #brainteasers #detectiveriddles"
    k=f"ll0{n}"; open(B+i+'/desc.txt','w').write(d)
    L={"id":i,"canal":"liar-lineup","numero":n,"titulo":tit[0],"arquivo":i+".mp4","video_url":f"{U}{i}.mp4","capa_url":f"{U}{k}-capa1.jpg","capas":[{"url":f"{U}{k}-capa{j+1}.jpg","nome":f"{j+1} · {c['faixa'][0]} {c['faixa'][1]} (título {j+1})"} for j,c in enumerate(C)],"duracao":round(P['dur'],1),"yt_titulo":tit[0],"yt_titulos":tit,"yt_descricao":d,"yt_tags":tags,"notas":f"Estoque sem data: o Tavin escolhe o dia. Produzido em 31/12 (motor ferramentas/ll/batida.py, ramo ll020-lote, {m(P['dur'])}). {hosp} Prova no doc 204. Cenas: Google Flow (Nano Banana 2.1). A/B: capa N com título N. Trilha Mixkit.","comentario_fixado":com,"yt_status":"pendente","ig_status":"pendente","yt_etapa":"revisao"}
    json.dump(L,open(B+i+'/painel.json','w'),ensure_ascii=False,indent=1); json.dump([L],open(f'/home/claude/ll/{k}-painel.json','w'),ensure_ascii=False)
    for j in (1,2,3): open(f'/home/claude/ll/{k}-capa{j}.jpg','wb').write(open(f'{B}{i}/capa{j}.jpg','rb').read())
    print(i,len(d),[len(t) for t in tit],len(tags)); print(d[:900])

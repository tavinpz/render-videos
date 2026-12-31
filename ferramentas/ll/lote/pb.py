"""pb.py: monta pedidos/<nome>.txt para o Flow a partir de listas (título, cena)"""
EST='Style for ALL images: colorful 2D cartoon illustration for a detective riddle video, clean bold black outlines, soft cel shading, warm detailed background, bright saturated colors, 16:9 widescreen, special details large and clearly visible, absolutely no text, no letters, no numbers, no logos.'
def pedido(nome,itens,extra=''):
    t=f"Generate {len(itens)} separate images with Nano Banana 2.1, 16:9 landscape, exactly one image per numbered item, pass each scene description word for word, and start every image prompt with its TITLE in capitals. {EST} {extra} "+' '.join(f"[{i}] {a}. {b}" for i,(a,b) in enumerate(itens,1))
    open(f'pedidos/{nome}.txt','w').write(t); print(nome,len(itens),len(t))

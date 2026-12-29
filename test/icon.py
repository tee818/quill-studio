from PIL import Image, ImageDraw
S=4;im=Image.new('RGB',(512*S,512*S),'#4b0d1a');d=ImageDraw.Draw(im);k=lambda *a:[v*S for v in a]
d.polygon(k(144,112,320,112,376,168,376,400,144,400),fill='#fff');d.polygon(k(320,112,320,168,376,168),fill='#dcb9c0')
def ln(x,y,w,c):d.rounded_rectangle(k(x-7,y-7,x+w+7,y+7),radius=7*S,fill=c)
ln(176,196,110,'#b79aa1');ln(176,330,152,'#b79aa1');ln(176,364,96,'#b79aa1')
d.rounded_rectangle(k(164,228,354,296),radius=8*S,fill='#f0747b');ln(178,262,160,'#4b0d1a')
for s in(192,512):im.resize((s,s),Image.LANCZOS).save(f'icon-{s}.png')

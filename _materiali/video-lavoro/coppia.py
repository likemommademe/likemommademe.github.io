from PIL import Image, ImageDraw, ImageFilter
import sys, glob, os
U='/Users/likemommademe/Desktop/Claude/Portfolio/assets/uploads/'
W,H=2000,1400; BG=(238,240,244)
def ombra(c, box, r, a, blur, col=(190,194,202)):
  m=Image.new('L',c.size,0); ImageDraw.Draw(m).rounded_rectangle(box,r,fill=a); m=m.filter(ImageFilter.GaussianBlur(blur)); c.paste(Image.new('RGB',c.size,col),(0,0),m)
def maschera(size,r):
  m=Image.new('L',size,0); ImageDraw.Draw(m).rounded_rectangle((0,0,size[0]-1,size[1]-1),r,fill=255); return m
def coppia(desk, mob):
  c=Image.new('RGB',(W,H),BG)
  # monitor a destra
  mx,my,mw,mh=640,170,1220,763          # schermo 16:10
  b=22
  ombra(c,(mx-b+20,my-b+40,mx+mw+b-20,my+mh+b+30),30,120,40)
  g=Image.new('RGB',(170,1))
  for x in range(170):
    k=abs(x-85)/85; v=int(222-40*k); g.putpixel((x,0),(v,v+1,v+4))
  nx=mx+mw//2-85; c.paste(g.resize((170,140)),(nx,my+mh+b))
  ombra(c,(nx-150,my+mh+b+150,nx+320,my+mh+b+180),15,110,10,(165,170,178))
  d=ImageDraw.Draw(c); d.rounded_rectangle((nx-130,my+mh+b+132,nx+300,my+mh+b+160),7,fill=(206,209,214))
  d.rounded_rectangle((mx-b,my-b,mx+mw+b,my+mh+b),26,fill=(26,28,30))
  c.paste(Image.open(desk).convert('RGB').resize((mw,mh),Image.LANCZOS),(mx,my))
  # telefono a sinistra, davanti
  pw,ph=372,806; px,py=180,H-ph-150
  ombra(c,(px+10,py+40,px+pw+10,py+ph+30),60,150,40,(150,154,162))
  fr=Image.new('RGB',(pw,ph),(20,21,23)); c.paste(fr,(px,py),maschera((pw,ph),62))
  sw,sh=pw-24,ph-24
  scr=Image.open(mob).convert('RGB').resize((sw,int(sw*844/390)),Image.LANCZOS).crop((0,0,sw,sh))
  c.paste(scr,(px+12,py+12),maschera((sw,sh),50))
  d.rounded_rectangle((px+pw//2-52,py+26,px+pw//2+52,py+56),15,fill=(0,0,0))
  return c
for f in sorted(glob.glob('statiche/*-desk.png')):
  n=os.path.basename(f)[:-9]
  c=coppia(f, f.replace('-desk','-mob')); c.save(U+f'ficacci-sito-{n}.webp','WEBP',quality=84,method=6)
  t=c.copy(); t.thumbnail((500,350)); t.save(f'statiche/t-{n}.jpg')

from PIL import Image, ImageDraw, ImageFilter
import os
U='/Users/likemommademe/Desktop/Claude/Portfolio/assets/uploads/'
def ombra(c, box, r, a, blur, col):
  m=Image.new('L',c.size,0); ImageDraw.Draw(m).rounded_rectangle(box,r,fill=a); m=m.filter(ImageFilter.GaussianBlur(blur)); c.paste(Image.new('RGB',c.size,col),(0,0),m)
def maschera(size,r):
  m=Image.new('L',size,0); ImageDraw.Draw(m).rounded_rectangle((0,0,size[0]-1,size[1]-1),r,fill=255); return m
def telefono(mob, W, H, BG, ph, ombc):
  c=Image.new('RGB',(W,H),BG)
  pw=int(ph*0.462); px=(W-pw)//2; py=(H-ph)//2 - 10
  ombra(c,(px+14,py+50,px+pw+14,py+ph+40),pw//6,150,46,ombc)
  c.paste(Image.new('RGB',(pw,ph),(20,21,23)),(px,py),maschera((pw,ph),pw//6))
  b=int(pw*.034); sw,sh=pw-2*b,ph-2*b
  scr=Image.open(mob).convert('RGB'); scr=scr.resize((sw,int(sw*scr.height/scr.width)),Image.LANCZOS).crop((0,0,sw,sh))
  c.paste(scr,(px+b,py+b),maschera((sw,sh),pw//6-b))
  d=ImageDraw.Draw(c); iw=int(pw*.28); d.rounded_rectangle((px+pw//2-iw//2,py+b+16,px+pw//2+iw//2,py+b+16+int(pw*.08)),int(pw*.04),fill=(0,0,0))
  return c
def monitor(desk, W, H, BG):
  c=Image.new('RGB',(W,H),BG)
  mw,mh=1560,975; mx=(W-mw)//2; my=110; b=24
  ombra(c,(mx-b+20,my-b+40,mx+mw+b-20,my+mh+b+30),30,120,40,(190,194,202))
  g=Image.new('RGB',(200,1))
  for x in range(200):
    k=abs(x-100)/100; v=int(222-40*k); g.putpixel((x,0),(v,v+1,v+4))
  nx=W//2-100; c.paste(g.resize((200,150)),(nx,my+mh+b))
  ombra(c,(nx-170,my+mh+b+160,nx+370,my+mh+b+192),15,110,10,(165,170,178))
  d=ImageDraw.Draw(c); d.rounded_rectangle((nx-150,my+mh+b+142,nx+350,my+mh+b+172),8,fill=(206,209,214))
  d.rounded_rectangle((mx-b,my-b,mx+mw+b,my+mh+b),28,fill=(26,28,30))
  c.paste(Image.open(desk).convert('RGB').resize((mw,mh),Image.LANCZOS),(mx,my))
  return c
# LIKEMOMMADEME: come i monitor (2000x1500, fondo carta)
for n in ['header','home-lavori','work','menu','progetto','progetto-galleria','progetto-dq','about']:
  telefono(f'lmm-mob/{n}.png',1000,1500,(243,240,232),1300,(196,190,178)).save(U+f'portfolio-{n}-telefono.webp','WEBP',quality=84,method=6)
# Ficacci: computer da solo e telefono da solo, stesse schermate
for n in ['azienda-fatturato','azienda-mappa','retail','fresche','cerignola','ricette','zuppetta','concorso']:
  monitor(f'statiche/{n}-desk.png',2000,1400,(238,240,244)).save(U+f'ficacci-sito-{n}-computer.webp','WEBP',quality=84,method=6)
  telefono(f'statiche/{n}-mob.png',940,1400,(238,240,244),1210,(170,175,184)).save(U+f'ficacci-sito-{n}-telefono.webp','WEBP',quality=84,method=6)
print('ok')

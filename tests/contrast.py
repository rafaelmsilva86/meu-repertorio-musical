import re
css=open('style.css').read().split('*{box')[0]
def lum(rgb):
 def f(c):
  c=int(c,16)/255
  return c/12.92 if c<=.04045 else ((c+.055)/1.055)**2.4
 return sum(f(c)*w for c,w in zip(re.findall('..',rgb),[.2126,.7152,.0722]))
for section in css.split('}')[:3]:
 p={k:lum(v) for k,v in re.findall(r'--(\w+):#(\w{6})',section)}
 for fg,bgs in [('ink',['bg','card','lift']),('accent',['bg','card','lift']),('muted',['bg','card','lift']),('on',['fill']),('edge',['bg'])]:
  for bg in bgs:
   a,b=sorted([p[fg],p[bg]])
   print(fg,bg,round((b+.05)/(a+.05),2))
   assert (b+.05)/(a+.05)>=(3 if fg=='edge' else 4.5)

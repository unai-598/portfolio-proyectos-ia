import re,json,sys,base64,urllib.request
P={
'logo-horizontal':('1536x1024','Brand logo for a classic tailoring house. Single horizontal line of text exactly: "Ferrer & Quintana". Elegant Cormorant Garamond style serif, medium weight, sentence case, the ampersand "&" at the centre with the same weight as the letters. Deep navy blue #14213D thread embroidered on a flat warm ecru cotton twill cloth #F3EEE3, soft natural daylight, subtle realistic stitch texture, flat front view, centred, generous empty margin all around. No icons, crests, crowns, laurels, shadows, gradients, metallic shine, 3D or extra text.'),
'logo-vertical':('1024x1024','Brand logo for a classic tailoring house. Stacked vertical lockup, three centred lines: "Ferrer", then a small "&", then "Quintana". Text exactly "Ferrer & Quintana". Elegant Cormorant Garamond style serif, medium weight, sentence case, the "&" with the same weight as the letters. Deep navy blue #14213D thread embroidered on flat warm ecru cotton twill cloth #F3EEE3, soft natural daylight, subtle stitch texture, flat front view, generous margin. No icons, crests, crowns, laurels, shadows, gradients, metallic shine, 3D or extra text.'),
'logo-negativo':('1536x1024','Brand logo for a classic tailoring house. Single horizontal line of text exactly: "Ferrer & Quintana". Elegant Cormorant Garamond style serif, medium weight, sentence case, the ampersand "&" at the centre with the same weight as the letters. Ecru #F3EEE3 thread embroidered on flat deep navy blue wool cloth #14213D filling the whole image, soft natural daylight, subtle realistic stitch texture, flat front view, centred, generous margin. No icons, crests, crowns, laurels, shadows, gradients, metallic shine, 3D or extra text.'),
'monograma':('1024x1024','Monogram of three characters exactly "F&Q": a capital F, an ampersand "&" and a capital Q, in fine-line elegant Cormorant Garamond style serif, ampersand same weight as the letters, centred. Deep navy blue #14213D thin thread embroidery on flat warm ecru cotton twill #F3EEE3 filling the whole image, soft natural daylight, subtle stitch texture, flat front view, generous margin. No circle, frame, icons, crests, crowns, laurels, shadows, gradients, metallic shine, 3D or extra text.'),
'sello-1974':('1024x1024','Sober circular label seal, flat front view, with the exact text "Desde 1974" only, in elegant Cormorant Garamond style serif, sentence case. Deep navy blue #14213D ink debossed stamp on warm ecru cotton paper #F3EEE3 filling the image, thin double circular line border, soft natural daylight, realistic paper texture. No crests, crowns, laurels, icons, shadows, gradients, metallic shine, 3D or any other text.'),
}
name=sys.argv[1]
k=re.search(r'OPENAI_API_KEY\s*=\s*(\S+)',open('.env.local',encoding='utf-8-sig').read()).group(1).strip('"\'')
s,p=P[name]
b=json.dumps({'model':'gpt-image-2','prompt':p,'size':s,'quality':'medium','n':1}).encode()
r=urllib.request.Request('https://api.openai.com/v1/images/generations',b,{'Authorization':'Bearer '+k,'Content-Type':'application/json'})
try:
    d=json.load(urllib.request.urlopen(r,timeout=300))
    open(sys.argv[2],'wb').write(base64.b64decode(d['data'][0]['b64_json'])); print('ok')
except urllib.error.HTTPError as e: print(e.code,e.read()[:300])

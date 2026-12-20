"""Build a self-contained offline HTML from maintained sources. No npm required."""
from pathlib import Path
import base64,json,re
root=Path(__file__).parent
html=root.joinpath('template.html').read_text('utf-8')
version=re.search(r"APP_VERSION='([^']+)'",root.joinpath('data.js').read_text('utf-8'))[1]
if html.count('<!--APP_VERSION-->')!=2:raise ValueError('Expected title and footer version placeholders')
html=html.replace('<!--APP_VERSION-->',version)

# Inline the app icon so the single file keeps its identity offline and when
# hosted. Sources live in assets/ and are rendered by tools/render-icon.cjs.
icons=['<meta name="theme-color" content="#2A1A4F">']
for size in (32,64):
    png=base64.b64encode(root.joinpath(f'assets/icon-{size}.png').read_bytes()).decode()
    icons.append(f'<link rel="icon" type="image/png" sizes="{size}x{size}" href="data:image/png;base64,{png}">')
html,n=re.subn(r'<!--ICON_LINKS-->',''.join(icons),html,count=1)
if n!=1:raise ValueError('Missing icon placeholder')

# iOS home-screen icon (180x180) must be a single apple-touch-icon link.
apple=base64.b64encode(root.joinpath('assets/icon-180.png').read_bytes()).decode()
html,n=re.subn(r'<!--APPLE_ICON-->',f'<link rel="apple-touch-icon" sizes="180x180" href="data:image/png;base64,{apple}">',html,count=1)
if n!=1:raise ValueError('Missing apple icon placeholder')

for name,filename in [('bank','cards.json'),('dialogue-bank','dialogues.json')]:
    content=json.loads(root.joinpath(filename).read_text('utf-8'))
    escaped=json.dumps(content,ensure_ascii=False,separators=(',',':')).replace('</','<\\/')
    html,n=re.subn(rf'(<script id="{name}" type="application/json">).*?(</script>)',lambda m:m[1]+escaped+m[2],html,count=1,flags=re.S)
    if n!=1:raise ValueError('Missing data block '+name)
engine=root.joinpath('vendor/ts-fsrs-5.4.2.umd.js').read_text('utf-8')
engine=re.sub(r'//# sourceMappingURL=.*','',engine)
engine='/* ts-fsrs 5.4.2 — MIT License\n'+root.joinpath('vendor/LICENSE-ts-fsrs.txt').read_text('utf-8')+'\n*/\n'+engine
app='\n'.join(root.joinpath(n).read_text('utf-8') for n in ['coach-data.js','data.js','form-guard.js','voice.js','mechanisms.js','single.js','settings.js','cloud.js','coach.js','practice-principles.js','care-library.js','lesson-notes.js','teaching.js','primer.js','classroom.js','reflection.js','tutor.js','care.js','growth.js','app.js','mobile.js','offline.js','communication.js','challenge-cache.js','quick-practice.js','ai-feedback.js'])
html=html.replace('/*MOBILE_CSS*/',root.joinpath('mobile.css').read_text('utf-8'))
html=html.replace('/*FSRS_ENGINE*/',engine.replace('</script','<\\/script')).replace('/*APP_SOURCE*/',app.replace('</script','<\\/script'))
root.joinpath('index.html').write_text(html,'utf-8',newline='\n')  # stable LF output across OSes
print('Built self-contained index.html')

from pathlib import Path
import re
d=Path('dist')
html=(d/'index.html').read_text()
css=next((d/'assets').glob('index-*.css')).read_text()
js=next((d/'assets').glob('index-*.js')).read_text()
html=re.sub('<link [^>]*>','',html)
html=re.sub('<script .*?</script>','',html)
html=html.replace('</head>','<style>'+css+'</style></head>').replace('</body>','<script type="module">'+js.replace('</script','<\\/script')+'</script></body>')
Path('../CareerNova-Preview.html').write_text(html)

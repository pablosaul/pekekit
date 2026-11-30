import re
t=open('src/template.html').read()
eng=re.sub(r"if \(typeof module[\s\S]*$","",open('src/engine.js').read())
t=t.replace('/*DATA*/',open('src/data.js').read()).replace('/*RECETAS*/',open('src/recetas_dulces.js').read()+'\n'+open('src/recetas_saladas.js').read()).replace('/*ENGINE*/',eng).replace('/*APP*/',open('src/app.js').read())
open('index.html','w').write(t); print(len(t))

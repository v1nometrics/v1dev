import React from "react"
import {createRoot} from "react-dom/client"
import {flushSync} from "react-dom"
import {PimExplorer,PimClusters,PimMalmquist,PimSeries} from "./src/components/lab/pim-charts"
import {TimbrNotch} from "./src/components/lab/timbr-notch"
import {ClusterStudy} from "./src/components/lab/cluster-study"
const charts={PimExplorer,PimClusters,PimMalmquist,PimSeries,TimbrNotch,ClusterStudy}
let roots=[]
window.estudos={
 clear(){for(const r of roots)r.unmount();roots=[]},
 mount(css){
   for(const node of document.querySelectorAll('[data-study]')){
     const shadow=node.attachShadow({mode:'open'})
     const style=document.createElement('style')
     style.textContent=css
     const frame=document.createElement('div')
     frame.className='reader mdx-content'
     shadow.append(style,frame)
     const Chart=charts[node.dataset.study]
     const root=createRoot(frame)
     roots.push(root)
     flushSync(()=>root.render(<Chart locale="pt-BR"/>))
   }
 }
}

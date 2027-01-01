// Art-directed root fans anchored to the buttresses in the seeded cedar stands.
// The collision mesh is the same triangulated surface that the bark pass draws.
// Each part is handed to its own forest section so unloaded sections need no new material.
function makeEnv23(T,scene,ground,path,walk,collide,tex){
  const {abs,cos,sin,hypot,min,max,PI}=Math
  const groups=Array.from({length:5},()=>({p:[],c:[],uv:[],i:[]}))
  let seed=53107
  const rnd=()=> (seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296
  const length=typeof LENGTH21==='number'?LENGTH21:300
  function stem(group,ax,az,bx,bz,radius,phase,fallen,fork){
    const dx=bx-ax,dz=bz-az,span=hypot(dx,dz)
    const count=Math.ceil(span*(fallen?6:7)),ring=fallen||fork?6:8
    const bend=(fallen?.018:fork?.063:.127)*(.76+.44*rnd())
    const nodes=[]
    for(let i=0;i<=count;i++){
      const t=i/count
      const kink=bend*sin(PI*t)*(sin(phase+t*6.25)+.39*sin(t*14+phase*1.7))
      const x=ax+dx*t-dz*kink/span,z=az+dz*t+dx*kink/span
      // Fallen twigs nest in the surface litter. Root flares emerge from below
      // the bank and narrow to a buried tip, never floating above a rock.
      const bed=ground(x,z)
      const radiusAt=radius*(fallen?1-.48*t:1-.81*t)*(1+.095*cos(t*13+phase))
      const toe=max(0,1-5*t),end=max(0,1-6*(1-t))
      const bank=min(1,max(0,(abs(x-path(z))-.94)*1.5))
      const top=radiusAt*(fallen?.98:1.07+.31*bank+.15*sin(phase+t*9))
      const y=bed+(fallen?.012:0)-.08*end*end-(fork?.021:.17)*toe*toe
      nodes.push([x,y,z,radiusAt,top,bank])
    }
    const start=group.p.length/3
    for(let i=0;i<nodes.length;i++){
      const [x,y,z,r,top,bank]=nodes[i],t=i/count
      const a=nodes[max(0,i-1)],b=nodes[min(count,i+1)]
      const heading=Math.atan2(b[2]-a[2],b[0]-a[0])
      for(let k=0;k<=ring;k++){
        const theta=(k/ring-.5)*PI
        const u=sin(theta),c=cos(theta),ridge=.98+.079*cos(6*theta+t*7+phase)
        const side=u*r*ridge
        const X=x-sin(heading)*side,Z=z+cos(heading)*side
        // Sink both cut edges beneath the actual duff even across the steep outer bank.
        const Y=k===0||k===ring?min(y,ground(X,Z))-.04:y+top*c*ridge
        const tone=(.45+.68*c)*(.88+.14*sin(phase+16*t+u))
        const moss=fallen?.06:bank*(.7+.29*sin(12*t+phase+theta))
        const polish=(1-bank)*c*c
        group.p.push(X,Y,Z)
        group.uv.push(.16*phase+theta*radius*.77,t*span*.66)
        group.c.push(tone*(1.01-.40*moss+.45*polish),tone*(.75+.50*moss+.24*polish),tone*(.61-.26*moss+.12*polish))
        if(i&&k){
          const q=start+i*(ring+1)+k
          tri(q-ring-2,q-1,q)
          tri(q-ring-2,q,q-ring-1)
        }
      }
    }
    function tri(a,b,c){
      const vertex=i=>group.p.slice(i*3,i*3+3)
      const A=vertex(a),B=vertex(b),C=vertex(c)
      if((B[0]-A[0])*(C[2]-A[2])>(B[2]-A[2])*(C[0]-A[0])){
        group.i.push(a,c,b);collide(A,C,B,'root')
      }else{
        group.i.push(a,b,c);collide(A,B,C,'root')
      }
    }
    return nodes
  }
  // Station, offset of trunk, distal lateral offset, forward reach, heel radius.
  // Leave maintained steps, signs, crossings, outcrops and the rest pullout clear.
  const fans=[
    [4,-3.20,.17,1.16,.148],[7.91,2.76,-.51,-.71,.133],
    [21.67,-3.02,.73,2.25,.185],[27,2.87,-.15,-1.30,.142],
    [28.19,-2.82,.92,1.34,.188],[31.79,2.75,-.41,1.78,.136],
    [36.67,-2.88,-.31,-1.13,.156],[56.88,-3.01,.82,1.78,.17],
    [65.43,2.77,-.44,-1.13,.109],[67.70,-2.72,.74,1.61,.18],
    [84.89,-3.59,.48,1.70,.171],[88.62,2.82,-.89,-1.01,.158],
    [89.80,-3.65,-.3,1.57,.169],[110.38,-4.05,.68,-1.42,.182],
    [114.44,2.78,-.15,1.41,.116],[117.25,-4.13,.89,.92,.181],
    [131.09,2.86,-.39,-1.67,.124],[156.84,2.76,-.72,1.58,.134],
    [175.28,-3.68,.74,1.68,.186],[181.3,-3.81,.41,1.71,.152],
    [187.15,-3.93,-.11,1.54,.162],[193.35,2.75,-.62,.62,.121],
    [210.03,-3.78,.39,-1.07,.179],[230.47,-3.49,.21,1.23,.17],
    [233.92,2.92,-.74,.86,.149],[241.3,-3.38,.84,1.51,.17],
    [266.56,2.85,-.19,-1.03,.131],[291.07,2.72,-.70,1.4,.159]
  ]
  for(const [s,d,end,run,r] of fans){
    if(s+Math.abs(run)+2>=length)continue
    const group=groups[Math.floor(s/60)],phase=rnd()*6.28
    const distal=-s-run
    const nodes=stem(group,path(-s)+d,-s,path(distal)+end,distal,r,phase,false,false)
    const [x,,z,w]=nodes[Math.floor(nodes.length*(.32+.2*rnd()))]
    const tip=z+Math.sign(run)*(.67+.85*rnd())
    stem(group,x,z,path(tip)+end+.42*Math.sign(d),tip,w*.76,phase+2.1,false,true)
  }
  // Smaller snapped limbs and Y-shaped twigs wedged in the lower bank.
  for(const [s,side] of [[6,1],[25,-1],[34,1],[61,-1],[72,1],[92,-1],[108,1],[124,-1],[132,1],[157,-1],[172,1],[189,-1],[203,1],[214,-1],[237,1],[248,-1],[263,1],[288,-1],[293,1]]){
    if(s+2>=length)continue
    const g=groups[Math.floor(s/60)],z=-s,v=z+1.67*rnd()-.83
    const x=path(z)+side*(1.29+.49*rnd()),u=path(v)-side*.33
    const branch=stem(g,x,z,u,v,.051+.014*rnd(),s,true,false)
    const [X,,Z]=branch[Math.floor(branch.length*.57)]
    stem(g,X,Z,u+side*.27,v+.63,.029,s+.43,true,true)
  }
  scene.userData.rootTreads23=groups
}

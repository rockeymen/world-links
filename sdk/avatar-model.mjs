const finite=(value,min,max)=>typeof value==='number'&&Number.isFinite(value)&&value>=min&&value<=max;
export function validateAvatarPack(input){
 if(input?.version!==1||!Array.isArray(input.head)||input.head.length!==2||
    !finite(input.head[0],.03,.35)||!finite(input.head[1],.7,1.8)||
    !Array.isArray(input.styles)||input.styles.length!==2)throw new Error('Invalid avatar pack');
 const styles=input.styles.map(s=>{
  if(!s||!Number.isInteger(s.color)||!finite(s.color,0,0xffffff)||!finite(s.depth,.02,.4)||
     !Array.isArray(s.outline)||s.outline.length<4||s.outline.length>48)throw new Error('Invalid avatar style');
  const outline=s.outline.map((row,i)=>{
   const cmd=i===0?'M':row?.[0];
   if(!Array.isArray(row)||row[0]!==cmd||(i>0&&!['L','Q'].includes(cmd))||row.length!==(cmd==='Q'?5:3)||
      !row.slice(1).every((n,j)=>finite(n,j%2===0?-1:0,j%2===0?1:2)))throw new Error('Invalid torso outline');
   return [...row];
  });
  const limb=v=>{
   if(!Array.isArray(v)||v.length!==4||!finite(v[0],.015,.22)||!finite(v[1],2*v[0]+.001,1.2)||
      !finite(v[2],0,.6)||!finite(v[3],.2,1.6))throw new Error('Invalid avatar limb');
   return [...v];
  };
  return {color:s.color,depth:s.depth,outline,arm:limb(s.arm),leg:limb(s.leg)};
 });
 return {version:1,head:[...input.head],styles};
}
export function validateAvatarModel(data){
 if(data?.version!==1||!['stick-a','stick-b'].includes(data.motion))throw new Error('Invalid avatar model');
 const {head,styles}=validateAvatarPack({version:1,head:data.head,styles:[data.style,data.style]});
 return {version:1,head,motion:data.motion,style:styles[0]};
}
